'use client';
import type { StoreProduct } from '@/lib/productData';
import ProductCard from './ProductCard';
import ProductSlider from '@/components/ProductSlider';
import CustomProductCard from './CustomProductCard';

interface Props {
  products: StoreProduct[];
  loading: boolean;
  title?: string;
  linktext?: string
  buttonlink?: string
  tagline?: string
}

export default function ProdsWithImg({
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
      {/* Heading (desktop only) */}
      <div className="md:block hidden">
        <div
          className={`flex items-start justify-center flex-col mb-heading ${tagline ? 'gap-0' : 'gap-3'
            }`}
        >
          <h2 className="text-h3 capitalize">{title}</h2>
          {tagline && <p className="text-body mb-6">{tagline}</p>}
          <a href={buttonlink} className="text-small text-foreground underline font-medium">
            {linktext}
          </a>
        </div>
      </div>

      <ProductSlider label={title || "Collection products"} loading={loading} className="product-slider--image-only-desktop">
        {products.map(product => (
          <div key={product.id}>
            <div className="product-slider-image-card">
              <CustomProductCard
                product={{
                  id: product.id,
                  name: "",
                  price: 0,
                  optionSource: product,
                  images: product.media,
                  href: `/products/${product.id}`,
                  description: product.description,
                }}
              />
            </div>
            <div className="product-slider-mobile-card">
              <ProductCard
                product={{
                  id: product.id,
                  title: product.title,
                  price: product.price,
                  optionSource: product,
                  images: product.media,
                  href: `/products/${product.id}`,
                  description: product.description,
                }}
              />
            </div>
          </div>
        ))}
      </ProductSlider>
    </section>
  );
}
