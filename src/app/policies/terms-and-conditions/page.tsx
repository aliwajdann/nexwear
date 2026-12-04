// app/policies/terms-and-conditions/page.tsx
import type { Metadata } from "next";
import PolicyPage, { type PolicySection } from "@/components/PolicyPage";
import { STORE, LAST_UPDATED } from "@/lib/storeInfo";

export const metadata: Metadata = {
    title: `Terms & Conditions | ${STORE.name}`,
    description: `The terms for using ${STORE.website} and buying from ${STORE.name}, including orders, payment, pricing and your rights.`,
};

const sections: PolicySection[] = [
    {
        id: "agreement",
        heading: "Agreement to these terms",
        blocks: [
            `These terms apply when you visit ${STORE.website} or place an order with ${STORE.name}. By using our website or placing an order, you agree to them, together with our Shipping & Delivery Policy, Return, Exchange & Refund Policy and Privacy Policy.`,
            "If you do not agree, please do not use our website or place an order.",
        ],
    },
    {
        id: "eligibility",
        heading: "Who can order",
        blocks: [
            "You must be at least 18 years old to place an order. If you are younger, a parent or guardian must place the order for you.",
            "Please give accurate and complete details when you order, including a phone number where we can reach you.",
        ],
    },
    {
        id: "using-the-website",
        heading: "Using our website",
        blocks: [
            "You may use our website for lawful, personal shopping. You agree not to:",
            {
                list: [
                    "Try to break into, disrupt or overload our website or systems.",
                    "Copy or collect content from our website using bots, scrapers or similar tools.",
                    "Place fake or abusive orders, or use another person's details without permission.",
                    "Use our website for anything illegal or harmful.",
                ],
            },
            "We may block access or cancel orders if we believe our website is being misused.",
        ],
    },
    {
        id: "products",
        heading: "Products and descriptions",
        blocks: [
            "We work hard to describe and photograph our products accurately. Colours may look slightly different on your screen, and sizes can vary a little between styles. Please check the size guide before you order.",
            "We may change or stop selling a product at any time. Stock is limited, and we cannot always guarantee that an item is available until your order is confirmed.",
        ],
    },
    {
        id: "prices",
        heading: "Prices",
        blocks: [
            "All prices are in Pakistani rupees (PKR) and include any applicable taxes unless stated otherwise. Shipping is shown separately at checkout before you pay.",
            "Prices can change at any time, but a change does not affect an order we have already confirmed.",
            "If we find a clear pricing error, we may cancel the order and refund anything you paid, or offer to continue at the correct price.",
        ],
    },
    {
        id: "orders",
        heading: "Orders and confirmation",
        blocks: [
            "When you place an order, you are making an offer to buy. Our order confirmation email or message means we received it. A binding contract is formed when we confirm your order or dispatch it.",
            "We may call or message you to confirm an order. We may refuse or cancel an order if an item is out of stock, there is a pricing or description error, we cannot reach you to confirm it, or we suspect fraud. If we cancel an order you have already paid for, we refund you in full.",
        ],
    },
    {
        id: "payment",
        heading: "Payment",
        blocks: [
            "We accept cash on delivery and the other payment methods shown at checkout. Orders paid in advance are dispatched once we confirm the payment.",
            "For cash on delivery, you agree to pay the full order amount to the courier when your parcel arrives. Customers who repeatedly refuse confirmed orders may be limited to advance payment on future orders.",
        ],
    },
    {
        id: "discounts",
        heading: "Discounts and promotions",
        blocks: [
            "Discount codes and offers, including welcome discounts, have no cash value. Unless stated otherwise, each code can be used once per customer and cannot be combined with other offers.",
            "We can end or change an offer at any time. If a discount is misused, we may cancel the related order.",
        ],
    },
    {
        id: "delivery-returns",
        heading: "Delivery, returns and refunds",
        blocks: [
            "Delivery is covered by our Shipping & Delivery Policy. Returns, exchanges and refunds are covered by our Return, Exchange & Refund Policy. Because our products are innerwear, hygiene rules apply to returns.",
            "Ownership of your order passes to you once it is delivered and paid for. Delivery times are estimates and are not guaranteed.",
        ],
    },
    {
        id: "reviews",
        heading: "Reviews and messages you send us",
        blocks: [
            "If you post a review or send us content, it must be honest, lawful and not offensive. You allow us to display it on our website and in our marketing, without paying you. We may remove anything we think is inappropriate.",
        ],
    },
    {
        id: "intellectual-property",
        heading: "Our content",
        blocks: [
            `All content on our website, including our name, logo, photos, text and designs, belongs to ${STORE.name} or is used with permission. You may not copy, reuse or sell it without our written permission.`,
        ],
    },
    {
        id: "liability",
        heading: "Our responsibility to you",
        blocks: [
            "We do our best to keep our website running smoothly, but we cannot promise it will always be available or free of errors. Our website may also link to other sites and services, such as couriers and payment providers, that we do not control.",
            "To the extent the law allows, we are not responsible for indirect or consequential losses. Our total responsibility for any order is limited to the amount you paid for it.",
            "Nothing in these terms limits any right you have under consumer protection laws in Pakistan, or any responsibility that cannot legally be limited.",
        ],
    },
    {
        id: "events-beyond-our-control",
        heading: "Events beyond our control",
        blocks: [
            "We are not responsible for delays or failures caused by things outside our reasonable control, such as natural disasters, strikes, road closures, courier disruptions, or internet and power outages. If this affects your order, we will tell you and work out the best way forward.",
        ],
    },
    {
        id: "governing-law",
        heading: "Governing law and disputes",
        blocks: [
            "These terms are governed by the laws of Pakistan.",
            `If you have a problem with your order, please contact us first so we can try to put it right. If we cannot settle a dispute together, it will be handled by the courts of ${STORE.jurisdictionCity}, Pakistan.`,
        ],
    },
    {
        id: "changes",
        heading: "Changes to these terms",
        blocks: [
            "We may update these terms from time to time. The date at the top of the page shows when they last changed. The terms in place when you placed an order apply to that order.",
        ],
    },
    {
        id: "general",
        heading: "General",
        blocks: [
            "If any part of these terms cannot be enforced, the rest still applies. If we do not enforce a right straight away, we have not given it up. These terms, together with our policies, are the full agreement between you and us.",
        ],
    },
    {
        id: "contact",
        heading: "Contact us",
        blocks: [
            "Questions about these terms? We are happy to help.",
            {
                list: [
                    `Email: ${STORE.email}`,
                    `WhatsApp: ${STORE.whatsapp}`,
                    `Address: ${STORE.address}`,
                ],
            },
        ],
    },
];

export default function TermsAndConditionsPage() {
    return (
        <PolicyPage
            title="Terms & Conditions"
            intro={`The terms for using ${STORE.website} and buying from ${STORE.name}.`}
            updated={LAST_UPDATED}
            sections={sections}
        />
    );
}