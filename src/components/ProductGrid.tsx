import type { ComponentProps, ReactNode } from 'react';
import type { OptionSource } from '@/lib/productOptions';
import ProductCard from './ProductCard';

type CardProduct = ComponentProps<typeof ProductCard>['product'];

export type ProductGridItem = OptionSource &
  Omit<CardProduct, 'optionSource' | 'originalprice' | 'images' | 'href'> & {
    originalPrice?: number;
    media?: CardProduct['images'];
  };

interface ProductGridProps {
  products: ProductGridItem[];
  loading?: boolean;
  emptyState: ReactNode;
}

export default function ProductGrid({ products, loading = false, emptyState }: ProductGridProps) {
  if (!loading && products.length === 0) return emptyState;

  return (
    <div className="product-grid" role="group" aria-label="Products" aria-busy={loading}>
      {loading
        ? Array.from({ length: 24 }, (_, index) => (
          <div key={index} className="product-grid-skeleton" aria-hidden="true">
            <div className="product-slider-skeleton-photo" />
            <div className="product-slider-skeleton-details">
              <div className="product-slider-skeleton-price" />
              <div className="product-grid-skeleton-title">
                <div className="product-slider-skeleton-title" />
                <div className="product-slider-skeleton-title" />
              </div>
              <div className="product-slider-skeleton-price" />
            </div>
          </div>
        ))
        : products.map(product => (
          <ProductCard
            key={product.id}
            product={{
              id: product.id,
              title: product.title,
              price: product.price,
              originalprice: product.originalPrice,
              optionSource: product,
              images: product.media || [],
              href: `/products/${product.id}`,
              description: product.description,
              category: product.category,
              subcategory: product.subcategory,
              tags: product.tags,
            }}
          />
        ))}
    </div>
  );
}
