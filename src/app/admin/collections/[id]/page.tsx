'use client';

import { useEffect, useState } from 'react';
import { useParams, useRouter } from 'next/navigation';
import Link from 'next/link';
import AdminNav from '@/components/admin/AdminNav';
import CollectionForm from '@/components/admin/CollectionForm';
import { catalogRequest, removeAdminCollection } from '@/lib/adminCollections';
import { collectionUrl, type StoreCollection } from '@/lib/collections';

type Assignment = { id: string; title: string; productCode: string; assigned: boolean };
type Details = { collection: StoreCollection; products: Assignment[] };

export default function EditCollection() {
  const { id } = useParams<{ id: string }>();
  const router = useRouter();
  const [details, setDetails] = useState<Details | null>(null);
  const [query, setQuery] = useState('');
  const [pending, setPending] = useState('');
  const [onlyAssigned, setOnlyAssigned] = useState(true);
  const [version, retry] = useState(0);
  const [loadError, setLoadError] = useState('');
  const [error, setError] = useState('');
  const [saved, setSaved] = useState(false);
  const url = `/api/admin/collections/${encodeURIComponent(id)}`;

  useEffect(() => {
    let current = true;
    catalogRequest<Details>(url).then(data => { if (current) setDetails(data); })
      .catch(error => { if (current) setLoadError(error.message); });
    return () => { current = false; };
  }, [url, version]);

  const entry = details?.collection;
  const products = details?.products ?? [];
  const text = query.toLowerCase().trim();
  const matching = products.filter(product => (!onlyAssigned || product.assigned) &&
    `${product.title} ${product.productCode}`.toLowerCase().includes(text));

  async function updateAssignment(product: Assignment) {
    setPending(product.id);
    setSaved(false);
    setError('');
    try {
      await catalogRequest(url, 'PUT', { productId: product.id, assigned: !product.assigned });
      setDetails(previous => previous && ({
        ...previous, products: previous.products.map(item => item.id === product.id ? { ...item, assigned: !product.assigned } : item),
      }));
    } catch (error) {
      setError(error instanceof Error ? error.message : 'The product assignment could not be updated.');
    } finally {
      setPending('');
    }
  }

  async function remove() {
    if (!entry) return;
    setPending('delete');
    setError('');
    try {
      if (await removeAdminCollection(entry.id, entry.title)) router.replace('/admin/collections');
    } catch (error) {
      setError(error instanceof Error ? error.message : 'The collection could not be deleted.');
      retry(value => value + 1);
    } finally {
      setPending('');
    }
  }

  return <div className="mx-auto mt-24 max-w-6xl px-4 pb-20 md:mt-30 md:px-8">
    <AdminNav />
    <div className="mb-6 flex flex-wrap items-start justify-between gap-4">
      <h1 className="min-w-0 break-words text-3xl md:text-4xl">{entry?.title ?? 'Edit collection'}</h1>
      {entry?.status === 'active' && <Link className="admin-btn-outline" href={collectionUrl(entry.slug)}>View in store</Link>}
    </div>
    {loadError ? <div className="admin-card space-y-3 p-5"><p role="alert">{loadError}</p>
      <button type="button" className="admin-btn-outline" onClick={() => { setLoadError(''); retry(value => value + 1); }}>Retry</button>
    </div> : !entry ? <div className="admin-card h-96 animate-pulse" role="status" aria-label="Loading collection" /> : <>
      {entry.status !== 'deleting' && <CollectionForm key={entry.id} entry={entry} onSaved={updated => {
        setDetails(previous => previous && ({ ...previous, collection: updated }));
        setSaved(true);
      }} />}
      {saved && <p role="status" className="mt-3 text-right text-sm text-brand">Collection saved.</p>}
      <section className="admin-card mt-6 space-y-4 p-5">
        <h2 className="text-lg font-semibold">Products <span className="text-sm font-normal text-black/55">({products.filter(item => item.assigned).length})</span></h2>
        <div className="flex flex-col gap-3 sm:flex-row">
          <input type="search" aria-label="Search products" className="admin-input" placeholder="Search products or SKUs…"
            value={query} onChange={event => setQuery(event.target.value)} />
          <select className="admin-input sm:w-56" aria-label="Show products" value={onlyAssigned ? 'assigned' : 'all'}
            onChange={event => setOnlyAssigned(event.target.value === 'assigned')}>
            <option value="assigned">Assigned products</option><option value="all">All products</option>
          </select>
        </div>
        <p className="text-sm text-black/55">Product assignments are saved as you add or remove them.</p>
        {matching.length === 0 ? <p className="py-4 text-sm text-black/55">
          {query ? 'No matching products.' : onlyAssigned ? 'No assigned products. Choose All products to add some.' : 'No products in the catalog.'}
        </p> : <ul className="max-h-96 divide-y divide-champagne/30 overflow-y-auto">
          {matching.map(product => <li key={product.id} className="flex items-center justify-between gap-3 py-3">
            <div className="min-w-0 break-words"><p>{product.title}</p>
              {product.productCode && <p className="text-xs text-black/55">{product.productCode}</p>}</div>
            <button type="button" className="admin-btn-outline shrink-0" disabled={Boolean(pending) || entry.status === 'deleting'}
              aria-label={`${product.assigned ? 'Remove' : 'Add'} ${product.title}`}
              onClick={() => updateAssignment(product)}>
              {pending === product.id ? 'Saving…' : product.assigned ? 'Remove' : 'Add'}
            </button>
          </li>)}
        </ul>}
      </section>
      {error && <p role="alert" className="mt-4 text-sm text-red-700">{error}</p>}
      <button type="button" className="admin-btn-danger mt-6" disabled={Boolean(pending)} onClick={remove}>
        {pending === 'delete' ? 'Deleting…' : entry.status === 'deleting' ? 'Retry deletion' : 'Delete collection'}
      </button>
    </>}
  </div>;
}
