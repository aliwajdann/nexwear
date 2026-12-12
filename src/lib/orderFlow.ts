import { randomBytes, timingSafeEqual } from 'node:crypto';
import { Timestamp, type Firestore } from 'firebase-admin/firestore';
import { checkoutInput, quoteCart } from './safepay/quote';
import { deliveryFeePKR } from './delivery';
import { customerOrderNumber } from './orderNumber';

export const fulfillmentStatuses = ['pending', 'confirmed', 'processing', 'shipped', 'delivered', 'completed', 'cancelled'] as const;
export async function createCodOrder(db: Firestore, raw: unknown) {
  const input = checkoutInput(raw);
  const refs = [...new Set(input.items.map(i => i.id))].map(id => db.collection('products').doc(id));
  const snapshots = await db.getAll(...refs);
  const quote = quoteCart(input.items, new Map(snapshots.filter(s => s.exists).map(s => [s.id, s.data()!])));
  const deliveryFee = deliveryFeePKR(quote.subtotal, 'cod');
  const total = quote.subtotal + deliveryFee;
  const orderNumber = customerOrderNumber(input.key);
  const token = randomBytes(32).toString('hex');
  await db.collection('orders').doc(input.key).create({ items: quote.items, customer: input.customer,
    subtotal: quote.subtotal, deliveryFee, total, orderNumber,
    createdAt: Timestamp.now(), paymentMethod: 'cod', status: 'pending', receiptToken: token });
  return { orderId: input.key, token, orderNumber, total, email: input.customer.email };
}
export async function privateOrder(db: Firestore, id: string, token: string) {
  if (!/^[a-zA-Z0-9_-]{1,100}$/.test(id) || !/^[a-f0-9]{64}$/.test(token)) return null;
  const snap = await db.collection('orders').doc(id).get();
  const d = snap.data();
  if (!d || typeof d.receiptToken !== 'string' || !/^[a-f0-9]{64}$/.test(d.receiptToken) ||
      !timingSafeEqual(Buffer.from(token, 'hex'), Buffer.from(d.receiptToken, 'hex'))) return null;
  return { orderNumber: customerOrderNumber(id, d.orderNumber),
    createdAt: d.createdAt?.toDate?.().toISOString() ?? d.createdAt ?? '',
    items: (Array.isArray(d.items) ? d.items : []).map((i: Record<string, any>) => ({
      title: i.title, price: i.price, quantity: i.quantity, selectedOptions: Array.isArray(i.selectedOptions) ? i.selectedOptions.map((option: Record<string, unknown>) => ({ name: option.name, value: option.value })) : [],
      selectedSize: i.selectedSize, selectedColor: i.selectedColor,
    })), subtotal: d.subtotal, deliveryFee: d.deliveryFee, total: d.total,
    paymentMethod: d.paymentMethod || 'cod', paymentStatus: d.paymentStatus || 'pending',
    codCollected: Boolean(d.codCollection?.at && d.codCollection?.by), status: d.status || 'pending',
    courier: d.courier || '', trackingNumber: d.trackingNumber || '', trackingUrl: d.trackingUrl || '' };
}
export function paymentLabel(o: {paymentMethod: string; paymentStatus: string; codCollected: boolean; total: number}) {
  const amount = Number(o.total).toLocaleString('en-PK', {maximumFractionDigits: 2});
  if (o.paymentMethod === 'cod') return o.codCollected ? 'Paid on delivery' : `Cash on delivery · PKR ${amount} due at delivery.`;
  return o.paymentStatus === 'paid' ? `Paid online · PKR ${amount} received.` : 'Awaiting payment confirmation.';
}
export async function updateOrder(db: Firestore, id: string, raw: unknown, adminId: string) {
  if (!/^[a-zA-Z0-9_-]{1,100}$/.test(id) || !raw || typeof raw !== 'object' || Array.isArray(raw)) throw new Error('Invalid update.');
  const body = raw as Record<string, unknown>;
  const ref = db.collection('orders').doc(id);
  await db.runTransaction(async tx => {
    const order = (await tx.get(ref)).data();
    if (!order) throw new Error('Order not found.');
    if (body.action === 'collect') {
      if ((order.paymentMethod || 'cod') !== 'cod') throw new Error('Only COD orders can be marked collected.');
      if (!order.codCollection) tx.update(ref, { codCollection: { by: adminId, at: Timestamp.now() } });
      return;
    }
    if (body.action !== 'fulfillment' || typeof body.status !== 'string' || !fulfillmentStatuses.includes(body.status as typeof fulfillmentStatuses[number])) throw new Error('Invalid fulfillment status.');
    const fields: Record<string, string> = {};
    for (const key of ['courier', 'trackingNumber', 'trackingUrl']) {
      if (typeof body[key] !== 'string' || (body[key] as string).length > 300) throw new Error('Invalid tracking details.');
      fields[key] = (body[key] as string).trim();
    }
    if (fields.trackingUrl) {
      try { const url = new URL(fields.trackingUrl); if (url.protocol !== 'https:' || url.username || url.password) throw new Error(); }
      catch { throw new Error('Tracking link must be an HTTPS URL.'); }
    }
    tx.update(ref, { status: body.status, ...fields, fulfillmentUpdatedBy: adminId, fulfillmentUpdatedAt: Timestamp.now() });
  });
}
