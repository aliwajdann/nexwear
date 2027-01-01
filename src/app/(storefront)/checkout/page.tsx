"use client";

import { useSelector, useDispatch } from "react-redux";
import { RootState } from "@/lib/store";
import { clearCart, getCartLineKey, getCartOptionLabels } from "@/redux/cartSlice";
import { useEffect, useState } from "react";
import { cardItems, cartSnapshot } from "@/lib/safepay/cart";
import { deliveryFeePKR } from "@/lib/delivery";
import { isCheckoutEmail } from "@/lib/checkoutEmail";

import { useRouter } from "next/navigation";
import { motion } from "framer-motion";
import Link from "next/link";


const labelClass = "block text-small text-muted";
const fieldClass =
  "mt-1 w-full rounded-sm border border-border bg-transparent px-3 py-2.5 text-body text-foreground placeholder:text-muted/60 focus:outline-none focus:ring-2 focus:ring-champagne";

const money = (n: number) => `Rs.${n.toLocaleString("en-PK", { maximumFractionDigits: 2 })}`;

export default function CheckoutPage() {
  const cartItems = useSelector((state: RootState) => state.cart.items);
  const dispatch = useDispatch();
  const router = useRouter();
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [cardEnabled, setCardEnabled] = useState(false);
  const [method, setMethod] = useState("cod");
  const [error, setError] = useState("");
  const [form, setForm] = useState({
    name: "",
    phone: "",
    email: "",
    address: "",
    city: "",
    postcode: "",
    notes: "",
  });

  const totalPrice = cartItems.reduce(
    (acc, item) => acc + item.price * item.quantity,
    0
  );
  useEffect(() => {
    let active = true;
    fetch("/api/safepay/checkout", { cache: "no-store" })
      .then(r => r.json()).then(({ enabled }) => {
        if (!active || !enabled) return;
        setCardEnabled(true);
        const draft = JSON.parse(sessionStorage.getItem("safepay.draft") || "null");
        if (draft?.customer) { setForm({ email: "", ...draft.customer }); setMethod("card"); }
      }).catch(() => {});
    return () => { active = false; };
  }, []);
  const deliveryFee = deliveryFeePKR(totalPrice, method === "card" ? "prepaid" : "cod");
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

    if (method === "cod" && form.email.trim() && !isCheckoutEmail(form.email.trim())) {
      setError("Enter a valid email address or leave it blank.");
      return;
    }

    setIsSubmitting(true);
    setError("");
    if (method === "card") {
      try {
        const items = cardItems(cartItems);
        const { name, phone, address, city, postcode, notes } = form;
        const customer = { name, phone, address, city, postcode, notes };
        const fingerprint = JSON.stringify({ customer, items });
        const draft = JSON.parse(sessionStorage.getItem("safepay.draft") || "null");
        const key = draft?.fingerprint === fingerprint ? draft.key : crypto.randomUUID();
        sessionStorage.setItem("safepay.draft", JSON.stringify({ key, fingerprint, customer }));
        const response = await fetch("/api/safepay/checkout", {
          method: "POST", headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ key, customer, items }),
        });
        const result = await response.json();
        if (!response.ok) throw new Error(result.error || "Card checkout is unavailable.");
        if (!result.paid && Math.round(finalTotal * 100) !== Math.round(result.total * 100) &&
            !window.confirm("The current total is PKR " + result.total.toLocaleString("en-PK") + ". Continue to Safepay?")) {
          setIsSubmitting(false);
          return;
        }
        sessionStorage.setItem("safepay.cart." + key, cartSnapshot(cartItems));
        if (result.receiptToken) sessionStorage.setItem("order.token." + key, result.receiptToken);
        window.location.assign(result.paid ? "/checkout/result/" + key : result.checkoutUrl);
      } catch (err) {
        setError(err instanceof Error ? err.message : "Could not start card checkout. Your bag is saved.");
        setIsSubmitting(false);
      }
      return;
    }

    try {
      const response = await fetch('/api/orders', { method: 'POST', headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ key: crypto.randomUUID(), customer: form, items: cardItems(cartItems) }) });
      const result = await response.json();
      if (!response.ok) throw new Error(result.error || 'Could not place your order.');
      if (cardEnabled) sessionStorage.removeItem('safepay.draft');
      dispatch(clearCart());
      router.push('/thank-you/' + result.orderId + '?token=' + result.token);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Could not place your order.');
      setIsSubmitting(false);
    }
  };

  return (
    <main>
      <div className="mx-auto grid max-w-7xl grid-cols-1 gap-6 lg:grid-cols-12 lg:gap-8">
        {/* Left: delivery details */}
        <section className="rounded-sm border border-border bg-surface p-4 sm:p-6 lg:col-span-8">
          <h1 className="text-h3">Checkout</h1>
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

            {method === "cod" && (
              <label className={labelClass}>
                Email for order confirmation (optional)
                <input
                  name="email"
                  type="email"
                  autoComplete="email"
                  maxLength={254}
                  value={form.email}
                  onChange={handleChange}
                  className={fieldClass}
                />
              </label>
            )}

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
              <label className="mt-3 block rounded-sm border border-border bg-background px-4 py-3">
                <span className="text-small font-medium text-foreground">
                  {cardEnabled && <input type="radio" name="payment" className="mr-2" disabled={isSubmitting}
                    checked={method === "cod"} onChange={() => setMethod("cod")} />}
                  Cash on delivery
                </span>
                <span className="mt-0.5 block text-caption text-muted">
                  Pay in cash when your order arrives.
                </span>
              </label>
              {cardEnabled && <label className="mt-2 block rounded-sm border border-border px-4 py-3">
                <input type="radio" name="payment" className="mr-2" disabled={isSubmitting}
                  checked={method === "card"} onChange={() => setMethod("card")} />
                Pay by debit or credit card
                <span className="block text-caption text-muted">Safepay Sandbox · Test cards only</span>
              </label>}
              <p className="mt-3 text-small text-muted">
                For manual bank transfer instructions, <a className="underline" href="https://wa.me/923015854413">contact Zellm on WhatsApp</a>.
                Delivery is free after payment is verified.
              </p>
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
                          <p className="product-title line-clamp-2 text-foreground">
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
                        <p className="shrink-0 text-small font-semibold text-foreground">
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
                  <dd className="text-foreground font-semibold">{money(totalPrice)}</dd>
                </div>
                <div className="flex justify-between">
                  <dt className="text-muted">Delivery</dt>
                  <dd className="text-foreground font-semibold">
                    {deliveryFee === 0 ? "Free" : money(deliveryFee)}
                  </dd>
                </div>
                <div className="flex justify-between border-t border-border pt-3 font-medium">
                  <dt className="text-foreground">Total</dt>
                  <dd className="text-foreground font-semibold">{money(finalTotal)}</dd>
                </div>
              </dl>
            </div>

            <motion.button
              whileTap={{ scale: 0.995 }}
              onClick={handlePlaceOrder}
              disabled={isSubmitting || isEmpty}
              className="mt-5 w-full rounded bg-brand py-3 text-small text-inverse transition-colors hover:bg-brand-hover focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand disabled:cursor-not-allowed disabled:opacity-50"
            >
              {isSubmitting ? "Please wait..." : method === "card" ? "Continue to Safepay" : "Place order (COD)"}
            </motion.button>
            {error && <p role="alert" className="mt-3 text-small text-brand">{error}</p>}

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
