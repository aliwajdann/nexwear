'use client';

import { Children, useEffect, useId, useRef, useState, type ReactNode } from 'react';
import { ChevronLeft, ChevronRight } from 'lucide-react';

interface ProductSliderProps {
  label: string;
  loading: boolean;
  children: ReactNode;
  className?: string;
  status?: string;
}

export default function ProductSlider({
  label,
  loading,
  children,
  className,
  status,
}: ProductSliderProps) {
  const rowId = useId();
  const rowRef = useRef<HTMLDivElement>(null);
  const cardCount = Children.count(children);
  const [canScroll, setCanScroll] = useState({ left: false, right: false });
  const hasOverflow = !loading && cardCount > 1 && (canScroll.left || canScroll.right);

  useEffect(() => {
    const row = rowRef.current;
    const firstCard = row?.firstElementChild;
    if (!row || !firstCard || loading || cardCount < 2) return;

    const updateArrows = () => {
      const { scrollLeft, scrollWidth, clientWidth } = row;
      const left = scrollLeft > 1;
      const right = scrollWidth - clientWidth - scrollLeft > 1;
      setCanScroll(previous =>
        previous.left === left && previous.right === right ? previous : { left, right }
      );
    };

    const observer = new ResizeObserver(updateArrows);
    observer.observe(row);
    observer.observe(firstCard);
    row.addEventListener('scroll', updateArrows, { passive: true });
    return () => {
      observer.disconnect();
      row.removeEventListener('scroll', updateArrows);
    };
  }, [loading, cardCount]);

  const scrollByCard = (direction: -1 | 1) => {
    const row = rowRef.current;
    const firstCard = row?.children[0];
    const secondCard = row?.children[1];
    if (!row || !firstCard || !secondCard) return;

    const step = secondCard.getBoundingClientRect().left - firstCard.getBoundingClientRect().left;
    row.scrollBy({ left: direction * step });
  };

  return (
    <div className={className ? `product-slider ${className}` : 'product-slider'}>
      {hasOverflow && (
        <div className="product-slider-arrows">
          <button
            type="button"
            aria-label="Previous product"
            aria-controls={rowId}
            disabled={!canScroll.left}
            onClick={() => scrollByCard(-1)}
            className="product-slider-arrow left-2"
          >
            <ChevronLeft className="size-5 text-muted" />
          </button>
          <button
            type="button"
            aria-label="Next product"
            aria-controls={rowId}
            disabled={!canScroll.right}
            onClick={() => scrollByCard(1)}
            className="product-slider-arrow right-2"
          >
            <ChevronRight className="size-5 text-muted" />
          </button>
        </div>
      )}
      <div
        id={rowId}
        ref={rowRef}
        role="group"
        aria-label={label}
        aria-busy={loading}
        tabIndex={hasOverflow ? 0 : undefined}
        className="product-slider-row custom-scrollbar"
      >
        {loading
          ? Array.from({ length: 12 }, (_, index) => (
            <div className="product-slider-card" aria-hidden="true" key={index}>
              <div className="product-slider-skeleton-photo" />
              <div className="product-slider-skeleton-details">
                <div className="product-slider-skeleton-title" />
                <div className="product-slider-skeleton-price" />
              </div>
            </div>
          ))
          : Children.map(children, card => <div className="product-slider-card">{card}</div>)}
        {status && <p className="product-slider-status" role="status">{status}</p>}
      </div>
    </div>
  );
}
