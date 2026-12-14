'use client';
import type { StoreProduct } from '@/lib/productData';
import ProductCard from './ProductCard';
import ProductSlider from '@/components/ProductSlider';

interface Props {
  products: StoreProduct[];
  loading: boolean;
  title?: string;
  linktext?: string
  buttonlink?: string
  tagline?: string
}

export default function ProductsWithoutPrices({
  products,
  loading,
  title,
  linktext,
  buttonlink,
  tagline,
}: Props) {
  if (!loading && products.length === 0) return null;

  return (
    <section className="w-full pt-heading md:pt-0 flex flex-col items-start pl-gutter">
      {/* Desktop heading */}
      {(title || tagline || linktext) && (
        <div className="hidden md:flex flex-col items-start gap-4 mb-heading">
          {title && <h2 className="capitalize">{title}</h2>}
          {tagline && <p className="text-body">{tagline}</p>}
          {linktext && (
            <a href={buttonlink} className="text-small text-foreground underline font-medium">
              {linktext}
            </a>
          )}
        </div>
      )}

      <ProductSlider label={title || "Collection products"} loading={loading} className="product-slider--with-tags">
        {products.map(product => (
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
