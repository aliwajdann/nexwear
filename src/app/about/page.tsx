import type { Metadata } from "next";
import Link from "next/link";
import { STORE } from "@/lib/storeInfo";

export const metadata: Metadata = {
  title: "About Us",
  description: `Learn more about ${STORE.name}, how we choose our products and how we look after our customers.`,
};

// TODO: replace the copy below with your real story, and add real details
// (when you started, who is behind the brand) once you're happy to share them.
const VALUES = [
  {
    title: "Designed to be worn",
    text: "Every piece is chosen for how it looks and how it feels day to day, so you reach for it again and again.",
  },
  {
    title: "Honest pricing",
    text: "Clear prices in rupees with no surprises at checkout. Delivery is free on orders of Rs.3,000 or more.",
  },
  {
    title: "Easy ordering",
    text: "No account needed. Place your order in a minute and pay in cash when it arrives.",
  },
  {
    title: "Here to help",
    text: "Questions about an order or a product? Check our Help & FAQs or get in touch and we'll sort it out.",
  },
];

const focusRing =
  "focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand";

export default function AboutPage() {
  return (
    <main className="mt-24 px-gutter pb-10 md:mt-30 md:pb-16">
      <div className="mx-auto w-full max-w-4xl">
        {/* Intro */}
        <header className="max-w-2xl">
          <p className="text-caption uppercase tracking-wide text-brand">About us</p>
          <h1 className="mt-2 text-h3">About {STORE.name}</h1>
          <p className="mt-4 text-body text-muted">
            {STORE.name} is an online store built around a simple idea: shopping
            should feel easy, honest and a little bit special.
          </p>
        </header>

        {/* Story */}
        <section className="mt-12 grid gap-6 border-t border-border pt-10 md:grid-cols-[minmax(0,1fr)_minmax(0,2fr)] md:gap-12">
          <h2 className="text-h5">Our story</h2>
          <div className="space-y-4 text-body text-muted">
            <p>
              We choose pieces we would be happy to wear and to give, and we
              describe them honestly so you know exactly what you are getting.
              Our goal is to make finding something you love feel simple, from
              the first scroll to the moment your order arrives.
            </p>
            <p>
              Behind every order is a real person packing it with care. We keep
              our range focused, our prices clear and our service friendly,
              because that is how we would want to be treated as customers too.
            </p>
          </div>
        </section>

        {/* Values */}
        <section className="mt-12 border-t border-border pt-10">
          <h2 className="text-h5">What we stand for</h2>

          <ul className="mt-6 grid gap-4 sm:grid-cols-2">
            {VALUES.map((v) => (
              <li
                key={v.title}
                className="rounded-sm border border-border bg-surface p-5"
              >
                <h3 className="text-h6">{v.title}</h3>
                <p className="mt-2 text-small text-muted">{v.text}</p>
              </li>
            ))}
          </ul>
        </section>

        {/* CTA */}
        <section className="mt-12 rounded-sm border border-border bg-surface p-6 text-center md:p-10">
          <h2 className="text-h5">Find something you love</h2>
          <p className="mt-2 text-small text-muted">
            Browse our latest pieces, or reach out if you need a hand choosing.
          </p>
          <div className="mt-6 flex flex-col items-center justify-center gap-3 sm:flex-row">
            <Link
              href="/"
              className={`w-full rounded bg-brand px-8 py-3 text-small font-medium text-inverse transition-colors hover:bg-brand-hover sm:w-auto ${focusRing}`}
            >
              Start shopping
            </Link>
            <Link
              href="/contact"
              className={`w-full rounded border border-border px-8 py-3 text-small font-medium text-foreground transition-colors hover:bg-background sm:w-auto ${focusRing}`}
            >
              Contact us
            </Link>
          </div>
        </section>
      </div>
    </main>
  );
}