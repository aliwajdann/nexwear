import { STORE } from "@/lib/storeInfo";

export default function ContactPage() {
  return <main className="mx-auto mt-32 max-w-3xl px-gutter pb-20">
    <h1 className="text-h3">Contact Zellm</h1>
    <p className="mt-4">Ali Wajdan operates Zellm as a sole proprietor from {STORE.address}.</p>
    <div className="mt-6 space-y-3">
      <p>Email <a className="underline" href={`mailto:${STORE.email}`}>{STORE.email}</a></p>
      <p>Phone <a className="underline" href="tel:+923015854413">{STORE.phone}</a></p>
      <p><a className="underline" href="https://wa.me/923015854413">WhatsApp {STORE.whatsapp}</a></p>
      <p>Support hours {STORE.supportHours}</p>
    </div>
    <h2 className="mt-10 text-h5">Complaints and order help</h2>
    <p className="mt-3">Contact us by email, phone or WhatsApp with your order number and what happened. We aim to resolve complaints within 14 days.</p>
  </main>;
}
