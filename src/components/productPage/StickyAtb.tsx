"use client";

import { useState, useEffect } from "react";
import StickyAtcBtn from "./StickyAtcBtn";

interface MediaType {
  type: string;
  url: string;
}

interface StickyATBProps {
  id: string;
  title: string;
  price: number;
  description: string;
  media: MediaType[];
  qty: number;
  selectedColor?: string | null;
  selectedSize?: string | null;
}

export default function StickyATB({
  id,
  title,
  price,
  description,
  media,
  qty,
  selectedColor,
  selectedSize,
}: StickyATBProps) {
  const [showSticky, setShowSticky] = useState(false);

  useEffect(() => {
    const targets = [
      document.getElementById("main-add-to-bag"),
      document.getElementById("footer"),
    ].filter(Boolean) as HTMLElement[];

    if (!targets.length) return;

    const observer = new IntersectionObserver(
      (entries) => {
        // check if ANY of the observed elements is visible
        const anyVisible = entries.some((entry) => entry.isIntersecting);
        setShowSticky(!anyVisible);
      },
      { threshold: 0.1 }
    );

    targets.forEach((t) => observer.observe(t));

    return () => {
      targets.forEach((t) => observer.unobserve(t));
    };
  }, []);

  return (
    <div
      className={`
        fixed bottom-0 left-0 right-0 z-40 bg-surface shadow-xs border-t border-border px-gutter py-3
        flex items-center justify-between transform transition-transform duration-300
        ${showSticky ? "translate-y-0" : "translate-y-full"}
      `}
    >
      {/* Product summary */}
      <div className="flex items-center gap-3 overflow-hidden">
        {media?.[0] && (
          <img
            src={media[0].url}
            alt={title}
            className="hidden md:block w-12 h-12 object-cover rounded-md"
          />
        )}
        <div className="truncate">
          <p className="text-small md:block hidden font-medium truncate">{title}</p>
          <p className="text-caption text-muted">
            {selectedColor && <span>{selectedColor} • </span>}
            {selectedSize && <span>{selectedSize} • </span>} Qty: {qty}
          </p>
        </div>
      </div>

      {/* Add to Cart button */}
      <StickyAtcBtn
        product={{
          id,
          title,
          price,
          description,
          quantity: qty,
          selectedColor: selectedColor ?? undefined,
          selectedSize: selectedSize ?? undefined,
          media,
        }}
      />
    </div>
  );
}