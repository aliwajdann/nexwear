import PolicyPage, { type PolicySection } from "@/components/PolicyPage";
import { LAST_UPDATED } from "@/lib/storeInfo";

const sections: PolicySection[] = [
  { id: "request", heading: "Request a return or exchange", blocks: [
    "Contact us within 7 days of delivery with your order number, the item and what happened. Use zellm.shop.official@gmail.com or WhatsApp 0301-5854413.",
    "For a change-of-mind return, jewelry must be unworn, in its original packaging, and any hygiene seal must be intact. We review the item before approval.",
  ] },
  { id: "shipping", heading: "Return and exchange shipping", blocks: [
    "For an eligible change-of-mind return, the customer pays return shipping. For an approved exchange, Zellm covers exchange shipping.",
    "For wrong, defective or damaged items, Zellm covers the associated shipping. Contact us with photos so we can arrange the return, replacement or refund.",
  ] },
  { id: "refunds", heading: "Refunds and cancellations", blocks: [
    "After approval, refunds are processed within 5–7 business days. We will confirm the refund method with you.",
    "You can cancel free of charge before dispatch. Contact us promptly with your order number.",
  ] },
];
export default function ReturnPolicy() {
  return <PolicyPage title="Returns, exchanges and refunds" intro="How to request help with a jewelry order." updated={LAST_UPDATED} sections={sections} />;
}
