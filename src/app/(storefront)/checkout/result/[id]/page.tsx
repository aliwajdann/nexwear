'use client';

import Link from 'next/link';
import { useParams, useSearchParams } from 'next/navigation';
import { useEffect, useState } from 'react';
import { useDispatch } from 'react-redux';
import { store } from '@/lib/store';
import { clearCart } from '@/redux/cartSlice';
import { resultStatus, settleReturnedCart } from '@/lib/safepay/cart';

export default function PaymentResult() {
  const { id } = useParams<{ id: string }>();
  const cancelled = useSearchParams().get('cancelled') === '1';
  const [status, setStatus] = useState('pending');
  const [total, setTotal] = useState<number>();
  const [token, setToken] = useState<string | null>(null);
  const dispatch = useDispatch();

  useEffect(() => {
    setToken(sessionStorage.getItem('order.token.' + id));
    let stopped = false;
    let timer: ReturnType<typeof setTimeout>;
    async function check() {
      try {
        const response = await fetch('/api/safepay/status/' + encodeURIComponent(id), { cache: 'no-store' });
        if (stopped) return;
        if (response.status === 404) { setStatus('missing'); return; }
        if (!response.ok) throw new Error();
        const result = await response.json();
        if (stopped) return;
        setStatus(result.status);
        setTotal(result.total);
        if (result.status === 'paid') {
          try {
            settleReturnedCart(id, result.status, sessionStorage, store.getState().cart.items, () => dispatch(clearCart()));
          } catch { /* The verified receipt remains available if browser storage is unavailable. */ }
          return;
        }
      } catch {
        if (stopped) return;
        setStatus('unavailable');
      }
      timer = setTimeout(check, 3500);
    }
    void check();
    return () => { stopped = true; clearTimeout(timer); };
  }, [id, dispatch]);

  const paid = status === 'paid';
  return (
    <main className="mx-auto max-w-lg px-4 text-center" aria-live="polite">
      <h1 className="text-h4">{resultStatus(status, cancelled)}</h1>
      <p className="my-4 text-body">{paid
        ? <>Safepay confirmed <span className="font-semibold">PKR {total?.toLocaleString('en-PK')}</span> for order #{id.slice(-6).toUpperCase()}.</>
        : (status === 'failed' || cancelled) ? 'Your bag is saved. Return to checkout to try again.'
        : status === 'missing' ? 'Check your payment return link.'
        : 'Your bag is saved. This page checks for confirmation automatically. You can also revisit this link.'}</p>
      {paid && token && <Link href={'/order/' + encodeURIComponent(id) + '?token=' + encodeURIComponent(token)} className="my-4 block rounded bg-brand py-3 font-semibold text-inverse">View order &amp; track delivery</Link>}
      <Link href={paid ? '/' : '/checkout'} className="text-brand underline">
        {paid ? 'Continue shopping' : 'Return to checkout'}
      </Link>
    </main>
  );
}
