"use client";

import { useSelector, useDispatch } from "react-redux";
import { RootState } from "@/lib/store";
import { clearCart, getCartLineKey, getCartOptionLabels } from "@/redux/cartSlice";
import { useState } from "react";
import { createOrder } from "@/lib/firestoreOrders";
import { useRouter } from "next/navigation";
import { motion } from "framer-motion";
import Link from "next/link";


const labelClass = "block text-small text-muted";
const fieldClass =
  "mt-1 w-full rounded-sm border border-border bg-transparent px-3 py-2.5 text-body text-foreground placeholder:text-muted/60 focus:outline-none focus:ring-2 focus:ring-champagne";

const money = (n: number) => `Rs.${Math.round(n).toLocaleString("en-PK")}`;

export default function CheckoutPage() {
  const cartItems = useSelector((state: RootState) => state.cart.items);
  const dispatch = useDispatch();
  const router = useRouter();
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [form, setForm] = useState({
    name: "",
    phone: "",
    address: "",
    city: "",
    postcode: "",
    notes: "",
  });

  const totalPrice = cartItems.reduce(
    (acc, item) => acc + item.price * item.quantity,
    0
  );
  const deliveryFee = totalPrice > 0 && totalPrice < 3000 ? 200 : 0;
  const finalTotal = totalPrice + deliveryFee;
  const isEmpty = cartItems.length === 0;

  const handleChange = (
    e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>
  ) => {
    const { name, value } = e.target;
    setForm((prev) => ({ ...prev, [name]: value }));
  };

  const handlePlaceOrder = async () => {
    if (isEmpty || isSubmitting) return;

    if (!form.name || !form.phone || !form.address) {
      alert("Please fill in name, phone and address.");
      return;
    }

    setIsSubmitting(true);

    const orderData = {
      customer: form,
      paymentMethod: "cod",
      subtotal: totalPrice,
      deliveryFee,
      total: finalTotal,
      status: "pending",
      createdAt: new Date().toISOString(),
      items: cartItems.map((item) => ({
        id: item.id,
        title: item.title,
        price: item.price,
        quantity: item.quantity,
        selectedColor: typeof item.selectedColor === "string"
          ? item.selectedColor || null
          : item.selectedColor?.colorName || item.selectedColor?.colorCode || null,
        selectedSize: item.selectedSize || null,
        ...(item.selectedOptions?.length ? { selectedOptions: item.selectedOptions } : {}),
        media: item.media || [],
      })),
    };

    try {
      const orderId = await createOrder(orderData);
      dispatch(clearCart());
      router.push(`/thank-you/${orderId}`);
    } catch (err) {
      console.error(err);
      alert("Something went wrong while placing your order.");
      setIsSubmitting(false);
    }
  };

  return (
    <main className="mt-24 md:mt-30">
      <div className="mx-auto grid max-w-7xl grid-cols-1 gap-6 lg:grid-cols-12 lg:gap-8">
        {/* Left: delivery details */}
        <section className="rounded-sm border border-border bg-surface p-4 sm:p-6 lg:col-span-8">
          <h1 className="text-h5">Checkout</h1>
          <p className="mt-1 text-small text-muted">
            Enter your delivery details. Fields marked * are required.
          </p>

          <div className="mt-6 space-y-5">
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <label className={labelClass}>
                Full name *
                <input
                  name="name"
                  value={form.name}
                  onChange={handleChange}
                  autoComplete="name"
                  className={fieldClass}
                  placeholder="Your full name"
                />
              </label>

              <label className={labelClass}>
                Phone *
                <input
                  name="phone"
                  value={form.phone}
                  onChange={handleChange}
                  type="tel"
                  inputMode="tel"
                  autoComplete="tel"
                  className={fieldClass}
                  placeholder="+92 3XX XXXXXXX"
                />
              </label>
            </div>

            <label className={`${labelClass} block`}>
              Address *
              <input
                name="address"
                value={form.address}
                onChange={handleChange}
                autoComplete="street-address"
                className={fieldClass}
                placeholder="Street address, building, etc."
              />
            </label>

            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <label className={labelClass}>
                City
                <input
                  name="city"
                  value={form.city}
                  onChange={handleChange}
                  autoComplete="address-level2"
                  className={fieldClass}
                />
              </label>

              <label className={labelClass}>
                Postcode
                <input
                  name="postcode"
                  value={form.postcode}
                  onChange={handleChange}
                  autoComplete="postal-code"
                  inputMode="numeric"
                  className={fieldClass}
                />
              </label>
            </div>

            <label className={`${labelClass} block`}>
              Order notes (optional)
              <textarea
                name="notes"
                value={form.notes}
                onChange={handleChange}
                rows={3}
                className={fieldClass}
                placeholder="Any delivery instructions?"
              />
            </label>

            {/* Payment */}
            <div>
              <h2 className="text-h6">Payment</h2>
              <div className="mt-3 rounded-sm border border-champagne bg-background px-4 py-3">
                <p className="text-small font-medium text-foreground">
                  Cash on delivery
                </p>
                <p className="mt-0.5 text-caption text-muted">
                  Pay in cash when your order arrives.
                </p>
              </div>
            </div>
          </div>
        </section>

        {/* Right: order summary */}
        <aside className="lg:col-span-4">
          <div className="rounded-sm border border-border bg-surface p-4 sm:p-6 lg:sticky lg:top-24">
            <h2 className="text-h6">Your order</h2>

            <div className="mt-4 divide-y divide-border">
              <div className="space-y-4 pb-4">
                {isEmpty ? (
                  <div className="text-small text-muted">
                    <p>Your bag is empty.</p>
                    <Link href="/" className="mt-2 inline-block text-foreground underline">
                      Continue shopping
                    </Link>
                  </div>
                ) : (
                  cartItems.map((it, idx) => {
                    const options = getCartOptionLabels(it);
                    return (
                      <div
                        key={`${getCartLineKey(it)}-${idx}`}
                        className="flex gap-3"
                      >
                        <img
                          src={it.media?.[0]?.url || "/placeholder.png"}
                          alt={it.title}
                          className="h-16 w-16 shrink-0 rounded-sm border border-border object-cover"
                        />
                        <div className="min-w-0 flex-1">
                          <p className="line-clamp-2 text-small text-foreground">
                            {it.title}
                          </p>
                          {options.length > 0 && (
                            <p className="mt-0.5 text-caption text-muted">
                              {options.map(({ name, value }) => `${name}: ${value}`).join(" / ")}
                            </p>
                          )}
                          <p className="mt-0.5 text-caption text-muted">
                            Qty {it.quantity}
                          </p>
                        </div>
                        <p className="shrink-0 text-small font-medium text-foreground">
                          {money(it.price * it.quantity)}
                        </p>
                      </div>
                    );
                  })
                )}
              </div>

              <dl className="space-y-2 pt-4 text-small">
                <div className="flex justify-between">
                  <dt className="text-muted">Subtotal</dt>
                  <dd className="text-foreground">{money(totalPrice)}</dd>
                </div>
                <div className="flex justify-between">
                  <dt className="text-muted">Delivery</dt>
                  <dd className="text-foreground">
                    {deliveryFee === 0 ? "Free" : money(deliveryFee)}
                  </dd>
                </div>
                <div className="flex justify-between border-t border-border pt-3 font-medium">
                  <dt className="text-foreground">Total</dt>
                  <dd className="text-foreground">{money(finalTotal)}</dd>
                </div>
              </dl>
            </div>

            <motion.button
              whileTap={{ scale: 0.995 }}
              onClick={handlePlaceOrder}
              disabled={isSubmitting || isEmpty}
              className="mt-5 w-full rounded bg-brand py-3 text-small font-medium text-inverse transition-colors hover:bg-brand-hover focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand disabled:cursor-not-allowed disabled:opacity-50"
            >
              {isSubmitting ? "Placing order..." : "Place order (COD)"}
            </motion.button>

            <p className="mt-3 text-center text-caption text-muted">
              By placing your order you agree to our{" "}
              <Link
                href="/policies/terms-and-conditions"
                className="underline hover:text-foreground"
              >
                Terms
              </Link>
              .
            </p>
          </div>
        </aside>
      </div>
    </main>
  );
}
