"use client";

import { useSelector, useDispatch } from "react-redux";
import { RootState } from "@/lib/store";
import { removeFromCart, updateQuantity } from "@/redux/cartSlice";
import { X } from "lucide-react";
import { useMemo, useState, useEffect } from "react";
import { toggle } from "@/redux/drawerSlice";
import Link from "next/link";

export default function CartDrawer() {
  const isOn = useSelector((state: RootState) => state.toggle.value);
  const items = useSelector((state: RootState) => state.cart.items);
  const dispatch = useDispatch();
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
  }, []);

  // --- Lock page scroll while the drawer is open ---
  // position: fixed on body is the only approach that reliably stops
  // background scrolling on iOS Safari (overflow: hidden alone is not enough).
  useEffect(() => {
    if (!isOn) return;

    const body = document.body;
    const scrollY = window.scrollY;
    const scrollbarWidth =
      window.innerWidth - document.documentElement.clientWidth;

    body.style.position = "fixed";
    body.style.top = `-${scrollY}px`;
    body.style.left = "0";
    body.style.right = "0";
    body.style.overflow = "hidden";
    // keep layout from shifting on desktop when the scrollbar disappears
    if (scrollbarWidth > 0) body.style.paddingRight = `${scrollbarWidth}px`;

    return () => {
      body.style.position = "";
      body.style.top = "";
      body.style.left = "";
      body.style.right = "";
      body.style.overflow = "";
      body.style.paddingRight = "";
      window.scrollTo({ top: scrollY, behavior: "instant" as ScrollBehavior });
    };
  }, [isOn]);

  // --- Money logic (PKR) ---
  const freeShippingThreshold = 3000;
  const subtotal = useMemo(
    () =>
      items.reduce(
        (sum, item) => sum + (item.price || 0) * (item.quantity || 1),
        0
      ),
    [items]
  );
  const deliveryFee =
    subtotal > 0 && subtotal < freeShippingThreshold ? 200 : 0;
  const total = subtotal + deliveryFee;
  const remainingForFree = Math.max(0, freeShippingThreshold - subtotal);
  const progressPct = Math.min(100, (subtotal / freeShippingThreshold) * 100);

  // Helper to render color swatch / image / name
  const renderColor = (selectedColor: any) => {
    if (!selectedColor) return null;

    // object: { colorCode, colorName, image }
    if (typeof selectedColor === "object" && selectedColor !== null) {
      const { colorCode, colorName, image } = selectedColor as any;
      if (image) {
        return (
          <div className="flex items-center gap-2">
            <img
              src={image}
              alt={colorName || "color"}
              className="w-5 h-5 rounded object-cover border border-border"
            />
            {colorName && <span className="text-caption text-muted">{colorName}</span>}
          </div>
        );
      }
      if (colorCode) {
        return (
          <div className="flex items-center gap-2">
            <div className="w-5 h-5 rounded border border-border" style={{ background: colorCode }} />
            {colorName && <span className="text-caption text-muted">{colorName}</span>}
          </div>
        );
      }
      if (colorName) {
        return <span className="text-caption text-muted">{colorName}</span>;
      }
    }

    // string: could be "#fff" or "Blue"
    if (typeof selectedColor === "string") {
      const s = selectedColor.trim();
      if (/^#([0-9A-F]{3}){1,2}$/i.test(s)) {
        return (
          <div className="flex items-center gap-2">
            <div className="w-5 h-5 rounded border border-border" style={{ background: s }} />
            <span className="text-caption text-muted">{s}</span>
          </div>
        );
      }
      // fallback: plain name
      return <span className="text-caption text-muted">{s}</span>;
    }

    return null;
  };

  return (
    <>
      {/* Overlay */}
      <div
        className={`fixed inset-0 h-dvh bg-foreground/40 z-50 transition-opacity duration-300
        ${isOn ? "opacity-100 pointer-events-auto" : "opacity-0 pointer-events-none"}`}
        onClick={() => dispatch(toggle())}
      />

      {/* Drawer: ~88% wide on mobile, capped at max-w-md from sm up.
          h-dvh follows the visible viewport, so no gap when the mobile
          browser bar shows/hides. */}
      <aside
        className={`fixed top-0 right-0 h-dvh w-[88%] sm:w-full max-w-md bg-surface shadow-xl z-50 flex flex-col
        transform transition-transform duration-500
        ${isOn ? "translate-x-0" : "translate-x-full"}`}
        role="dialog"
        aria-label="Cart drawer"
      >
        {/* Header */}
        <div className="px-5 py-4 border-b border-border flex justify-between items-center">
          <h2 className="text-h6">
            Your bag{" "}
            <span className="text-caption font-normal text-muted">
              ({mounted ? items.length : 0})
            </span>
          </h2>
          <button
            aria-label="Close cart"
            onClick={() => dispatch(toggle())}
            className="p-1 rounded hover:bg-background"
          >
            <X className="w-5 h-5 text-foreground" />
          </button>
        </div>

        <div className="flex gap-3 p-5 border-b border-border items-center">
          <p className="p-2 bg-brand text-inverse text-caption">
            Add Rs.3000 to get Free Shipping
          </p>
        </div>

        {/* Items (overscroll-contain stops scroll chaining into the page) */}
        <div className="flex-1 min-h-0 overflow-y-auto overscroll-contain px-5 py-4">
          {!mounted ? (
            // don't render dynamic cart until client mount to avoid hydration mismatch
            <div className="space-y-4">
              <div className="h-6 bg-surface-secondary rounded w-24 animate-pulse" />
              <div className="h-6 bg-surface-secondary rounded w-32 animate-pulse" />
            </div>
          ) : items.length === 0 ? (
            <p className="text-center text-muted mt-16 text-small">
              🛒 Your cart is empty
            </p>
          ) : (
            <div className="space-y-5">
              {items.map((item: any, idx: number) => {
                const imageUrl =
                  item.media?.find((m: any) => m.type === "image")?.url ||
                  // support both media as array of objects or strings
                  (Array.isArray(item.media) && typeof item.media[0] === "string"
                    ? item.media[0]
                    : "/placeholder.png");

                const colorKey =
                  typeof item.selectedColor === "object"
                    ? item.selectedColor?.colorCode || item.selectedColor?.colorName || JSON.stringify(item.selectedColor)
                    : item.selectedColor || "nocolor";

                const key = `${item.id}-${item.selectedSize || "nosize"}-${colorKey}-${idx}`;

                return (
                  <div
                    key={key}
                    className="flex gap-3 pb-5 border-b border-border"
                  >
                    <img
                      src={imageUrl}
                      alt={item.title}
                      className="w-16 h-16 md:w-20 md:h-20 object-cover rounded border border-border"
                    />

                    <div className="flex-1 min-w-0">
                      <div className="flex items-start justify-between gap-2">
                        <h3 className="text-small truncate">
                          {item.title}
                        </h3>
                        <button
                          onClick={() => dispatch(removeFromCart(item.id))}
                          className="shrink-0 w-7 h-7 grid place-items-center rounded-full border border-border hover:bg-background"
                          aria-label="Remove item"
                        >
                          <X className="w-3.5 h-3.5 text-muted" />
                        </button>
                      </div>

                      {/* Color & Size under title */}
                      <div className="flex items-center gap-3 mt-1">
                        {renderColor(item.selectedColor)}
                        {item.selectedSize && (
                          <span className="text-caption bg-surface-secondary px-2 py-0.5 rounded-full border border-border">
                            {item.selectedSize}
                          </span>
                        )}
                      </div>

                      {/* Price + quantity controls */}
                      <div className="flex items-center justify-between mt-2">
                        <p className="text-small text-foreground font-medium">
                          Rs.{(item.price || 0).toFixed(0)}
                        </p>

                        <div className="inline-flex items-center border border-border rounded">
                          <button
                            onClick={() =>
                              dispatch(
                                updateQuantity({
                                  id: item.id,
                                  selectedColor: item.selectedColor,
                                  selectedSize: item.selectedSize,
                                  quantity: Math.max(1, (item.quantity || 1) - 1),
                                })
                              )
                            }
                            aria-label="Decrease quantity"
                            className="px-2 py-1 text-muted hover:bg-background text-small"
                          >
                            −
                          </button>
                          <span className="px-3 py-1 text-small text-foreground">
                            {item.quantity}
                          </span>
                          <button
                            onClick={() =>
                              dispatch(
                                updateQuantity({
                                  id: item.id,
                                  selectedColor: item.selectedColor,
                                  selectedSize: item.selectedSize,
                                  quantity: (item.quantity || 1) + 1,
                                })
                              )
                            }
                            aria-label="Increase quantity"
                            className="px-2 py-1 text-muted hover:bg-background text-small"
                          >
                            +
                          </button>
                        </div>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>

        {/* Footer (bottom padding respects the iPhone home indicator) */}
        <div className="px-5 pt-2 pb-[max(1rem,env(safe-area-inset-bottom))] border-t border-border">
          <p className="text-caption text-muted mb-2">
            {!mounted ? (
              // skeleton placeholder on server render
              "Loading shipping info..."
            ) : remainingForFree > 0 ? (
              `Add Rs.${remainingForFree.toFixed(0)} to get Free Standard Shipping`
            ) : (
              "You’ve unlocked Free Shipping 🎉"
            )}
          </p>

          <div className="h-1 w-full bg-surface-secondary rounded overflow-hidden mb-3">
            <div
              className="h-1 bg-brand"
              style={{ width: `${progressPct}%` }}
            />
          </div>

          {/* subtotal / delivery / total */}
          <div className="flex items-center justify-between text-small mb-3">
            <span className="text-muted">Subtotal</span>
            <span className="font-medium">Rs.{subtotal.toFixed(0)}</span>
          </div>
          {deliveryFee > 0 && (
            <div className="flex items-center justify-between text-small mb-4">
              <span className="text-muted">Delivery</span>
              <span className="font-medium">Rs.{deliveryFee.toFixed(0)}</span>
            </div>
          )}

          <Link
            href="/checkout"
            onClick={() => dispatch(toggle())}
            className="block w-full bg-brand text-inverse text-center py-3 rounded text-small font-medium hover:bg-brand-hover transition-colors"
          >
            Rs.{total.toFixed(0)} – Checkout
          </Link>
          <button
            type="button"
            onClick={() => dispatch(toggle())}
            className="block w-full text-center text-small text-foreground mt-3 py-2 border border-border rounded hover:bg-background"
          >
            Continue shopping
          </button>
        </div>
      </aside>
    </>
  );
}