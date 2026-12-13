"use client";

import { useState, useEffect } from "react";
import Ppatc from "./Ppatc";
import type { CartItem } from "@/redux/cartSlice";

export default function StickyATB({ product }: { product: CartItem }) {
  const { media, title, selectedOptions, quantity } = product;
  const [showSticky, setShowSticky] = useState(false);

  useEffect(() => {
    const mainButton = document.getElementById("main-add-to-bag");
    const footer = document.getElementById("site-footer");
    if (!mainButton || !footer) return;

    let mainVisible = true;
    let footerVisible = true;

    const observer = new IntersectionObserver(entries => {
      for (const { target, isIntersecting } of entries) {
        if (target === mainButton) mainVisible = isIntersecting;
        if (target === footer) footerVisible = isIntersecting;
      }
      setShowSticky(!mainVisible && !footerVisible);
    });

    observer.observe(mainButton);
    observer.observe(footer);
    return () => observer.disconnect();
  }, []);

  return (
    <div
      data-sticky-add-to-bag
      inert={!showSticky}
      aria-hidden={!showSticky}
      className={`
        fixed bottom-0 left-0 right-0 z-40 bg-surface shadow-xs border-t border-border px-gutter py-3
        flex items-center justify-between transition-[translate,opacity] duration-300 ease-out motion-reduce:transition-none
        ${showSticky ? "translate-y-0 opacity-100" : "pointer-events-none translate-y-full opacity-0"}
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
