import { getCartOptionLabels, type CartItem } from "@/redux/cartSlice";
import Link from "next/link";
import { Check } from "lucide-react";

// ---------- Types ----------
// Adjust these field names to match what your order API / database returns.
export interface OrderItem {
    id: string;
    title: string;
    price: number;
    quantity: number;
    image?: string;
    selectedSize?: string;
    selectedColor?: CartItem["selectedColor"];
    selectedOptions?: CartItem["selectedOptions"];
}

export interface Order {
    orderNumber: string;
    createdAt: string | Date;
    items: OrderItem[];
    subtotal: number;
    deliveryFee: number;
    total: number;
    paymentMethod: "cod" | string;
    customer: {
        name: string;
        phone: string;
        address: string;
        city: string;
    };
}

const PLACEHOLDER =
    "https://cdn.velanoshop.store/Products/product-placeholder.jpg";

const money = (n: number) => `Rs.${Math.round(n).toLocaleString("en-PK")}`;

const paymentLabel = (method: string) =>
    method === "cod" ? "Cash on delivery" : method;

export default function ThankYouPage({ order }: { order: Order }) {
    const placedOn = new Date(order.createdAt).toLocaleDateString("en-GB", {
        day: "numeric",
        month: "short",
        year: "numeric",
        timeZone: "Asia/Karachi",
    });

    return (
        <main className="mt-24 px-gutter pb-10 md:mt-30 md:pb-16">
            <div className="mx-auto w-full max-w-lg">
                {/* Confirmation header */}
                <div className="text-center">
                    <div className="mx-auto grid h-14 w-14 place-items-center rounded-full border border-champagne bg-surface">
                        <Check className="h-6 w-6 text-brand" strokeWidth={2} aria-hidden="true" />
                    </div>
                    <h1 className="mt-5 text-h4">Order confirmed</h1>
                    <p className="mt-2 text-small text-muted">
                        Thank you for shopping with us. Your order will be delivered soon.
                    </p>
                </div>

                {/* Order card */}
                <section
                    aria-label="Order details"
                    className="mt-8 rounded-sm border border-border bg-surface"
                >
                    {/* Meta row */}
                    <div className="flex items-center justify-between gap-4 border-b border-border px-5 py-4 text-small">
                        <div>
                            <p className="text-caption text-muted">Order number</p>
                            <p className="font-medium text-foreground">#{order.orderNumber}</p>
                        </div>
                        <div className="text-right">
                            <p className="text-caption text-muted">Placed on</p>
                            <p className="font-medium text-foreground">{placedOn}</p>
                        </div>
                    </div>

                    {/* Items */}
                    <ul className="divide-y divide-border px-5">
                        {order.items.map((item, i) => (
                            <li key={`${item.id}-${item.selectedSize ?? ""}-${item.selectedColor ?? ""}-${i}`} className="flex gap-3 py-4">
                                <img
                                    src={item.image || PLACEHOLDER}
                                    alt={item.title}
                                    className="h-16 w-16 shrink-0 rounded-sm border border-border object-cover"
                                />
                                <div className="min-w-0 flex-1">
                                    <p className="line-clamp-2 text-small text-foreground">{item.title}</p>
                                    {getCartOptionLabels(item).map(option => (
                                        <p key={option.name} className="mt-0.5 text-caption text-muted">{option.name}: {option.value}</p>
                                    ))}
                                    <p className="mt-0.5 text-caption text-muted">Qty {item.quantity}</p>
                                </div>
                                <p className="shrink-0 text-small font-medium text-foreground">
                                    {money(item.price * item.quantity)}
                                </p>
                            </li>
                        ))}
                    </ul>

                    {/* Totals */}
                    <dl className="space-y-2 border-t border-border px-5 py-4 text-small">
                        <div className="flex justify-between">
                            <dt className="text-muted">Subtotal</dt>
                            <dd className="text-foreground">{money(order.subtotal)}</dd>
                        </div>
                        <div className="flex justify-between">
                            <dt className="text-muted">Delivery</dt>
                            <dd className="text-foreground">
                                {order.deliveryFee > 0 ? money(order.deliveryFee) : "Free"}
                            </dd>
                        </div>
                        <div className="flex justify-between border-t border-border pt-3 font-medium">
                            <dt className="text-foreground">Total</dt>
                            <dd className="text-foreground">{money(order.total)}</dd>
                        </div>
                    </dl>
                </section>

                {/* Delivery + payment */}
                <section className="mt-4 grid gap-4 rounded-sm border border-border bg-surface px-5 py-4 text-small sm:grid-cols-2">
                    <div>
                        <h2 className="text-caption text-muted">Delivering to</h2>
                        <p className="mt-1 font-medium text-foreground">{order.customer.name}</p>
                        <p className="text-muted">{order.customer.address}</p>
                        {order.customer.city && (
                            <p className="text-muted">{order.customer.city}</p>
                        )}
                        <p className="text-muted">{order.customer.phone}</p>
                    </div>
                    <div>
                        <h2 className="text-caption text-muted">Payment</h2>
                        <p className="mt-1 font-medium text-foreground">
                            {paymentLabel(order.paymentMethod)}
                        </p>
                        {order.paymentMethod === "cod" && (
                            <p className="text-muted">
                                Pay {money(order.total)} in cash when your order arrives.
                            </p>
                        )}
                    </div>
                </section>

                {/* Continue shopping */}
                <Link
                    href="/"
                    className="mt-8 block w-full rounded bg-brand py-3 text-center text-small font-medium text-inverse transition-colors hover:bg-brand-hover focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand"
                >
                    Continue shopping
                </Link>
            </div>
        </main>
    );
}

// ---------- Preview only ----------
// Pass this to <ThankYouPage order={SAMPLE_ORDER} /> to check the layout.
// Delete once the page is fed from your real orders.
export const SAMPLE_ORDER: Order = {
    orderNumber: "1042",
    createdAt: new Date().toISOString(),
    items: [
        { id: "p1", title: "Sample bracelet", price: 1500, quantity: 1, selectedColor: "Gold" },
        { id: "p2", title: "Sample necklace", price: 1000, quantity: 1 },
    ],
    subtotal: 2500,
    deliveryFee: 200,
    total: 2700,
    paymentMethod: "cod",
    customer: {
        name: "Customer Name",
        phone: "03XX XXXXXXX",
        address: "House 1, Street 2",
        city: "Chakwal",
    },
};