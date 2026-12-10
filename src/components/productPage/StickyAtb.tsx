"use client";

import { useState, useEffect } from "react";
import Ppatc from "./Ppatc";
import type { CartItem } from "@/redux/cartSlice";

export default function StickyATB({ product }: { product: CartItem }) {
  const { media, title, selectedOptions, quantity } = product;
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
            {selectedOptions?.map(option => option.value).join(' / ')} {selectedOptions?.length ? '/' : ''} Qty: {quantity}
          </p>
        </div>
      </div>

      {/* Add to Cart button */}
      <Ppatc product={product} />
    </div>
  );
}