'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { ImageOff, Plus, Search } from 'lucide-react';
import { catalogRequest } from '@/lib/adminCollections';
import type { AdminCollection } from '@/lib/collections';
import type { StoreProduct } from '@/lib/productData';
import AdminNav from '@/components/admin/AdminNav';
import ProductEditor from '@/components/admin/ProductEditor';
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from '@/components/ui/dialog';

export default function AdminProducts() {
  const [products, setProducts] = useState<StoreProduct[]>([]);
  const [collections, setCollections] = useState<AdminCollection[]>([]);
  const [editing, setEditing] = useState<StoreProduct | null>(null);
  const [editorBusy, setEditorBusy] = useState(false);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [query, setQuery] = useState('');
  const [filter, setFilter] = useState('');
  const [version, setVersion] = useState(0);

  useEffect(() => {
    let current = true;
    catalogRequest<{ products: StoreProduct[]; collections: AdminCollection[] }>('/api/admin/products')
      .then(data => {
        if (!current) return;
        setProducts(data.products);
        setCollections(data.collections);
      }).catch(error => {
        if (current) setError(error.message);
      }).finally(() => {
        if (current) setLoading(false);
      });
    return () => { current = false; };
  }, [version]);

  const names = new Map(collections.map(entry => [entry.id, entry.title]));
  const search = query.trim().toLowerCase();
  const filtered = products.filter(product =>
    (!filter || (filter === 'unassigned' ? !product.collectionIds.length : product.collectionIds.includes(filter))) &&
    (!search || [product.title, product.productCode, ...product.tags,
      ...product.collectionIds.map(id => names.get(id) ?? ''), ...product.subCollections.map(sub => sub.name)]
      .some(value => value.toLowerCase().includes(search))),
  );

  function reload() {
    setLoading(true);
    setError('');
    setVersion(previous => previous + 1);
  }

  return <div className="mx-auto mt-24 max-w-6xl px-4 pb-20 md:mt-30 md:px-8">
    <AdminNav />
    <div className="mb-6 flex flex-wrap items-start justify-between gap-4">
      <div><h1 className="text-3xl md:text-4xl">All products</h1>
        {!loading && !error && <p className="mt-1 text-sm text-black/55">{products.length} products</p>}
      </div>
      <Link className="admin-btn-primary" href="/admin/products/new"><Plus size={16} /> Create product</Link>
    </div>
    <div className="mb-5 flex flex-col gap-3 sm:flex-row">
      <label className="relative max-w-md flex-1">
        <Search size={16} className="pointer-events-none absolute left-4 top-1/2 -translate-y-1/2 text-black/35" />
        <input className="admin-input pl-10" type="search" aria-label="Search products" placeholder="Search products…"
          value={query} onChange={event => setQuery(event.target.value)} />
      </label>
      <select className="admin-input sm:w-56" aria-label="Filter by collection" value={filter} onChange={event => setFilter(event.target.value)}>
        <option value="">All collections</option><option value="unassigned">No collection</option>
        {collections.map(entry => <option key={entry.id} value={entry.id}>{entry.title}</option>)}
      </select>
    </div>
    {loading ? <div className="grid gap-5 sm:grid-cols-2 xl:grid-cols-3" role="status" aria-label="Loading products">
      {Array.from({ length: 6 }, (_, i) => <div key={i} className="admin-card h-96 animate-pulse" />)}
    </div> : error ? <div className="admin-card space-y-3 p-5">
      <p role="alert">{error}</p><button className="admin-btn-outline" onClick={reload}>Retry</button>
    </div> : filtered.length === 0 ? <div className="admin-card p-10 text-center text-sm text-black/55">
      {query || filter ? 'No products match your filters.' : 'Create your first product to start your catalog.'}
    </div> : <div className="grid gap-5 sm:grid-cols-2 xl:grid-cols-3">
      {filtered.map(product => {
        const cover = product.media.find(item => item.type === 'image')?.url;
        return <article key={product.id} className="admin-card flex flex-col overflow-hidden">
          <div className="relative aspect-[4/3] bg-champagne/10">
            {cover ? <img src={cover} alt="" loading="lazy" className="h-full w-full object-cover" /> :
              <div className="grid h-full place-items-center text-champagne"><ImageOff size={28} /></div>}
            {product.media.length > 1 && <span className="absolute bottom-3 right-3 rounded-full bg-black/55 px-2.5 py-1 text-xs text-white">
              {product.media.length} photos
            </span>}
          </div>
          <div className="flex flex-1 flex-col p-5">
            <h2 className="line-clamp-1 text-base font-semibold">{product.title}</h2>
            {product.productCode && <p className="text-xs text-black/50">SKU · {product.productCode}</p>}
            <p className="mt-2 line-clamp-2 text-sm text-black/60">{product.description}</p>
            <div className="mt-3 flex items-baseline gap-2">
              <span className="text-lg font-semibold text-brand">£{product.price}</span>
              {product.originalPrice ? <span className="text-sm text-black/40 line-through">£{product.originalPrice}</span> : null}
            </div>
            <div className="mt-3 flex flex-wrap gap-1.5" aria-label="Collections">
              {product.collectionIds.length ? product.collectionIds.map(id => <span key={id} className="rounded-full bg-brand/10 px-2.5 py-1 text-xs text-brand">
                {names.get(id) ?? 'Unavailable collection'}
              </span>) : <span className="text-xs text-black/55">No collection</span>}
            </div>
            {product.tags.length > 0 && <div className="mt-2 flex flex-wrap gap-1.5">
              {product.tags.slice(0, 3).map(tag => <span key={tag} className="rounded-full bg-champagne/15 px-2.5 py-1 text-xs">{tag}</span>)}
              {product.tags.length > 3 && <span className="text-xs text-black/55">+{product.tags.length - 3}</span>}
            </div>}
            <div className="mt-auto pt-5">
              <button type="button" className="admin-btn-outline w-full" onClick={() => setEditing(product)}>Edit product</button>
            </div>
          </div>
        </article>;
      })}
    </div>}
    <Dialog open={Boolean(editing)} onOpenChange={open => { if (!open && !editorBusy) setEditing(null); }}>
      <DialogContent className="max-h-[90dvh] w-[92%] overflow-y-auto rounded-2xl p-5 sm:max-w-3xl">
        <DialogHeader><DialogTitle>Edit product</DialogTitle><DialogDescription>{editing?.title}</DialogDescription></DialogHeader>
        {editing && <ProductEditor key={editing.id} product={editing} collections={collections} setCollections={setCollections}
          onBusyChange={setEditorBusy}
          onCancel={() => { setEditorBusy(false); setEditing(null); }} onSaved={() => { setEditorBusy(false); setEditing(null); reload(); }}
          onRemoved={id => setProducts(previous => previous.filter(product => product.id !== id))} />}
      </DialogContent>
    </Dialog>
  </div>;
}
