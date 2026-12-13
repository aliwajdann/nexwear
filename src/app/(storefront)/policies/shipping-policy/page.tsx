// app/policies/shipping-policy/page.tsx
import type { Metadata } from "next";
import PolicyPage, { type PolicySection } from "@/components/PolicyPage";
import { STORE, SHIPPING, LAST_UPDATED, formatPKR } from "@/lib/storeInfo";

export const metadata: Metadata = {
    title: `Shipping & Delivery Policy | ${STORE.name}`,
    description: `How ${STORE.name} processes, ships and delivers orders across Pakistan, including delivery times, charges and cash on delivery.`,
};

const sections: PolicySection[] = [
    {
        id: "processing",
        heading: "Order processing",
        blocks: [
            `We process orders within ${SHIPPING.processingTime} of placing them. Orders placed on Sundays or public holidays are processed on the next business day.`,
            "Most orders are confirmed by a call, WhatsApp message or email before dispatch. Please keep your phone reachable after you order. If we cannot confirm a cash on delivery order, we may hold it until we hear from you.",
            {
                note: "During Eid, sale events and other busy periods, processing can take a little longer. We will let you know if your order is affected.",
            },
        ],
    },
    {
        id: "delivery-areas",
        heading: "Where we deliver",
        blocks: [
            "We deliver to addresses across Pakistan through trusted courier partners. We do not ship internationally at the moment.",
            "A few remote areas are not covered by our couriers. If we cannot deliver to your address, we will contact you to arrange an alternative or a full refund.",
        ],
    },
    {
        id: "delivery-time",
        heading: "Delivery time",
        blocks: [
            "Delivery times are counted in business days from the day your order is dispatched.",
            {
                table: {
                    head: ["Location", "Estimated delivery"],
                    rows: SHIPPING.deliveryTimes,
                },
            },
            "These are estimates, not guarantees. Weather, public holidays, strikes and courier delays can add time. We will help you follow up with the courier if your order is late.",
        ],
    },
    {
        id: "shipping-charges",
        heading: "Shipping charges",
        blocks: [
            {
                list: [
                    `Cash on delivery shipping is ${formatPKR(SHIPPING.flatFee)} per order across Pakistan.`,
                    "Contact Zellm on WhatsApp for manual bank transfer instructions. Delivery is free once advance payment is verified.",
                ],
            },
            "The shipping charge is shown at checkout before you confirm your order. There are no hidden fees.",
        ],
    },
    {
        id: "cash-on-delivery",
        heading: "Cash on delivery",
        blocks: [
            "Cash on delivery (COD) is available in most areas of Pakistan. You pay the courier in cash when the parcel arrives, so please keep the exact amount ready.",
            "Before you accept the parcel, check that it is sealed and has no visible damage. If you pay in advance by bank transfer or mobile wallet, we dispatch your order once the payment is confirmed.",
        ],
    },
    {
        id: "tracking",
        heading: "Tracking your order",
        blocks: [
            "Once your order is dispatched, we send you the courier name and tracking number by email, SMS or WhatsApp. You can use that number on the courier's website or app.",
            "Tracking can take up to 24 hours to show updates after dispatch.",
        ],
    },
    {
        id: "delivery-attempts",
        heading: "Delivery attempts and undelivered orders",
        blocks: [
            "Couriers usually make up to three delivery attempts and will call the number on your order. Please make sure your phone number and address are correct.",
            "If the courier cannot reach you or the parcel is refused, it is sent back to us. We will contact you to arrange another delivery. In that case, you may need to pay the shipping charge again.",
            "Repeated refused or unclaimed COD orders may lead us to switch you to advance payment for future orders.",
        ],
    },
    {
        id: "wrong-address",
        heading: "Changing or correcting your address",
        blocks: [
            "Contact us as soon as possible if you need to change your address. We can update it before your order is dispatched. After dispatch, changes depend on the courier, and a new shipping charge may apply.",
        ],
    },
    {
        id: "damaged-or-lost",
        heading: "Damaged or lost parcels",
        blocks: [
            {
                list: [
                    "If your parcel arrives damaged or looks tampered with, take clear photos or a short video and contact us within 7 days of delivery.",
                    "If your parcel is lost in transit, we will investigate with the courier and send a replacement or issue a refund.",
                ],
            },
            "For returns, exchanges and refunds, please see our Return, Exchange & Refund Policy.",
        ],
    },
    {
        id: "contact",
        heading: "Contact us",
        blocks: [
            "Questions about your delivery? We are happy to help.",
            {
                list: [
                    `Email: ${STORE.email}`,
                    `WhatsApp: ${STORE.whatsapp}`,
                    `Support hours: ${STORE.supportHours}`,
                ],
            },
        ],
    },
];

export default function ShippingPolicyPage() {
    return (
        <PolicyPage
            title="Shipping & Delivery Policy"
            intro={`Everything about how ${STORE.name} orders are processed, shipped and delivered across Pakistan.`}
            updated={LAST_UPDATED}
            sections={sections}
        />
    );
}
