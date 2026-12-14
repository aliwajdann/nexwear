'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import AdminNav from '@/components/admin/AdminNav';
import ProductEditor from '@/components/admin/ProductEditor';
import { fetchAdminCollections } from '@/lib/adminCollections';
import type { AdminCollection } from '@/lib/collections';

export default function NewProduct() {
  const router = useRouter();
  const [collections, setCollections] = useState<AdminCollection[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [attempt, retry] = useState(0);
  useEffect(() => {
    let current = true;
    fetchAdminCollections().then(result => {
      if (current) setCollections(result);
    }).catch(() => {
      if (current) setError('Collections could not be loaded.');
    }).finally(() => {
      if (current) setLoading(false);
    });
    return () => { current = false; };
  }, [attempt]);
  const goBack = () => router.push('/admin/products');
  return <div className="mx-auto mt-24 max-w-6xl px-4 pb-20 md:mt-30 md:px-8">
    <AdminNav />
    <h1 className="mb-6 text-3xl md:text-4xl">Create product</h1>
    {loading ? <div className="admin-card h-96 animate-pulse" role="status" aria-label="Loading product form" /> :
      error ? <div className="admin-card space-y-3 p-5"><p role="alert">{error}</p>
        <button className="admin-btn-outline" onClick={() => { setError(''); setLoading(true); retry(value => value + 1); }}>Retry</button>
      </div> :
      <ProductEditor collections={collections} setCollections={setCollections} onSaved={goBack} onCancel={goBack} />}
  </div>;
}
