'use client';

import { useEffect, useMemo, useState } from 'react';
import Link from 'next/link';
import { collection, query, orderBy, onSnapshot } from 'firebase/firestore';
import { Clock, ImageOff, Package, ShoppingCart, UserCheck } from 'lucide-react';
import { db } from '@/lib/firebase';
import { catalogRequest } from '@/lib/adminCollections';
import type { StoreProduct } from '@/lib/productData';
import AdminNav from "@/components/admin/AdminNav";


interface CartActivity {
  id: string;
  productId: string;
  timestamp: any;
  userId?: string | null;
}

const PAGE_SIZE = 25;

const timeAgo = (date?: Date) => {
  if (!date) return 'Just now';
  const s = Math.floor((Date.now() - date.getTime()) / 1000);
  if (s < 60) return 'Just now';
  const m = Math.floor(s / 60);
  if (m < 60) return `${m} min ago`;
  const h = Math.floor(m / 60);
  if (h < 24) return `${h} hr ago`;
  const d = Math.floor(h / 24);
  if (d < 7) return `${d} day${d > 1 ? 's' : ''} ago`;
  return date.toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric' });
};

function Thumb({ product, size = 'h-12 w-12' }: { product?: StoreProduct; size?: string }) {
  const cover = product?.media?.find(m => m.type === 'image')?.url;
  return (
    <div className={`${size} shrink-0 overflow-hidden rounded-xl border border-champagne/30 bg-champagne/10`}>
      {cover ? (
        <img src={cover} alt="" className="h-full w-full object-cover" />
      ) : (
        <div className="flex h-full w-full items-center justify-center text-champagne">
          <ImageOff size={16} />
        </div>
      )}
    </div>
  );
}

function StatCard({
  label,
  value,
  icon: Icon,
}: {
  label: string;
  value: string | number;
  icon: React.ComponentType<{ size?: number }>;
}) {
  return (
    <div className="admin-card flex items-center gap-4 p-5">
      <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-brand/10 text-brand">
        <Icon size={20} />
      </div>
      <div className="min-w-0">
        <p className="text-xs uppercase tracking-wider text-black/50">{label}</p>
        <p className="truncate text-xl font-semibold">{value}</p>
      </div>
    </div>
  );
}

export default function CartActivityPage() {
  const [activity, setActivity] = useState<CartActivity[]>([]);
  const [productMap, setProductMap] = useState<Record<string, StoreProduct>>({});
  const [loading, setLoading] = useState(true);
  const [visible, setVisible] = useState(PAGE_SIZE);

  useEffect(() => {
    const q = query(collection(db, 'cartActivity'), orderBy('timestamp', 'desc'));

    const unsubscribe = onSnapshot(
      q,
      (snapshot) => {
        const logs = snapshot.docs.map((doc) => ({
          id: doc.id,
          ...doc.data(),
        })) as CartActivity[];
        setActivity(logs);
        setLoading(false);
      },
      (error) => {
        console.error('cartActivity listener error', error);
        setLoading(false);
      }
    );

    return () => unsubscribe();
  }, []);

  // Look up product names + photos so we don't show raw IDs
  useEffect(() => {
    catalogRequest<{ products: StoreProduct[] }>('/api/admin/products').then(({ products }) => {
      setProductMap(Object.fromEntries(products.map(product => [product.id, product])));
    }).catch(error => console.error('Could not load product names', error));
  }, []);

  const stats = useMemo(() => {
    const dayAgo = Date.now() - 24 * 60 * 60 * 1000;
    const counts: Record<string, number> = {};
    let signedIn = 0;
    let last24 = 0;

    for (const log of activity) {
      counts[log.productId] = (counts[log.productId] || 0) + 1;
      if (log.userId) signedIn++;
      const d = log.timestamp?.toDate?.();
      if (d && d.getTime() > dayAgo) last24++;
    }

    const top = Object.entries(counts)
      .sort((a, b) => b[1] - a[1])
      .slice(0, 5);

    return {
      total: activity.length,
      unique: Object.keys(counts).length,
      signedIn,
      last24,
      top,
    };
  }, [activity]);

  return (
    <div className="mt-24 md:mt-30 px-4 pb-20 md:px-8">
      <div className="mx-auto max-w-6xl">
        <AdminNav />

        {/* Header */}
        <div className="mb-8 flex items-end justify-between gap-4">
          <div>
            <p className="mb-2 text-xs font-medium uppercase tracking-[0.25em] text-brand">
              Zellm Admin
            </p>
            <h1 className="text-3xl md:text-4xl">Cart activity</h1>
            <p className="mt-1 text-sm text-black/55">
              See what shoppers are adding to their bags, as it happens.
            </p>
          </div>

          <span className="inline-flex shrink-0 items-center gap-2 rounded-full border border-champagne/40 bg-white px-4 py-2 text-xs font-medium">
            <span className="relative flex h-2.5 w-2.5">
              <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-emerald-400 opacity-75" />
              <span className="relative inline-flex h-2.5 w-2.5 rounded-full bg-emerald-500" />
            </span>
            Live
          </span>
        </div>

        {/* Stats */}
        <div className="mb-8 grid grid-cols-2 gap-4 lg:grid-cols-4">
          <StatCard label="Total adds" value={stats.total} icon={ShoppingCart} />
          <StatCard label="Products" value={stats.unique} icon={Package} />
          <StatCard label="Signed-in adds" value={stats.signedIn} icon={UserCheck} />
          <StatCard label="Last 24 hours" value={stats.last24} icon={Clock} />
        </div>

        <div className="grid gap-5 lg:grid-cols-3 lg:items-start">
          {/* Activity feed */}
          <section className="admin-card overflow-hidden lg:col-span-2">
            <div className="border-b border-champagne/25 px-5 py-4">
              <h2 className="text-base font-semibold">Recent activity</h2>
            </div>

            {loading ? (
              <ul className="divide-y divide-champagne/20">
                {Array.from({ length: 6 }).map((_, i) => (
                  <li key={i} className="flex animate-pulse items-center gap-4 px-5 py-4">
                    <div className="h-12 w-12 rounded-xl bg-champagne/15" />
                    <div className="flex-1 space-y-2">
                      <div className="h-3 w-1/2 rounded bg-champagne/15" />
                      <div className="h-3 w-1/4 rounded bg-champagne/10" />
                    </div>
                  </li>
                ))}
              </ul>
            ) : activity.length === 0 ? (
              <p className="px-6 py-16 text-center text-sm text-black/50">
                No cart activity yet. It will appear here the moment someone adds an item.
              </p>
            ) : (
              <>
                <ul className="divide-y divide-champagne/20">
                  {activity.slice(0, visible).map((log) => {
                    const product = productMap[log.productId];
                    const date = log.timestamp?.toDate?.();
                    return (
                      <li key={log.id} className="flex items-center gap-4 px-5 py-4">
                        <Thumb product={product} />

                        <div className="min-w-0 flex-1">
                          <Link
                            href={`/products/${log.productId}`}
                            className="line-clamp-1 text-sm font-medium transition-colors hover:text-brand"
                          >
                            {product?.title || log.productId}
                          </Link>
                          <p className="text-xs text-black/45">Added to bag</p>
                        </div>

                        <div className="shrink-0 text-right">
                          {log.userId ? (
                            <span
                              title={log.userId}
                              className="inline-block rounded-full bg-brand/10 px-2.5 py-1 text-[11px] font-medium text-brand"
                            >
                              User · {log.userId.slice(-6)}
                            </span>
                          ) : (
                            <span className="inline-block rounded-full bg-black/5 px-2.5 py-1 text-[11px] font-medium text-black/55">
                              Guest
                            </span>
                          )}
                          <p
                            title={date?.toLocaleString('en-GB', { timeZone: 'Asia/Karachi' })}
                            className="mt-1 text-xs text-black/45"
                          >
                            {timeAgo(date)}
                          </p>
                        </div>
                      </li>
                    );
                  })}
                </ul>

                {visible < activity.length && (
                  <div className="border-t border-champagne/25 p-4 text-center">
                    <button
                      onClick={() => setVisible((v) => v + PAGE_SIZE)}
                      className="admin-btn-outline"
                    >
                      Show more
                    </button>
                  </div>
                )}
              </>
            )}
          </section>

          {/* Top products */}
          <aside className="admin-card p-5 md:p-6">
            <h2 className="text-base font-semibold">Most added to bag</h2>
            <p className="mb-5 mt-0.5 text-xs text-black/45">Top products by add-to-cart count.</p>

            {stats.top.length === 0 ? (
              <p className="text-sm text-black/45">Nothing to rank yet.</p>
            ) : (
              <ol className="space-y-5">
                {stats.top.map(([productId, count], i) => {
                  const product = productMap[productId];
                  return (
                    <li key={productId} className="flex items-center gap-3">
                      <span className="w-4 text-xs font-medium text-black/35">{i + 1}</span>
                      <Thumb product={product} size="h-10 w-10" />
                      <div className="min-w-0 flex-1">
                        <div className="flex items-baseline justify-between gap-2">
                          <Link
                            href={`/products/${productId}`}
                            className="line-clamp-1 text-sm font-medium hover:text-brand"
                          >
                            {product?.title || productId}
                          </Link>
                          <span className="shrink-0 text-sm font-semibold text-brand">{count}</span>
                        </div>
                        <div className="mt-1.5 h-1.5 overflow-hidden rounded-full bg-champagne/15">
                          <div
                            className="h-full rounded-full bg-brand"
                            style={{ width: `${(count / stats.top[0][1]) * 100}%` }}
                          />
                        </div>
                      </div>
                    </li>
                  );
                })}
              </ol>
            )}
          </aside>
        </div>
      </div>
    </div>
  );
}