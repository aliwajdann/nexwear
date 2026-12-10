'use client';

import type { ProductOption, OptionValue } from '@/lib/productOptions';
import type { CartItem } from '@/redux/cartSlice';
import { Minus, Plus } from 'lucide-react';
import Ppatc from './Ppatc';

interface ProductInfoProps {
  product: CartItem;
  originalprice: number;
  options: ProductOption[];
  onSelect: (option: ProductOption, value: OptionValue) => void;
  reviewsCount: number;
  setQty: (qty: number) => void;
}

export default function ProductInfo({ product, originalprice, options, reviewsCount, onSelect, setQty }: ProductInfoProps) {
  const { title, price, quantity: qty, selectedOptions } = product;
  const scrollToSection = (sectionId: string) => {
    document
      .getElementById(sectionId)
      ?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  };

  const discount =
    originalprice > price
      ? Math.round(((originalprice - price) / originalprice) * 100)
      : 0;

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
          <span className="text-md font-semibold">Rs.{price.toFixed(2)}</span>
          {discount > 0 && (
            <>
              <span className="text-md text-brand">(-{discount}%)</span>
              <span className="text-md text-muted line-through">
                Rs.{originalprice.toFixed(2)}
              </span>
            </>
          )}
        </div>
      </div>

      {options.map(option => (
        <fieldset key={option.id} className="space-y-2">
          <legend className="text-small">{option.name}: {selectedOptions?.find(choice => choice.optionId === option.id)?.value}</legend>
          <div className="flex flex-wrap gap-2">
            {option.values.map(value => (
              <button type="button" key={value.id} onClick={() => onSelect(option, value)}
                aria-pressed={selectedOptions?.some(choice => choice.optionId === option.id && choice.valueId === value.id)}
                className="overflow-hidden rounded-sm border border-border text-small aria-pressed:border-foreground aria-pressed:font-medium">
                {value.image && <img src={value.image} alt="" className="h-16 w-full object-cover" />}
                <span className="block px-3 py-1">{value.label}</span>
              </button>
            ))}
          </div>
        </fieldset>
      ))}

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
          <Ppatc product={product} />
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