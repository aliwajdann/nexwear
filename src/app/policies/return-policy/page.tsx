// app/policies/return-policy/page.tsx
import type { Metadata } from "next";
import PolicyPage, { type PolicySection } from "@/components/PolicyPage";
import { STORE, RETURNS, LAST_UPDATED } from "@/lib/storeInfo";

export const metadata: Metadata = {
    title: `Return, Exchange & Refund Policy | ${STORE.name}`,
    description: `How returns, exchanges and refunds work at ${STORE.name}, including hygiene rules for innerwear and what to do if your order arrives damaged.`,
};

const sections: PolicySection[] = [
    {
        id: "overview",
        heading: "Our approach",
        blocks: [
            `We want you to love what you ordered. If something is not right, you can ask for a return, exchange or refund within ${RETURNS.returnWindowDays} days of delivery, as long as the item meets the conditions below.`,
            {
                note: "Because our products are innerwear, we have hygiene rules for returns and exchanges. Please check the size guide before you order, so you get the right fit the first time.",
            },
        ],
    },
    {
        id: "eligible",
        heading: "What can be returned or exchanged",
        blocks: [
            "An item can be returned or exchanged if all of the following are true:",
            {
                list: [
                    `You contact us within ${RETURNS.returnWindowDays} days of delivery.`,
                    "The item is unworn, unwashed and unaltered.",
                    "The original tags, hygiene seal or liner sticker, and packaging are intact.",
                    "You have your order number or the phone number used to order.",
                ],
            },
            "If you received the wrong item or an item that is damaged or defective, different rules apply. Please see the section on damaged, defective or wrong items.",
        ],
    },
    {
        id: "not-eligible",
        heading: "What cannot be returned or exchanged",
        blocks: [
            {
                list: [
                    "Items that have been worn, washed or altered.",
                    "Items with the hygiene seal removed, or with tags or packaging missing.",
                    "Items marked as final sale at checkout.",
                    "Items damaged after delivery through misuse or normal wear.",
                    `Requests made more than ${RETURNS.returnWindowDays} days after delivery.`,
                ],
            },
            "We are sorry about the strict rules on opened innerwear. They protect every customer, and we cannot resell these items once they have been opened.",
        ],
    },
    {
        id: "how-to-request",
        heading: "How to request a return or exchange",
        blocks: [
            {
                steps: [
                    `Message us on WhatsApp or email within ${RETURNS.returnWindowDays} days of delivery with your order number, the item, and whether you want a return or an exchange.`,
                    `We reply within ${RETURNS.replyTime} to approve the request and share how to send the parcel back.`,
                    "Pack the item in its original packaging with all tags attached. Please do not send anything before we approve it.",
                    `We inspect the item within ${RETURNS.inspectionTime} of receiving it.`,
                    "Once approved, we dispatch your exchange or process your refund.",
                ],
            },
        ],
    },
    {
        id: "exchanges",
        heading: "Exchanges",
        blocks: [
            "You can exchange an eligible item for a different size or colour, depending on stock. If the item you want is out of stock, we will offer store credit or a refund instead.",
            "For size or colour changes, you pay the courier charge for sending the item back and for delivering the replacement. If the exchange is needed because of our mistake, we cover all shipping.",
        ],
    },
    {
        id: "return-shipping",
        heading: "Return shipping costs",
        blocks: [
            {
                list: [
                    "If you are returning an item because of a change of mind or size, you pay the return courier charge. The original shipping fee is not refunded.",
                    "If the return is due to our mistake or a defect, we cover the return shipping and refund the original shipping fee.",
                ],
            },
        ],
    },
    {
        id: "refunds",
        heading: "Refunds",
        blocks: [
            `Once we have inspected and approved your return, we process the refund within ${RETURNS.refundTime}.`,
            {
                list: [
                    "Cash on delivery orders are refunded by bank transfer, JazzCash or Easypaisa. The account must be in the same name as the order.",
                    "Orders paid in advance are refunded to the original payment method where possible.",
                    "You can choose store credit instead of a refund if you prefer.",
                ],
            },
            "Your bank or wallet provider may take a few extra days to show the money. If you have not received your refund after 10 business days, please contact us.",
        ],
    },
    {
        id: "damaged-defective-wrong",
        heading: "Damaged, defective or wrong items",
        blocks: [
            `If your order arrives damaged, defective or not what you ordered, contact us within ${RETURNS.reportWindowHours} hours of delivery. Send clear photos of the item, the packaging and the shipping label. A short unboxing video helps us resolve it faster.`,
            "We will send a replacement or refund the full amount, including shipping, at no cost to you. In these cases the hygiene rules do not apply.",
        ],
    },
    {
        id: "cancellations",
        heading: "Cancelling an order",
        blocks: [
            "You can cancel an order for free before it is dispatched. Contact us as soon as possible and we will stop it if we can. Prepaid orders are refunded in full.",
            "After dispatch, we cannot cancel the order. Please see our Shipping & Delivery Policy about refused parcels.",
        ],
    },
    {
        id: "contact",
        heading: "Contact us",
        blocks: [
            "Need help with a return, exchange or refund? We are happy to help.",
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

export default function ReturnPolicyPage() {
    return (
        <PolicyPage
            title="Return, Exchange & Refund Policy"
            intro={`How returns, exchanges and refunds work at ${STORE.name}, and what to do if something is not right with your order.`}
            updated={LAST_UPDATED}
            sections={sections}
        />
    );
}