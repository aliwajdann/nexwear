'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { ImageOff, Plus, Search } from 'lucide-react';
import AdminNav from '@/components/admin/AdminNav';
import { fetchAdminCollections, removeAdminCollection } from '@/lib/adminCollections';
import type { AdminCollection } from '@/lib/collections';

export default function CollectionsAdmin() {
  const [entries, setEntries] = useState<AdminCollection[] | null>(null);
  const [query, setQuery] = useState('');
  const [pending, setPending] = useState('');
  const [error, setError] = useState('');
  const [loadError, setLoadError] = useState('');
  const [version, setVersion] = useState(0);

  useEffect(() => {
    let current = true;
    fetchAdminCollections().then(data => { if (current) setEntries(data); }).catch(error => {
      if (current) setLoadError(error.message);
    });
    return () => { current = false; };
  }, [version]);

  const matching = entries?.filter(entry => `${entry.title} ${entry.slug}`.toLowerCase().includes(query.trim().toLowerCase()));

  async function remove(entry: AdminCollection) {
    setError('');
    setPending(entry.id);
    try {
      if (await removeAdminCollection(entry.id, entry.title)) {
        setEntries(previous => previous?.filter(item => item.id !== entry.id) ?? null);
      }
    } catch (error) {
      setError(error instanceof Error ? error.message : 'The collection could not be deleted.');
      setVersion(value => value + 1);
    } finally {
      setPending('');
    }
  }

  return <div className="mx-auto mt-24 max-w-6xl px-4 pb-20 md:mt-30 md:px-8">
    <AdminNav />
    <div className="mb-6 flex flex-wrap items-start justify-between gap-4">
      <div><h1 className="text-3xl md:text-4xl">Collections</h1>
        {entries && <p className="mt-1 text-sm text-black/55">{entries.length} collections</p>}
      </div>
      <Link className="admin-btn-primary" href="/admin/collections/new"><Plus size={16} /> Create collection</Link>
    </div>
    <label className="relative mb-5 block max-w-md">
      <Search size={16} className="pointer-events-none absolute left-4 top-1/2 -translate-y-1/2 text-black/35" />
      <input className="admin-input pl-10" type="search" aria-label="Search collections" placeholder="Search collections…"
        value={query} onChange={event => setQuery(event.target.value)} />
    </label>
    {error && <p role="alert" className="mb-4 text-sm text-red-700">{error}</p>}
    {loadError ? <div className="admin-card space-y-3 p-5">
      <p role="alert">{loadError}</p><button className="admin-btn-outline" onClick={() => { setLoadError(''); setVersion(value => value + 1); }}>Retry</button>
    </div> : !matching ? <div className="admin-card divide-y divide-champagne/30" role="status" aria-label="Loading collections">
      {Array.from({ length: 5 }, (_, i) => <div key={i} className="flex animate-pulse items-center gap-4 p-4">
        <div className="h-14 w-14 rounded bg-champagne/20" /><div className="h-5 w-40 rounded bg-champagne/20" />
      </div>)}
    </div> : !matching.length ? <div className="admin-card p-10 text-center text-sm text-black/55">
      {query ? 'No collections match your search.' : 'Create your first collection to organize products.'}
    </div> : <ul className="admin-card divide-y divide-champagne/30">
      {matching.map(entry => <li key={entry.id} className="grid grid-cols-[auto_minmax(0,1fr)] items-center gap-3 p-4 sm:grid-cols-[auto_minmax(0,1fr)_auto]">
        <div className="grid h-14 w-14 place-items-center overflow-hidden rounded-lg bg-champagne/10 text-brand/50">
          {entry.image ? <img src={entry.image.url} alt="" loading="lazy" className="h-full w-full object-cover" /> : <ImageOff size={20} />}
        </div>
        <div className="min-w-0">
          <Link className="break-words font-semibold hover:underline" href={`/admin/collections/${entry.id}`}>{entry.title}</Link>
          <p className="mt-1 text-sm text-black/55">
            {entry.productCount} {entry.productCount === 1 ? 'product' : 'products'} · {entry.status === 'active' ? 'Active' : entry.status === 'draft' ? 'Draft' : 'Deleting'}
          </p>
        </div>
        <div className="col-span-2 flex flex-wrap gap-2 sm:col-span-1">
          {entry.status !== 'deleting' && <Link className="admin-btn-outline" href={`/admin/collections/${entry.id}`}>Edit</Link>}
          <button type="button" className="admin-btn-danger" disabled={Boolean(pending)} onClick={() => remove(entry)}>
            {pending === entry.id ? 'Deleting…' : entry.status === 'deleting' ? 'Retry deletion' : 'Delete'}
          </button>
        </div>
      </li>)}
    </ul>}
  </div>;
}
