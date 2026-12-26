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
      <ImageAndProducts image={entry?.image?.url || 'https://res.cloudinary.com/dzzjh7n6q/image/upload/v1798301314/Sculptural_Gold_Heart_on_Ivory_Calla-1_bodfqi.png'}
        title={title} tagline="" linktext="View all" buttonlink={buttonlink} products={featured} loading={loading} />
      <TextAndProducts title={title} linktext="View all" buttonlink={buttonlink} products={featured} loading={loading} />
      <ImageAndProducts image="https://res.cloudinary.com/dzzjh7n6q/image/upload/v1798301314/Golden_Pearl_Hoops_on_a_Crimson_Petal-2_llstdy.png"
        title={`Explore ${title}`} tagline="" linktext="View all" buttonlink={buttonlink} products={featured} loading={loading} />
    </>}
  </>;
}