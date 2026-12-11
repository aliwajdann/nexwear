import { createHmac, timingSafeEqual } from 'node:crypto';
import { Timestamp, type Firestore } from 'firebase-admin/firestore';

export async function handleWebhook(db: Firestore, body: Buffer, signature: string | null, secret: string, apiKey: string) {
  if (!signature || !/^[0-9a-f]{128}$/i.test(signature) ||
      !timingSafeEqual(createHmac('sha512', secret).update(body).digest(), Buffer.from(signature, 'hex'))) return 401;
  let event;
  try { event = JSON.parse(body.toString('utf8')); } catch { return 400; }
  if (!event || event.version !== '2.0.0' || event.merchant_api_key !== apiKey) return 400;
  if (!['payment.succeeded', 'payment.failed'].includes(event.type)) return 200;
  const { data, token } = event;
  if (typeof token !== 'string' || !/^evt_[\w-]{1,200}$/.test(token) ||
      typeof data?.tracker !== 'string' || !/^track_[\w-]{1,200}$/.test(data.tracker)) return 400;

  return db.runTransaction(async tx => {
    const ref = db.collection('safepayEvents').doc(token);
    if ((await tx.get(ref)).exists) return 200;
    const mapping = (await tx.get(db.collection('safepayTrackers').doc(data.tracker))).data();
    // This merchant may also use the same sandbox account for other stores.
    if (!mapping) return 200;
    const paymentRef = db.collection('safepayPayments').doc(mapping.orderId);
    const orderRef = db.collection('orders').doc(mapping.orderId);
    const [paymentSnap, orderSnap] = await tx.getAll(paymentRef, orderRef);
    const payment = paymentSnap.data();
    const order = orderSnap.data();
    if (!payment || !order || payment.tracker !== data.tracker || payment.orderId !== orderRef.id ||
        order.paymentMethod !== 'safepay_sandbox' || (data.metadata?.order_id && data.metadata.order_id !== orderRef.id)) return 409;
    const captured = event.type === 'payment.succeeded';
    if (captured && (data.state !== 'TRACKER_ENDED' || !Number.isSafeInteger(data.amount) ||
        payment.amount !== data.amount || data.amount !== Math.round(order.total * 100) ||
        data.currency !== 'PKR' || data.currency !== payment.currency)) return 409;
    tx.create(ref, { orderId: orderRef.id, tracker: data.tracker, type: event.type, receivedAt: Timestamp.now() });
    if (payment.status !== 'paid') {
      const status = captured ? 'paid' : 'failed';
      tx.update(paymentRef, { status });
      tx.update(orderRef, { paymentStatus: status, ...(captured && order.status === 'awaiting_payment' && { status: 'pending' }) });
    }
    return 200;
  });
}
