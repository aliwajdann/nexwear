'use client';

import { useEffect, useState } from 'react';
import { Minus, Plus } from 'lucide-react';
import Ppatc from './Ppatc';

interface MediaType {
  type: 'image' | 'video' | 'string';
  url: string;
}

interface ColorVariant {
  colorCode: string;
  colorName: string;
  image?: string;
  images?: MediaType[];
}

interface VariantsType {
  colors: ColorVariant[];
  sizes: string[];
}

interface ProductInfoProps {
  id: string;
  title: string;
  price: number;
  originalprice: number;
  description: string;
  media: MediaType[];
  variants: VariantsType;
  reviewsCount: number;
  selectedSize: string | null;
  setSelectedSize: (size: string) => void;
  selectedColor: string | null;
  setSelectedColor: (color: string) => void;
  qty: number;
  setQty: (qty: number) => void;
}

export default function ProductInfo({
  id,
  title,
  price,
  originalprice,
  description,
  media,
  variants,
  reviewsCount,
  selectedSize,
  setSelectedSize,
  selectedColor,
  setSelectedColor,
  qty,
  setQty,
}: ProductInfoProps) {
  const [showSizeGrid, setShowSizeGrid] = useState(false);

  const scrollToSection = (sectionId: string) => {
    document
      .getElementById(sectionId)
      ?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  };

  // default selections
  useEffect(() => {
    if (!selectedColor && variants?.colors?.length > 0) {
      setSelectedColor(variants.colors[0].colorName);
    }
    if (!selectedSize && variants?.sizes?.length > 0) {
      setSelectedSize(variants.sizes[0]);
    }
  }, [variants, selectedColor, selectedSize, setSelectedColor, setSelectedSize]);

  const discount =
    originalprice > price
      ? Math.round(((originalprice - price) / originalprice) * 100)
      : 0;

  const selectedColorData = variants?.colors?.find(
    (c) => c.colorName === selectedColor
  );

  const productImage = selectedColorData?.image || media[0]?.url;

  return (
    <div className="max-w-xl space-y-4 px-gutter mt-heading">
      {/* Badge */}
      <div className="inline-block bg-brand text-inverse text-caption font-medium px-3 py-1 rounded-sm">
        Buy 5 get 70% off
      </div>

      {/* Title and Prices */}
      <div className="flex flex-col gap-2">
        <h1 className="text-h3">{title}</h1>

        <div className="flex items-center gap-2">
          <span className="text-small font-semibold">Rs.{price.toFixed(2)}</span>
          {discount > 0 && (
            <>
              <span className="text-small text-brand">(-{discount}%)</span>
              <span className="text-small text-muted line-through">
                Rs.{originalprice.toFixed(2)}
              </span>
            </>
          )}
        </div>
      </div>

      {/* Colors */}
      {variants?.colors?.length > 0 && (
        <div className="space-y-2">
          <p className="text-small">
            Colour:{' '}
            <span className="font-medium">{selectedColor || ''}</span>
          </p>
          <div className="flex space-x-2">
            {variants.colors.map((c, i) => (
              <button
                key={i}
                onClick={() => setSelectedColor(c.colorName)}
                className={`w-16 h-20 overflow-hidden transition
                  ${selectedColor === c.colorName ? 'border-foreground border-2' : ''}
                  ${c.image ? 'rounded-sm' : 'rounded-full'}
                `}
                title={c.colorName}
              >
                {c.image ? (
                  <img
                    src={c.image}
                    alt={c.colorName}
                    className="w-full h-full object-cover"
                  />
                ) : (
                  <p className="text-caption">{c.colorName}</p>
                )}
              </button>
            ))}
          </div>
        </div>
      )}

      {/* Size Selector */}
      {variants?.sizes?.length > 0 && (
        <div className="relative">
          <button
            onClick={() => setShowSizeGrid(!showSizeGrid)}
            aria-expanded={showSizeGrid}
            className="w-full flex justify-between items-center border border-border px-4 py-3 rounded text-small"
          >
            {selectedSize ? 'Size: ' + selectedSize : 'Select size'}
            <span className="ml-2">▾</span>
          </button>

          {showSizeGrid && (
            <div className="absolute left-0 right-0 mt-2 bg-surface border border-border rounded-lg shadow-lg p-4 z-20">
              <div className="grid grid-cols-4 gap-2">
                {variants.sizes.map((s) => (
                  <button
                    key={s}
                    onClick={() => {
                      setSelectedSize(s);
                      setShowSizeGrid(false);
                    }}
                    className={`py-2 text-small rounded border transition
                      ${selectedSize === s
                        ? 'border-foreground font-medium'
                        : 'border-border hover:border-foreground'
                      }`}
                  >
                    {s}
                  </button>
                ))}
              </div>
            </div>
          )}
        </div>
      )}

      {/* Quantity + Add to Bag */}
      <div className="flex items-center space-x-3">
        <div className="flex items-center border border-border rounded h-full px-3 py-2">
          <button
            aria-label="Decrease quantity"
            onClick={() => setQty(Math.max(1, qty - 1))}
          >
            <Minus size={16} />
          </button>
          <span className="px-4">{qty}</span>
          <button aria-label="Increase quantity" onClick={() => setQty(qty + 1)}>
            <Plus size={16} />
          </button>
        </div>

        <div id="main-add-to-bag">
          <Ppatc
            product={{
              id,
              title,
              price,
              description,
              quantity: qty,
              selectedColor: selectedColor || undefined,
              selectedSize: selectedSize || undefined,
              media: [{ url: productImage, type: 'image' }],
            }}
          />
        </div>
      </div>

      {reviewsCount > 0 && (
        <button
          onClick={() => scrollToSection('reviewsSlider')}
          className="text-caption text-foreground underline block"
        >
          {reviewsCount} {reviewsCount === 1 ? 'review' : 'reviews'} on this product
        </button>
      )}

      <div className="border-t border-border mt-4 pt-4 flex space-x-6 text-small">
        <button onClick={() => scrollToSection('custom-product-details')} className="underline">
          Product description
        </button>
        <button onClick={() => scrollToSection('custom-product-details')} className="underline">
          Shipping and returns
        </button>
      </div>
    </div>
  );
}