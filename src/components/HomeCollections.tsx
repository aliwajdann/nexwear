'use client';

import { collectionUrl } from '@/lib/collections';
import useProducts from '@/hooks/useProducts';
import OnSaleSection from './OnSaleSection';
import ImageAndProducts from './ImageAndProducts';
import TextAndProducts from './TextAndProducts';

export default function HomeCollections() {
  const { products, loading, error, collections, featuredCollectionId } = useProducts();
  const entry = collections.find(item => item.id === featuredCollectionId);
  const featured = entry ? products.filter(product => product.collectionIds.includes(entry.id)) : [];
  const buttonlink = entry ? collectionUrl(entry.slug) : '/collections';
  const title = entry?.title ?? 'Collections';

  return <>
    <OnSaleSection products={products.filter(product => product.tags.includes('onsale'))} loading={loading} error={error} title="Jewelry on sale" />
    {(loading || featured.length > 0) && <>
      <ImageAndProducts image={entry?.image?.url || 'https://raw.githubusercontent.com/aliwajdann/Velano-Assets/main/banners/Elegant%20Burgundy%20Jewellery%20Portrait-1.png'}
        title={title} tagline="" linktext="View all" buttonlink={buttonlink} products={featured} loading={loading} />
      <TextAndProducts title={title} linktext="View all" buttonlink={buttonlink} products={featured} loading={loading} />
      <ImageAndProducts image="https://raw.githubusercontent.com/aliwajdann/Velano-Assets/main/banners/Elegant%20Pearl%20Jewellery%20Portrait.png"
        title={`Explore ${title}`} tagline="" linktext="View all" buttonlink={buttonlink} products={featured} loading={loading} />
    </>}
  </>;
}
