import type { Metadata } from 'next';
import { Suspense } from 'react';
import Link from 'next/link';
import { collectionUrl } from '@/lib/collections';
import { getPublicCollectionDirectory } from '@/lib/storefrontCatalog';

export const dynamic = 'force-dynamic';
export const metadata: Metadata = {
  title: 'Collections',
  description: 'Explore Zellm’s collections.',
  alternates: { canonical: '/collections' },
};

const grid = 'grid grid-cols-2 gap-x-4 gap-y-8 md:grid-cols-3 lg:grid-cols-4';

export default function CollectionsPage() {
  return <main className="px-gutter pb-section">
    <h1 className="mb-heading text-h3">Collections</h1>
    <Suspense fallback={<div className={grid} role="status" aria-label="Loading collections">
      {Array.from({ length: 4 }, (_, index) => <div key={index} className="aspect-[4/3] animate-pulse rounded-sm bg-surface-secondary" />)}
    </div>}>
      <CollectionDirectory />
    </Suspense>
  </main>;
}

async function CollectionDirectory() {
  const { collections } = await getPublicCollectionDirectory();
  if (!collections.length) return <p className="text-muted">No collections are available yet.</p>;
  return <ul className={grid}>
    {collections.map(entry => <li key={entry.id}>
      <Link href={collectionUrl(entry.slug)} className="group block">
        {entry.image ? <img src={entry.image.url} alt="" loading="lazy" className="aspect-[4/3] w-full rounded-sm object-cover" /> :
          <div className="grid aspect-[4/3] place-items-center rounded-sm bg-surface-secondary text-h4 text-brand" aria-hidden>{entry.title.slice(0, 1)}</div>}
        <h2 className="mt-3 break-words text-h6 group-hover:underline">{entry.title}</h2>
        {entry.description && <p className="mt-1 line-clamp-2 text-small text-muted">{entry.description}</p>}
      </Link>
    </li>)}
  </ul>;
}
