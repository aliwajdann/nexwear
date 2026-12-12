'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { readOptions, type OptionSource } from '@/lib/productOptions';
import AtcBtn from './AtcBtn';

interface Product {
  optionSource: OptionSource;
  id: string;
  title: string;
  price: number;
  originalprice?: number;
  images: { url: string; type: string }[];
  href: string;
  description: string;
  category?: { name: string; slug: string };
  subcategory?: { name: string; slug: string };
  tags?: string[];
}

interface ProductCardProps {
  product: Product;
  edgeToEdge?: boolean; // images touch screen edges on mobile, text keeps side space
}

const PLACEHOLDER =
  '/icon.png';

const TAG_STYLES: Record<string, { label: string; className: string }> = {
  onsale: { label: 'On Sale', className: 'text-brand' },
  bestseller: { label: 'Best Seller', className: 'text-champagne' },
  new: { label: 'New', className: 'text-foreground' },
};

const getTag = (tags?: string[]) => {
  if (!tags || tags.length === 0) return null;
  const key = tags[0];
  return (
    TAG_STYLES[key] ?? {
      label: key.charAt(0).toUpperCase() + key.slice(1),
      className: 'text-brand',
    }
  );
};

const ProductCard = ({ product, edgeToEdge = false }: ProductCardProps) => {
  const router = useRouter();
  const [activeIndex, setActiveIndex] = useState(0);

  const images = product.images?.length
    ? product.images
    : [{ url: PLACEHOLDER, type: 'image' }];

  const tag = getTag(product.tags);

  const discount =
    product.originalprice && product.originalprice > product.price
      ? Math.round(
        ((product.originalprice - product.price) / product.originalprice) * 100
      )
      : 0;

  // side space for text/thumbnails only (mobile), when images go edge to edge
  const inset = edgeToEdge ? 'px-2 md:px-2' : '';

  return (
    <div onClick={() => router.push(product.href)} className="cursor-pointer group">
      {/* ========== MEDIA ========== */}
      <div>
        <div data-product-card="media" className="relative overflow-hidden bg-surface-secondary rounded-sm">
          <AtcBtn
            chooseOptions={readOptions(product.optionSource).length ? () => router.push(product.href) : undefined}
            product={{
              id: product.id,
              name: product.title,
              price: product.price,
              media: product.images,
              description: product.description,
              quantity: 1,
            }}
          />

          {/* Discount badge on the image */}
          {discount > 0 && (
            <span className="pointer-events-none absolute top-2 right-2 z-10 rounded-sm bg-brand px-2 py-1 text-eyebrow font-medium text-white">
              {discount}% off
            </span>
          )}

          <img
            src={images[activeIndex]?.url}
            alt={product.title}
            className="w-full aspect-square md:aspect-[4/5] object-cover transition-opacity duration-300"
          />
        </div>

        {images.length > 1 && (
          <div
            data-product-card="thumbnails"
            onClick={(e) => e.stopPropagation()}
            className={`mt-1.5 flex gap-1 overflow-x-auto [scrollbar-width:none] [&::-webkit-scrollbar]:hidden ${inset}`}
          >
            {images.map((img, i) => (
              <button
                key={i}
                type="button"
                onMouseEnter={() => setActiveIndex(i)}
                onClick={(e) => {
                  e.stopPropagation();
                  setActiveIndex(i);
                }}
                className={`hidden shrink-0 w-10 h-12 overflow-hidden bg-surface-secondary border-b-2 transition ${activeIndex === i ? 'border-foreground' : 'border-transparent'
                  }`}
              >
                <img
                  src={img.url}
                  alt={`${product.title} thumbnail ${i + 1}`}
                  className="w-full h-full object-cover"
                />
              </button>
            ))}
          </div>
        )}
      </div>

      {/* ========== INFO ========== */}
      <div data-product-card="details" className={`mt-2 space-y-0.5 ${inset}`}>
        {tag && (
          <p data-product-card="tag" className={`text-caption font-medium ${tag.className}`}>{tag.label}</p>
        )}

        {/* {product.subcategory?.name && (
          <p className="text-small font-medium text-muted">
            {product.subcategory.name}
          </p>
        )} */}

        <p data-product-card="title" className="text-small md:text-body text-foreground line-clamp-2">{product.title}</p>

        <div data-product-card="prices" className="flex items-center gap-2 pt-1 text-small">
          <span className="font-medium text-foreground">
            Rs.{product.price.toFixed(0)}
          </span>

          {discount > 0 && (
            <span className="text-muted line-through">
              Rs.{product.originalprice!.toFixed(0)}
            </span>
          )}
        </div>
      </div>
    </div>
  );
};

export default ProductCard;
