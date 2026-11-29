"use client";

import { useEffect, useState } from "react";
import { useSelector, useDispatch } from "react-redux";
import { RootState } from "@/lib/store";
import { removeFromCart, updateQuantity } from "@/redux/cartSlice";
import Link from "next/link";
import { Minus, Plus, Trash2, Clock } from "lucide-react";

export default function CartPage() {
  const [isClient, setIsClient] = useState(false);
  const dispatch = useDispatch();
  const items = useSelector((state: RootState) => state.cart.items);

  useEffect(() => {
    setIsClient(true);
  }, []);

  if (!isClient) return null;

  const subtotal = items.reduce(
    (sum, item) => sum + (item.price || 0) * (item.quantity || 1),
    0
  );
  const deliveryFee = subtotal < 3000 && subtotal > 0 ? 200 : 0;
  const total = subtotal + deliveryFee;

  if (items.length === 0) {
    return (
      <div className="px-gutter pt-heading text-center text-small text-muted">
        🛒 Your cart is empty
      </div>
    );
  }

  return (
    <div className="w-full px-gutter pt-heading mt-24 md:mt-30">
      {/* Title */}
      <header className="mb-heading text-center">
        <h1 className="text-h3">Your bag</h1>
      </header>

      {/* Compact notice */}
      <div className="mb-heading flex items-start gap-3">
        <div className="flex items-center gap-2 text-caption text-foreground bg-surface-secondary border border-border rounded-sm px-3 py-2">
          <Clock className="w-3 h-3" />
          <span>Someone placed an order on an item in your bag</span>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        {/* Left: products */}
        <div className="md:col-span-2 space-y-4">
          <section className="text-small">
            <div className="space-y-3">
              {items.map((item: any, idx: number) => {
                const imageUrl =
                  item.media?.find((m: any) => m.type === "image")?.url ||
                  "/placeholder.png";

                const colorKey =
                  typeof item.selectedColor === "object"
                    ? item.selectedColor?.colorCode ||
                    item.selectedColor?.colorName ||
                    JSON.stringify(item.selectedColor)
                    : item.selectedColor || "nocolor";

                const key = `${item.id}-${item.selectedSize || "nosize"}-${colorKey}-${idx}`;
                const price = item.price || 0;
                const quantity = item.quantity || 1;

                return (
                  <article
                    key={key}
                    className="flex items-start gap-4 p-3 md:p-4 bg-surface border border-border rounded-sm"
                  >
                    {/* Thumbnail */}
                    <div className="w-20 h-20 flex-shrink-0">
                      <img
                        src={imageUrl}
                        alt={item.title}
                        className="w-full h-full object-cover rounded-sm"
                      />
                    </div>

                    {/* Details */}
                    <div className="flex-1 min-w-0">
                      <div className="md:flex items-start justify-between gap-3">
                        <div>
                          <h3 className="text-small">{item.title}</h3>
                          <div className="mt-1 flex flex-wrap gap-2 text-caption text-muted">
                            {item.selectedColor && (
                              <span>
                                Color:{" "}
                                <span className="font-semibold text-foreground">
                                  {typeof item.selectedColor === "object"
                                    ? item.selectedColor.colorName ||
                                    item.selectedColor.colorCode
                                    : item.selectedColor}
                                </span>
                              </span>
                            )}
                            {item.selectedSize && (
                              <span>
                                Size:{" "}
                                <span className="font-semibold text-foreground">
                                  {item.selectedSize}
                                </span>
                              </span>
                            )}
                          </div>
                        </div>

                        <div className="md:text-right md:shrink-0">
                          <div className="text-small font-semibold text-brand">
                            Rs. {price.toLocaleString()}
                          </div>
                        </div>
                      </div>

                      {/* Controls row */}
                      <div className="mt-3 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                        {/* Quantity stepper */}
                        <div className="flex items-center border border-border rounded-sm w-fit">
                          <button
                            onClick={() =>
                              dispatch(
                                updateQuantity({
                                  id: item.id,
                                  selectedColor: item.selectedColor,
                                  selectedSize: item.selectedSize,
                                  quantity: Math.max(1, quantity - 1),
                                })
                              )
                            }
                            aria-label="Decrease quantity"
                            className="px-2 py-1 hover:bg-surface-secondary"
                          >
                            <Minus className="w-3 h-3" />
                          </button>
                          <div className="w-10 text-center text-small">{quantity}</div>
                          <button
                            onClick={() =>
                              dispatch(
                                updateQuantity({
                                  id: item.id,
                                  selectedColor: item.selectedColor,
                                  selectedSize: item.selectedSize,
                                  quantity: quantity + 1,
                                })
                              )
                            }
                            aria-label="Increase quantity"
                            className="px-2 py-1 hover:bg-surface-secondary"
                          >
                            <Plus className="w-3 h-3" />
                          </button>
                        </div>

                        {/* Subtotal */}
                        <div className="text-small font-medium">
                          Rs. {(price * quantity).toLocaleString()}
                        </div>

                        {/* Remove */}
                        <button
                          onClick={() => dispatch(removeFromCart(item.id))}
                          className="flex items-center gap-1 text-muted hover:text-brand"
                          aria-label="Remove item"
                        >
                          <Trash2 className="w-4 h-4" />
                          <span className="hidden md:inline text-caption">Remove</span>
                        </button>
                      </div>
                    </div>
                  </article>
                );
              })}
            </div>
          </section>
        </div>

        {/* Right: order summary */}
        <aside className="md:col-span-1">
          <div className="bg-surface border border-border p-4 md:p-5 text-small rounded-sm">
            <h2 className="text-h6 mb-3">Order total</h2>

            <div className="space-y-3">
              <div className="flex justify-between">
                <span className="text-muted">Items total</span>
                <span className="font-medium">Rs. {subtotal.toLocaleString()}</span>
              </div>

              <div className="flex justify-between">
                <span className="text-muted">Standard delivery total</span>
                <span className="font-medium">
                  {deliveryFee === 0 ? "Free" : `Rs. ${deliveryFee}`}
                </span>
              </div>

              <div className="pt-2 border-t border-border flex items-center justify-between text-body font-semibold">
                <span>Total</span>
                <span>Rs. {total.toLocaleString()}</span>
              </div>
            </div>

            <p className="text-caption text-muted mt-3">
              Free Standard Shipping over Rs. 3000
            </p>

            <Link
              href="/checkout"
              className="block w-full mt-4 bg-brand text-inverse text-center py-3 text-small font-medium rounded-sm hover:bg-brand-hover transition-colors"
            >
              Proceed to Checkout
            </Link>
          </div>
        </aside>
      </div>
    </div>
  );
}