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
      <ImageAndProducts image={entry?.image?.url || 'https://res.cloudinary.com/dzzjh7n6q/image/upload/v1798027139/Natural_pearl_jewelry_in_soft_studio_light_rnfqfh.png'}
        title={title} tagline="" linktext="View all" buttonlink={buttonlink} products={featured} loading={loading} />
      <TextAndProducts title={title} linktext="View all" buttonlink={buttonlink} products={featured} loading={loading} />
      <ImageAndProducts image="https://res.cloudinary.com/dzzjh7n6q/image/upload/v1798028046/Burgundy_Elegance_with_Refined_Gold_Jewelry_kc9ahb.png"
        title={`Explore ${title}`} tagline="" linktext="View all" buttonlink={buttonlink} products={featured} loading={loading} />
    </>}
  </>;
}