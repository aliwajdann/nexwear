import { createHash, randomBytes } from 'node:crypto';
import { Timestamp, type Firestore } from 'firebase-admin/firestore';
import { checkoutInput, CheckoutError, quoteCart } from './quote';

type Gateway = {
  tracker(orderId: string, amount: number): Promise<string>;
  checkout(orderId: string, tracker: string): Promise<string>;
};

export async function startCheckout(db: Firestore, gateway: Gateway, raw: unknown) {
  const { key, customer, items } = checkoutInput(raw);
  const fingerprint = createHash('sha256').update(JSON.stringify({ customer, items })).digest('hex');
  const order = db.collection('orders').doc(key);
  const payment = db.collection('safepayPayments').doc(key);

  const saved = await db.runTransaction(async tx => {
    const prior = (await tx.get(payment)).data();
    if (prior) {
      if (prior.fingerprint !== fingerprint) throw new CheckoutError('This checkout has changed. Start a new checkout.');
      return prior;
    }
    const refs = [...new Set(items.map(i => i.id))].map(id => db.collection('products').doc(id));
    const snapshots = await tx.getAll(...refs);
    const products = new Map(snapshots.filter(s => s.exists).map(s => [s.id, s.data()!]));
    const { amount, ...quote } = quoteCart(items, products);
    const createdAt = Timestamp.now();
    tx.create(order, { ...quote, customer, orderNumber: key.slice(-6).toUpperCase(), createdAt,
      paymentMethod: 'safepay_sandbox', paymentStatus: 'pending', status: 'awaiting_payment' });
    const pending = { receiptToken: randomBytes(32).toString('hex'), orderId: key, amount, currency: 'PKR', status: 'pending', fingerprint, tracker: '', createdAt };
    tx.create(payment, pending);
    return pending;
  });

  if (saved.receiptToken) await order.set({ receiptToken: saved.receiptToken }, { merge: true });
  if (saved.status === 'paid') return { orderId: key, paid: true, total: saved.amount / 100, receiptToken: saved.receiptToken };
  let tracker: string = saved.tracker;
  if (!tracker) {
    const proposed = await gateway.tracker(key, saved.amount);
    // Only the winning tracker can be handed to a shopper, even on concurrent starts.
    tracker = await db.runTransaction(async tx => {
      const current = (await tx.get(payment)).data()!;
      if (current.tracker) return current.tracker;
      tx.create(db.collection('safepayTrackers').doc(proposed), { orderId: key });
      tx.update(payment, { tracker: proposed });
      return proposed;
    });
  }
  const checkoutUrl = await gateway.checkout(key, tracker);
  return { orderId: key, checkoutUrl, total: saved.amount / 100, receiptToken: saved.receiptToken };
}
