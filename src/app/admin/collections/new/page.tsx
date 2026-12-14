'use client';

import { useRouter } from 'next/navigation';
import AdminNav from '@/components/admin/AdminNav';
import CollectionForm from '@/components/admin/CollectionForm';

export default function NewCollection() {
  const router = useRouter();
  return <div className="mx-auto mt-24 max-w-6xl px-4 pb-20 md:mt-30 md:px-8">
    <AdminNav />
    <h1 className="mb-6 text-3xl md:text-4xl">Create collection</h1>
    <CollectionForm onSaved={entry => router.replace(`/admin/collections/${entry.id}`)}
      onCancel={() => router.push('/admin/collections')} />
  </div>;
}
