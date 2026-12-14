import type { Metadata } from 'next';
import { Suspense } from 'react';
import Link from 'next/link';
import { notFound, permanentRedirect } from 'next/navigation';
import ProductGrid from './ProductGrid';
import { collectionUrl, type SubCollection } from '@/lib/collections';
import { formerSlug } from '@/lib/legacyCollections';
import { getPublicCollection, getPublicCollectionProducts } from '@/lib/storefrontCatalog';

async function resolvePage(slug: string, subSlug?: string) {
  const entry = await getPublicCollection(slug);
  if (!entry) notFound();
  const sub = subSlug ? entry.subCollections.find(item => item.slug === formerSlug(subSlug)) : undefined;
  if (subSlug && !sub) notFound();
  return { entry, sub, title: sub?.name ?? entry.title };
}

export async function collectionMetadata(slug: string, subSlug?: string): Promise<Metadata> {
  const { entry, sub, title } = await resolvePage(slug, subSlug);
  const url = collectionUrl(entry.slug, sub?.slug);
  const description = entry.description || `Shop the ${title} collection at Zellm.`;
  return {
    title, description, alternates: { canonical: url },
    openGraph: { title, description, url, ...(entry.image && { images: [entry.image.url] }) },
  };
}

export default async function CollectionPage({ slug, subSlug }: { slug: string; subSlug?: string }) {
  const { entry, sub, title } = await resolvePage(slug, subSlug);
  if (slug !== entry.slug || subSlug !== sub?.slug) permanentRedirect(collectionUrl(entry.slug, sub?.slug));

  return <main className="pb-section">
    <div className="mb-heading space-y-4 px-gutter">
      <nav aria-label="Breadcrumb" className="flex flex-wrap items-center gap-2 text-small text-muted">
        <Link href="/collections" className="hover:underline">Collections</Link><span aria-hidden>/</span>
        {sub ? <><Link href={collectionUrl(entry.slug)} className="hover:underline">{entry.title}</Link>
          <span aria-hidden>/</span><span aria-current="page">{sub.name}</span></> : <span aria-current="page">{entry.title}</span>}
      </nav>
      <div className={entry.image && !sub ? 'grid items-center gap-5 md:grid-cols-[1fr_minmax(0,1fr)]' : ''}>
        <div><h1 className="break-words text-h3">{title}</h1>
          {!sub && entry.description && <p className="mt-3 max-w-2xl whitespace-pre-wrap text-body text-muted">{entry.description}</p>}
        </div>
        {entry.image && !sub && <img src={entry.image.url} alt="" className="aspect-[2/1] w-full rounded-sm object-cover" />}
      </div>
      {entry.subCollections.length > 0 && <nav aria-label="Sub-collections" className="flex flex-wrap gap-2">
        <Link href={collectionUrl(entry.slug)} aria-current={!sub ? 'page' : undefined}
          className="rounded-full border border-border px-4 py-2 text-small aria-[current=page]:bg-foreground aria-[current=page]:text-inverse">All products</Link>
        {entry.subCollections.map(item => <Link key={item.slug} href={collectionUrl(entry.slug, item.slug)}
          aria-current={item.slug === sub?.slug ? 'page' : undefined}
          className="rounded-full border border-border px-4 py-2 text-small aria-[current=page]:bg-foreground aria-[current=page]:text-inverse">{item.name}</Link>)}
      </nav>}
    </div>
    <Suspense fallback={<ProductGrid products={[]} loading emptyState={null} />}>
      <CollectionProducts collectionId={entry.id} sub={sub} />
    </Suspense>
  </main>;
}

async function CollectionProducts({ collectionId, sub }: { collectionId: string; sub?: SubCollection }) {
  const products = (await getPublicCollectionProducts(collectionId)).filter(product => !sub ||
    product.subCollections.some(item => item.collectionId === collectionId && item.slug === sub.slug));
  return <ProductGrid products={products} emptyState={<p className="px-gutter py-8 text-muted">
    {sub ? 'This sub-collection has no products yet.' : 'This collection has no products yet.'}
  </p>} />;
}
