'use client';

import useProducts from '@/hooks/useProducts';
import ProductCard from '@/components/ProductCard';
import ProductSlider from '@/components/ProductSlider';

export default function RelatedProducts({ currentProductId }: { currentProductId: string }) {
  const { products, loading } = useProducts();
  const current = products.find(product => product.id === currentProductId);
  const related = products.filter(product => product.id !== currentProductId &&
    current?.collectionIds.some(id => product.collectionIds.includes(id)));
  if (!loading && related.length === 0) return null;
  return <section className="w-full pt-section">
    <h2 className="mb-heading text-center text-h3">You may also like</h2>
    <ProductSlider label="You may also like" loading={loading} className="pl-gutter product-slider--with-tags">
      {related.map(product => <ProductCard key={product.id} product={{
        id: product.id, title: product.title, price: product.price, originalprice: product.originalPrice,
        optionSource: product, images: product.media, href: `/products/${product.id}`, description: product.description, tags: product.tags,
      }} />)}
    </ProductSlider>
  </section>;
}
