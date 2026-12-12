'use client';
import { useEffect, useId, useRef, useState } from 'react';
import { collection, getDocsFromServer } from 'firebase/firestore';
import { db } from '@/lib/firebase';
import { isLaunchProduct } from '@/lib/catalog';
import ProductCard from './ProductCard';
import { ChevronLeft, ChevronRight } from 'lucide-react';
import Link from 'next/link';

interface Product {
  id: string;
  title: string;
  price: number;
  originalPrice: number;
  media: { url: string; type: string }[];
  variants: {
    colors: string[];
    sizes: string[];
  };
  category: { name: string; slug: string };
  subcategory: { name: string; slug: string };
  description: string;
  tags?: string[];
}

interface OnSaleSectionProps {
  category: string;
  subcategory: string;
  title?: string;
}

export default function OnSaleSection({
  category,
  subcategory,
  title = 'On Sale',
}: OnSaleSectionProps) {
  const [result, setResult] = useState<Product[] | 'error' | null>(null);
  const [canScroll, setCanScroll] = useState({ left: false, right: false });
  const scrollContainerRef = useRef<HTMLDivElement>(null);
  const headingId = useId();
  const rowId = useId();
  const loading = result === null;
  const products = Array.isArray(result) ? result : null;
  const message = result === 'error'
    ? 'Sale products couldn’t be loaded. Please try again later.'
    : products?.length === 0 ? 'There are no products on sale right now.' : '';

  useEffect(() => {
    let active = true;
    const fetchProducts = async () => {
      try {
        const snapshot = await getDocsFromServer(collection(db, 'products'));
        const products = snapshot.docs
          .filter(doc => isLaunchProduct(doc.data()))
          .map(doc => ({ id: doc.id, ...doc.data() })) as Product[];
        if (active) setResult(products.filter(product => product.tags?.includes('onsale')));
      } catch (error) {
        if (active) {
          console.error('Failed to load sale products:', error);
          setResult('error');
        }
      }
    };
    fetchProducts();
    return () => { active = false; };
  }, [category, subcategory]);

  useEffect(() => {
    const row = scrollContainerRef.current;
    if (!row || !products?.length) return;

    const updateArrows = () => {
      const { scrollLeft, scrollWidth, clientWidth } = row;
      setCanScroll({
        left: scrollLeft > 1,
        right: scrollWidth - clientWidth - scrollLeft > 1,
      });
    };
    const observer = new ResizeObserver(updateArrows);
    observer.observe(row);
    row.addEventListener('scroll', updateArrows, { passive: true });
    return () => {
      observer.disconnect();
      row.removeEventListener('scroll', updateArrows);
    };
  }, [products]);

  const scrollByCard = (direction: number) => {
    const row = scrollContainerRef.current;
    const first = row?.children[0];
    const second = row?.children[1];
    if (!row || !first || !second) return;

    const distance = second.getBoundingClientRect().left - first.getBoundingClientRect().left;
    row.scrollBy({ left: direction * distance, behavior: 'smooth' });
  };

  return (
    <section className="on-sale w-full flex flex-col items-center pt-section" aria-labelledby={headingId}>
      <div className="flex items-center flex-col gap-2 md:gap-4 mb-heading">
        <h2 id={headingId} className="text-h3 capitalize">{title}</h2>
        <Link href="/products" className="text-small text-foreground underline">
          Shop Now
        </Link>
      </div>

      <div className="on-sale-carousel">
        {Boolean(products?.length && (canScroll.left || canScroll.right)) && (
          <div className="on-sale-arrows hidden md:block">
            <button
              type="button"
              aria-label="Previous sale product"
              aria-controls={rowId}
              onClick={() => scrollByCard(-1)}
              disabled={!canScroll.left}
              className="on-sale-arrow left-2"
            >
              <ChevronLeft className="w-5 h-5 text-muted" />
            </button>

            <button
              type="button"
              aria-label="Next sale product"
              aria-controls={rowId}
              onClick={() => scrollByCard(1)}
              disabled={!canScroll.right}
              className="on-sale-arrow right-2"
            >
              <ChevronRight className="w-5 h-5 text-muted" />
            </button>
          </div>
        )}

        <div
          id={rowId}
          ref={scrollContainerRef}
          aria-busy={loading}
          className="on-sale-row custom-scrollbar"
        >
          {loading && Array.from({ length: 7 }, (_, index) => (
            <div className="on-sale-card on-sale-skeleton" aria-hidden="true" key={index}>
              <div className="on-sale-skeleton-photo" />
              <div className="on-sale-skeleton-details">
                <div className="on-sale-skeleton-title" />
                <div className="on-sale-skeleton-price" />
              </div>
            </div>
          ))}
          {products?.map((product) => (
            <div key={product.id} className="on-sale-card">
              <ProductCard
                product={{
                  id: product.id,
                  title: product.title,
                  price: product.price,
                  originalprice: product.originalPrice,
                  optionSource: product,
                  images: product.media,
                  href: `/products/${product.id}`,
                  description: product.description,
                  category: product.category,
                  subcategory: product.subcategory,
                  tags: product.tags,
                }}
              />
            </div>
          ))}
          <p className="on-sale-status" role="status">{message}</p>
        </div>
      </div>
    </section>
  );
}
