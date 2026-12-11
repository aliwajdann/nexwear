import assert from 'node:assert/strict';
import { randomUUID, createHmac } from 'node:crypto';
import { after, before, test } from 'node:test';
import { deleteApp, initializeApp } from 'firebase-admin/app';
import { getFirestore } from 'firebase-admin/firestore';
import { initializeApp as browserApp, deleteApp as closeBrowser } from 'firebase/app';
import { connectFirestoreEmulator, doc, getDoc, getFirestore as clientDb, setDoc, updateDoc } from 'firebase/firestore';
import { startCheckout } from '../src/lib/safepay/orders';
import { handleWebhook } from '../src/lib/safepay/webhook';
import { cardItems, cartSnapshot, resultStatus, settleReturnedCart } from '../src/lib/safepay/cart';
import { sandboxGateway } from '../src/lib/safepay/gateway';
import { GET as availability, POST as checkoutRoute } from '../src/app/api/safepay/checkout/route';
import { POST as webhookRoute } from '../src/app/api/safepay/webhook/route';
import { GET as statusRoute } from '../src/app/api/safepay/status/[id]/route';
import { checkoutInput, quoteCart } from '../src/lib/safepay/quote';
import { createCodOrder, privateOrder, paymentLabel, updateOrder } from '../src/lib/orderFlow';
import type { CartItem } from '../src/redux/cartSlice';

// Refuse to touch a remote database, even if the machine has cloud credentials.
const host = process.env.FIRESTORE_EMULATOR_HOST;
if (!host || !/^127\.0\.0\.1:\d+$/.test(host)) throw new Error('Set FIRESTORE_EMULATOR_HOST to the local Firestore emulator.');
const app = initializeApp({ projectId: 'demo-zellm' }, 'safepay-test');
const db = getFirestore(app);
const browser = browserApp({ projectId: 'demo-zellm', apiKey: 'demo-only' }, 'test-browser');
const client = clientDb(browser);
connectFirestoreEmulator(client, '127.0.0.1', Number(host.split(':')[1]));
const productId = 'test-' + randomUUID();
const sample = {
  title: 'Test shirt', price: 999.25, media: [{ type: 'image', url: 'cover' }],
  options: [
    { id: 'fit', name: 'Fit', values: [{ id: 'relaxed', label: 'Relaxed', image: 'fit-thumb' }] },
    { id: 'tone', name: 'Color', values: [{ id: 'blue', label: 'Blue', image: 'blue-thumb' }] },
  ],
};
const cart: CartItem[] = [{
  id: productId, title: 'stale title', price: 1, quantity: 2, media: [{ type: 'image', url: 'blue-thumb' }],
  selectedOptions: [
    { optionId: 'fit', valueId: 'relaxed', name: 'stale', value: 'stale' },
    { optionId: 'tone', valueId: 'blue', name: 'stale', value: 'stale' },
  ],
}];
const gateway = {
  tracker: async () => 'track_' + randomUUID(),
  checkout: async (_order: string, tracker: string) => 'https://example.invalid/' + tracker,
};
const payload = () => ({ key: randomUUID(), customer: { name: 'Test', phone: '0000', address: 'Fixture' }, items: cardItems(cart) });
const fixtureSecret = randomUUID();
const merchant = 'fixture-merchant';
const expectedAmount = 199850;

async function orderState(id: string) {
  const snap = await db.collection('orders').doc(id).get();
  return snap.data()!;
}
async function setup() {
  const input = payload();
  const result = await startCheckout(db, gateway, input);
  const payment = (await db.collection('safepayPayments').doc(input.key).get()).data()!;
  return { input, result, tracker: payment.tracker as string };
}
function event(tracker: string, type = 'payment.succeeded') {
  return { version: '2.0.0', token: 'evt_' + randomUUID(), merchant_api_key: merchant, type,
    data: type === 'payment.failed' ? { tracker, state: 'TRACKER_ENROLLED', metadata: {} } :
      { tracker, state: 'TRACKER_ENDED', amount: expectedAmount, currency: 'PKR' } };
}
async function deliver(value: object, tamper = false) {
  const body = Buffer.from(JSON.stringify(value));
  const signature = createHmac('sha512', fixtureSecret).update(body).digest('hex');
  return handleWebhook(db, tamper ? Buffer.concat([body, Buffer.from(' ')]) : body, signature, fixtureSecret, merchant);
}

before(async () => { await db.collection('products').doc(productId).create(sample); });
after(async () => { await closeBrowser(browser); await deleteApp(app); });

test('server pricing, delivery boundary, selected option labels and chosen thumbnail', async () => {
  const { input } = await setup();
  const order = await orderState(input.key);
  assert.equal(order.status, 'awaiting_payment');
  assert.equal(order.total, expectedAmount / 100);
  assert.equal(order.items[0].title, sample.title);
  assert.deepEqual(order.items[0].media, [{ type: 'image', url: 'blue-thumb' }]);
  assert.deepEqual(order.items[0].selectedOptions.map((o: {name: string; value: string}) => [o.name, o.value]), [['Fit', 'Relaxed'], ['Color', 'Blue']]);
  const lines = checkoutInput(input).items;
  assert.equal(quoteCart(lines, new Map([[productId, { ...sample, price: 1500 }]])).deliveryFee, 0);
  assert.equal(quoteCart(lines, new Map([[productId, { ...sample, price: 1499.99 }]])).deliveryFee, 0);
  for (const choices of [[], [lines[0].choices[0], lines[0].choices[0]], [{ optionId: 'fit', valueId: 'invalid' }, lines[0].choices[1]]]) {
    await assert.rejects(startCheckout(db, gateway, { ...input, key: randomUUID(), items: [{ ...lines[0], choices }] }), /options/);
  }
  for (const quantity of [0, -1, 1.5]) {
    assert.throws(() => checkoutInput({ ...input, items: [{ ...lines[0], quantity }] }), /quantity/);
  }
  const legacy = cardItems([{ ...cart[0], selectedOptions: [], selectedSize: 'M', selectedColor: { colorName: 'Black' } }]);
  const legacyOrder = quoteCart(legacy, new Map([[productId, { title: 'Legacy', price: 3000, variants: { sizes: ['M'], colors: [{ colorName: 'Black', image: 'black-thumb' }] } }]]));
  assert.equal(legacyOrder.items[0].media[0].url, 'black-thumb');
  assert.equal(legacyOrder.items[0].selectedSize, 'M');
});

test('a verified capture releases a pending order once, including concurrent redelivery', async () => {
  const { input, tracker } = await setup();
  const capture = event(tracker);
  assert.deepEqual(await Promise.all([deliver(capture), deliver(capture)]), [200, 200]);
  assert.equal((await orderState(input.key)).paymentStatus, 'paid');
  assert.equal((await orderState(input.key)).status, 'pending');
  await db.collection('orders').doc(input.key).update({ status: 'shipped' });
  await deliver(event(tracker));
  await deliver(event(tracker, 'payment.failed'));
  assert.equal((await orderState(input.key)).status, 'shipped');
  assert.equal((await startCheckout(db, gateway, input)).paid, true);
});

test('decline on the tracker stays on hold, then a successful retry can settle', async () => {
  const { input, tracker, result } = await setup();
  const failed = event(tracker, 'payment.failed');
  assert.equal(await deliver(failed), 200);
  assert.equal((await orderState(input.key)).paymentStatus, 'failed');
  assert.equal((await orderState(input.key)).status, 'awaiting_payment');
  assert.equal((await startCheckout(db, gateway, input)).checkoutUrl, result.checkoutUrl);
  await deliver(event(tracker));
  await deliver(failed);
  assert.equal((await orderState(input.key)).paymentStatus, 'paid');
});

test('cancel return keeps the bag and payment pending, verified capture wins on a later return', async () => {
  const { input, tracker } = await setup();
  const entries = new Map([['safepay.cart.' + input.key, cartSnapshot(cart)]]);
  const storage = { getItem: (k: string) => entries.get(k) ?? null, removeItem: (k: string) => { entries.delete(k); } };
  let clears = 0;
  const clear = () => { clears++; };
  const status = (await orderState(input.key)).paymentStatus;
  assert.equal(resultStatus(status, true), 'Checkout cancelled');
  settleReturnedCart(input.key, status, storage, cart, clear);
  settleReturnedCart(input.key, 'failed', storage, cart, clear);
  assert.equal(clears, 0);
  assert.equal(entries.size, 1);
  assert.equal((await orderState(input.key)).status, 'awaiting_payment');
  await deliver(event(tracker));
  assert.equal(resultStatus((await orderState(input.key)).paymentStatus, true), 'Payment received');
  settleReturnedCart(input.key, 'paid', storage, cart, clear);
  settleReturnedCart(input.key, 'paid', storage, cart, clear);
  assert.equal(clears, 1);
  entries.set('safepay.cart.' + input.key, cartSnapshot(cart));
  settleReturnedCart(input.key, 'paid', storage, [{ ...cart[0], quantity: 3 }], clear);
  assert.equal(clears, 1);
});

test('SDK sends the PKR quote and constructs sandbox checkout with separate return and cancel URLs', async () => {
  const requests: string[] = [];
  const origin = 'http://localhost:3000';
  const transport = sandboxGateway(merchant, fixtureSecret, origin, {
    getClientName: () => 'isolated-test',
    async makeRequest(host, path, method, headers, data) {
      assert.equal(host, 'https://sandbox.api.getsafepay.com');
      assert.equal(method, 'POST');
      assert.equal(new Headers(headers as Record<string, string>).get('x-sfpy-merchant-secret'), fixtureSecret);
      requests.push(path);
      const session = path === '/order/payments/v3/';
      if (session) {
        const payload = typeof data === 'string' ? JSON.parse(data) : data;
        assert.equal(payload.amount, expectedAmount);
        assert.equal(payload.currency, 'PKR');
        assert.equal(payload.metadata.order_id, 'test-order');
      }
      return { getStatusCode: () => 200, getHeaders: () => ({}), toJSON: async () => ({
        data: session ? { tracker: { environment: 'sandbox', token: 'track_test' } } : 'fixture-passport',
      }) };
    },
  });
  const tracker = await transport.tracker('test-order', expectedAmount);
  const url = new URL(await transport.checkout('test-order', tracker));
  assert.deepEqual(requests, ['/order/payments/v3/', '/client/passport/v1/token']);
  assert.equal(url.origin + url.pathname, 'https://sandbox.api.getsafepay.com/embedded/');
  assert.equal(url.searchParams.get('tracker'), tracker);
  assert.equal(url.searchParams.get('tbt'), 'fixture-passport');
  assert.equal(url.searchParams.get('environment'), 'sandbox');
  assert.equal(url.searchParams.get('redirect_url'), origin + '/checkout/result/test-order');
  assert.equal(url.searchParams.get('cancel_url'), origin + '/checkout/result/test-order?cancelled=1');
});

test('tampering, wrong amount, currency, state, merchant, order or tracker cannot settle', async () => {
  const { input, tracker } = await setup();
  const capture = event(tracker);
  assert.equal(await deliver(capture, true), 401);
  assert.equal(await deliver({ ...capture, merchant_api_key: 'other' }), 400);
  for (const change of [{ amount: 1 }, { currency: 'USD' }, { state: 'TRACKER_AUTHORIZED' }, { metadata: { order_id: 'other' } }]) {
    assert.equal(await deliver({ ...capture, data: { ...capture.data, ...change } }), 409);
  }
  await deliver(event('track_unrelated'));
  await deliver({ ...capture, type: 'authorization.succeeded' });
  assert.equal((await orderState(input.key)).paymentStatus, 'pending');
});

test('repeated and concurrent checkout starts yield one payable tracker', async () => {
  const input = payload();
  const [a, b] = await Promise.all([startCheckout(db, gateway, input), startCheckout(db, gateway, input)]);
  assert.equal(a.checkoutUrl, b.checkoutUrl);
  await assert.rejects(startCheckout(db, gateway, { ...input, customer: { ...input.customer, name: 'Changed' } }), /checkout has changed/);
});

test('client rules prevent access to COD orders and changes to prices, card orders, payments and events', async () => {
  const id = randomUUID();
  const cod = doc(client, 'orders', id);
  await db.collection('orders').doc(id).set({ paymentMethod: 'cod', status: 'pending', items: [] });
  const denied = (op: Promise<unknown>) => assert.rejects(op, { code: 'permission-denied' });
  await denied(getDoc(cod));
  await denied(setDoc(doc(client, 'orders', randomUUID()), { paymentMethod: 'cod', status: 'pending', items: [] }));
  await denied(updateDoc(cod, { paymentStatus: 'paid' }));
  await denied(setDoc(doc(client, 'orders', randomUUID()), { paymentMethod: 'cod', status: 'pending', paymentStatus: 'paid' }));
  await denied(setDoc(doc(client, 'orders', randomUUID()), { paymentMethod: 'safepay_sandbox', status: 'pending' }));
  await denied(updateDoc(doc(client, 'products', productId), { price: 1 }));
  const { input } = await setup();
  await denied(updateDoc(doc(client, 'orders', input.key), { paymentStatus: 'paid', status: 'pending' }));
  for (const collection of ['safepayPayments', 'safepayEvents', 'safepayTrackers']) {
    await denied(setDoc(doc(client, collection, input.key), { status: 'paid' }));
  }
});

test('HTTP handlers gate checkout, ignore return hints, and expose only the verified result', async () => {
  const env = { ...process.env };
  try {
    Object.assign(process.env, {
      SAFEPAY_ENVIRONMENT: 'sandbox', SAFEPAY_API_KEY: merchant, SAFEPAY_SECRET_KEY: 'fixture-api-secret',
      SAFEPAY_WEBHOOK_SECRET: fixtureSecret, SAFEPAY_STORE_ORIGIN: 'http://localhost:3000',
      NEXT_PUBLIC_FIRESTORE_EMULATOR_HOST: host, VERCEL_ENV: 'production',
    });
    const req = new Request('http://localhost:3000/api/safepay/checkout', { method: 'POST' });
    assert.deepEqual(await availability().json(), { enabled: false });
    assert.equal((await checkoutRoute(req)).status, 404);
    process.env.VERCEL_ENV = 'development';
    assert.deepEqual(await availability().json(), { enabled: true });
    assert.equal((await checkoutRoute(req)).status, 403);
    const { tracker, input } = await setup();
    const forgedReturn = new Request('http://localhost:3000/api/safepay/status/' + input.key + '?status=paid');
    const context = { params: Promise.resolve({ id: input.key }) };
    assert.deepEqual(await (await statusRoute(forgedReturn, context)).json(), { status: 'pending', total: expectedAmount / 100 });
    const body = JSON.stringify(event(tracker));
    const signed = new Request('http://localhost:3000/api/safepay/webhook', { method: 'POST', body,
      headers: { 'X-SFPY-SIGNATURE': createHmac('sha512', fixtureSecret).update(body).digest('hex') } });
    assert.equal((await webhookRoute(signed.clone())).status, 200);
    assert.equal((await webhookRoute(signed)).status, 200);
    assert.deepEqual(await (await statusRoute(forgedReturn, context)).json(), { status: 'paid', total: expectedAmount / 100 });
  } finally {
    for (const key of Object.keys(process.env)) if (!(key in env)) delete process.env[key];
    Object.assign(process.env, env);
  }
});


test('private COD receipt, fulfillment and collection remain independent', async () => {
  const input = payload();
  const { orderId, token } = await createCodOrder(db, input);
  let receipt = (await privateOrder(db, orderId, token))!;
  assert.equal(receipt.total, 2298.5);
  assert.equal(paymentLabel(receipt), 'Cash on delivery \u00b7 PKR 2,298.5 due at delivery.');
  assert.equal(await privateOrder(db, orderId, 'f'.repeat(64)), null);
  assert.equal(await privateOrder(db, orderId, ''), null);
  assert.equal(JSON.stringify(receipt).includes('Fixture'), false);
  await updateOrder(db, orderId, { action: 'fulfillment', status: 'delivered', courier: 'Test courier', trackingNumber: '123', trackingUrl: 'https://example.com/track/123' }, 'admin-test');
  receipt = (await privateOrder(db, orderId, token))!;
  assert.equal(receipt.status, 'delivered'); assert.equal(receipt.trackingNumber, '123');
  assert.match(paymentLabel(receipt), /due at delivery/);
  await updateOrder(db, orderId, { action: 'collect' }, 'admin-test');
  assert.equal(paymentLabel((await privateOrder(db, orderId, token))!), 'Paid on delivery');
  const saved = await orderState(orderId); assert.equal(saved.codCollection.by, 'admin-test'); assert.ok(saved.codCollection.at);
});

test('Safepay receipt uses only verified payment and retains status on cancellation', async () => {
  const { input, result, tracker } = await setup();
  const token = result.receiptToken!;
  assert.equal(paymentLabel((await privateOrder(db, input.key, token))!), 'Awaiting payment confirmation.');
  await updateOrder(db, input.key, { action: 'fulfillment', status: 'cancelled', courier: '', trackingNumber: '', trackingUrl: '' }, 'admin-test');
  await assert.rejects(updateOrder(db, input.key, { action: 'collect' }, 'admin-test'));
  await deliver(event(tracker));
  const receipt = (await privateOrder(db, input.key, token))!;
  assert.equal(receipt.status, 'cancelled');
  assert.equal(paymentLabel(receipt), 'Paid online \u00b7 PKR 1,998.5 received.');
});
