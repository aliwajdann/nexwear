'use client';
import { useId } from 'react';
import type { StoreProduct } from '@/lib/productData';
import ProductCard from './ProductCard';
import ProductSlider from './ProductSlider';
import Link from 'next/link';

export default function OnSaleSection({ products, loading, error, title = 'On Sale' }: {
  products: StoreProduct[];
  loading: boolean;
  error: boolean;
  title?: string;
}) {
  const headingId = useId();
  const message = error ? 'Sale products couldn’t be loaded. Please try again later.' :
    !loading && products.length === 0 ? 'There are no products on sale right now.' : '';

  return (
    <section className="on-sale w-full flex flex-col items-center pt-section" aria-labelledby={headingId}>
      <div className="flex items-center flex-col gap-2 md:gap-4 mb-heading">
        <h2 id={headingId} className="text-h3">{title}</h2>
        <Link href="/products" className="text-small text-foreground underline font-semibold">
          Shop Now
        </Link>
      </div>

      <ProductSlider label={title} loading={loading} className="pl-gutter" status={message}>
        {products?.map(product => (
          <ProductCard
            key={product.id}
            product={{
              id: product.id,
              title: product.title,
              price: product.price,
              originalprice: product.originalPrice,
              optionSource: product,
              images: product.media,
              href: `/products/${product.id}`,
              description: product.description,
              tags: product.tags,
            }}
          />
        ))}
      </ProductSlider>
    </section>
  );
}
