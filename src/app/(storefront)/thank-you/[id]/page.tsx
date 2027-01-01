import Link from 'next/link';
import { notFound } from 'next/navigation';
import { getAdminFirestore } from '@/lib/firebaseAdmin';
import { privateOrder, paymentLabel } from '@/lib/orderFlow';
import { privateOrderPath } from '@/lib/orderNumber';
export const dynamic = 'force-dynamic';
export const metadata = { robots: { index: false, follow: false } };
export default async function ThankYou({ params, searchParams }: { params: Promise<{id:string}>, searchParams: Promise<{token?:string}> }) {
  const { id } = await params; const { token } = await searchParams;
  const order = await privateOrder(getAdminFirestore(), id, typeof token === 'string' ? token : '');
  if (!order || order.paymentMethod !== 'cod') notFound();
  return <main className="mx-auto max-w-lg px-4 text-center">
    <h1 className="text-h4">Thank you for your order</h1>
    <p className="mt-4">Order #{order.orderNumber}</p>
    <p className="mt-2 font-semibold">Total: PKR {Number(order.total).toLocaleString('en-PK', {maximumFractionDigits: 2})}</p>
    <p className="mt-2">{paymentLabel(order)}</p>
    <Link className="mt-8 block rounded bg-brand py-3 font-semibold text-inverse" href={privateOrderPath(id, token!)}>View order &amp; track delivery</Link>
  </main>;
}
