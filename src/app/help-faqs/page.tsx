import type { Metadata } from "next";
import Link from "next/link";
import { STORE } from "@/lib/storeInfo";

export const metadata: Metadata = {
    title: "Help & FAQs",
    description: `Answers to common questions about ordering, payment, delivery and returns at ${STORE.name}.`,
};

type Faq = {
    q: string;
    a: string;
    link?: { href: string; label: string };
};

type FaqGroup = { title: string; faqs: Faq[] };

// Edit freely. Anything with a specific number (days, fees) should match your policy pages.
const FAQ_GROUPS: FaqGroup[] = [
    {
        title: "Orders & payment",
        faqs: [
            {
                q: "How do I place an order?",
                a: "Add your items to the bag, open the bag and tap Checkout. Enter your name, phone number and delivery address, then place your order. You don't need to create an account.",
            },
            {
                q: "What payment methods do you accept?",
                a: "We currently accept cash on delivery. You pay in cash when your order arrives.",
            },
            {
                q: "How do I find my order number?",
                a: "Your order number is shown on the confirmation page right after you place your order. Keep it handy if you need to contact us about that order.",
            },
            {
                q: "Can I change or cancel my order?",
                a: "Contact us as soon as possible with your order number and tell us what you'd like to change. We'll do our best to help before your order is on its way.",
                link: { href: "/contact", label: "Contact us" },
            },
        ],
    },
    {
        title: "Shipping & delivery",
        faqs: [
            {
                q: "How much does delivery cost?",
                a: "Delivery is Rs.200 on orders under Rs.3,000. Orders of Rs.3,000 or more get free delivery. The bag shows how much more you need to add to unlock it.",
            },
            {
                q: "How long will my order take to arrive?",
                a: "Delivery times depend on your location. Full details are on our Shipping & Delivery page.",
                link: { href: "/policies/shipping-policy", label: "Shipping & Delivery" },
            },
            {
                q: "What address should I enter?",
                a: "Enter your full street address and a phone number that you can answer, because our courier may call to confirm delivery. A complete address helps avoid delays.",
            },
        ],
    },
    {
        title: "Returns & exchanges",
        faqs: [
            {
                q: "What is your return policy?",
                a: "You can find what is eligible, the timeframes and how to start a return on our Returns & Refunds page.",
                link: { href: "/policies/return-policy", label: "Returns & Refunds" },
            },
            {
                q: "How do refunds work?",
                a: "Refund details are covered in our Returns & Refunds policy, including how and when you'll be refunded.",
                link: { href: "/policies/return-policy", label: "Returns & Refunds" },
            },
        ],
    },
    {
        title: "Products & sizing",
        faqs: [
            {
                q: "How do I choose the right size?",
                a: "Use our size guide to compare measurements before you order.",
                link: { href: "/size-guide", label: "Size Guide" },
            },
            {
                q: "Will the colours match what I see on screen?",
                a: "We photograph our products as accurately as we can, but colours can look slightly different on different screens.",
            },
        ],
    },
    {
        title: "Your information",
        faqs: [
            {
                q: "How is my personal information used?",
                a: "We only ask for the details we need to deliver your order. Read our Privacy Policy to see how we handle your information.",
                link: { href: "/policies/privacy-policy", label: "Privacy Policy" },
            },
        ],
    },
];

const focusRing =
    "focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand";

export default function HelpFaqsPage() {
    // Structured data so search engines can show these answers
    const jsonLd = {
        "@context": "https://schema.org",
        "@type": "FAQPage",
        mainEntity: FAQ_GROUPS.flatMap((g) =>
            g.faqs.map((f) => ({
                "@type": "Question",
                name: f.q,
                acceptedAnswer: { "@type": "Answer", text: f.a },
            }))
        ),
    };

    return (
        <main className="mt-24 md:mt-30">
            <script
                type="application/ld+json"
                dangerouslySetInnerHTML={{
                    __html: JSON.stringify(jsonLd).replace(/</g, "\\u003c"),
                }}
            />

            <div className="mx-auto w-full max-w-3xl">
                <header>
                    <h1 className="text-h3">Help &amp; FAQs</h1>
                    <p className="mt-2 text-small text-muted">
                        Quick answers to the questions we hear most. Can&rsquo;t find what you need?
                        Get in touch and we&rsquo;ll help.
                    </p>
                </header>

                <div className="mt-10 space-y-10">
                    {FAQ_GROUPS.map((group) => (
                        <section key={group.title} aria-labelledby={`faq-${group.title}`}>
                            <h2
                                id={`faq-${group.title}`}
                                className="text-h6 uppercase tracking-wide"
                            >
                                {group.title}
                            </h2>

                            <div className="mt-2 border-t border-border">
                                {group.faqs.map((faq) => (
                                    <details key={faq.q} className="group border-b border-border">
                                        <summary
                                            className={`flex cursor-pointer list-none items-center justify-between gap-4 py-4 text-left text-body font-medium text-foreground [&::-webkit-details-marker]:hidden ${focusRing}`}
                                        >
                                            {faq.q}
                                            <span
                                                aria-hidden="true"
                                                className="relative block h-3.5 w-3.5 shrink-0 text-muted"
                                            >
                                                <span className="absolute left-0 top-1/2 h-[1.5px] w-full -translate-y-1/2 bg-current" />
                                                <span className="absolute left-1/2 top-0 h-full w-[1.5px] -translate-x-1/2 bg-current transition-transform duration-300 group-open:rotate-90 motion-reduce:transition-none" />
                                            </span>
                                        </summary>

                                        <div className="pb-4 pr-8 text-small text-muted">
                                            <p>{faq.a}</p>
                                            {faq.link && (
                                                <Link
                                                    href={faq.link.href}
                                                    className={`mt-2 inline-block text-foreground underline underline-offset-4 hover:text-brand ${focusRing}`}
                                                >
                                                    {faq.link.label}
                                                </Link>
                                            )}
                                        </div>
                                    </details>
                                ))}
                            </div>
                        </section>
                    ))}
                </div>

                {/* Still need help */}
                <section className="mt-12 rounded-sm border border-border bg-surface p-6 text-center">
                    <h2 className="text-h5">Still need help?</h2>
                    <p className="mt-2 text-small text-muted">
                        Our team is happy to help with any question about your order.
                    </p>
                    <Link
                        href="/contact"
                        className={`mt-5 inline-block rounded bg-brand px-8 py-3 text-small font-medium text-inverse transition-colors hover:bg-brand-hover ${focusRing}`}
                    >
                        Contact us
                    </Link>
                </section>
            </div>
        </main>
    );
}