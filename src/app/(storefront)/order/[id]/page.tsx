import Link from 'next/link';
import { notFound } from 'next/navigation';
import { getAdminFirestore } from '@/lib/firebaseAdmin';
import { privateOrder, paymentLabel } from '@/lib/orderFlow';
import { getCartOptionLabels } from '@/redux/cartSlice';
export const dynamic = 'force-dynamic';
export const metadata = { robots: { index: false, follow: false } };
const money = (n: number) => 'PKR ' + Number(n || 0).toLocaleString('en-PK', { maximumFractionDigits: 2 });
export default async function OrderPage({ params, searchParams }: { params: Promise<{id: string}>, searchParams: Promise<{token?: string}> }) {
  const { id } = await params;
  const { token } = await searchParams;
  const order = await privateOrder(getAdminFirestore(), id, typeof token === 'string' ? token : '');
  if (!order) notFound();
  const date = new Date(order.createdAt);
  let trackingUrl = '';
  try { const u = new URL(order.trackingUrl); if (u.protocol === 'https:' && !u.username && !u.password) trackingUrl = u.href; } catch {}
  return <main className="mx-auto max-w-lg px-4 pb-16">
    <h1 className="text-h4">Your order</h1>
    <p className="mt-2 text-muted">Order #{order.orderNumber} · {Number.isNaN(date.getTime()) ? 'Date unavailable' : date.toLocaleDateString('en-GB', {day:'numeric', month:'short', year:'numeric', timeZone:'Asia/Karachi'})}</p>
    <section className="mt-6 rounded-sm border border-border bg-surface p-5">
      <h2 className="text-h6">Items</h2>
      <ul className="divide-y divide-border">{order.items.map((item: any, index: number) => <li key={index} className="py-4">
        <div className="flex justify-between gap-4"><span><span className="product-title">{item.title}</span> × {item.quantity}</span><span className="whitespace-nowrap font-semibold">{money(item.price * item.quantity)}</span></div>
        {getCartOptionLabels(item).map(option => <p key={option.name} className="text-small text-muted">{option.name}: {option.value}</p>)}
      </li>)}</ul>
      <dl className="space-y-2 border-t border-border pt-4 text-small">
        <div className="flex justify-between"><dt>Subtotal</dt><dd className="font-semibold">{money(order.subtotal)}</dd></div>
        <div className="flex justify-between"><dt>Delivery fee</dt><dd className="font-semibold">{money(order.deliveryFee)}</dd></div>
        <div className="flex justify-between font-medium"><dt>Total</dt><dd className="font-semibold">{money(order.total)}</dd></div>
      </dl>
    </section>
    <section className="mt-4 rounded-sm border border-border bg-surface p-5"><h2 className="text-h6">Payment</h2><p className="mt-2">{paymentLabel(order)}</p></section>
    <section className="mt-4 rounded-sm border border-border bg-surface p-5"><h2 className="text-h6">Delivery</h2>
      <p className="mt-2 capitalize">{order.status === 'awaiting_payment' ? 'On hold for payment' : order.status}</p>
      {order.courier && <p>Courier: {order.courier}</p>}{order.trackingNumber && <p>Tracking number: {order.trackingNumber}</p>}
      {trackingUrl && <a className="text-brand underline" href={trackingUrl} target="_blank" rel="noopener noreferrer">Track with courier</a>}
    </section>
    <p className="mt-5 text-small text-muted">Save this private link to check your order again.</p><Link href="/" className="mt-6 inline-block underline">Continue shopping</Link>
  </main>;
}
