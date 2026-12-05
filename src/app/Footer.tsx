"use client";

import Link from "next/link";
import { useState, type FormEvent } from "react";
import { STORE } from "@/lib/storeInfo";

type FooterLink = { name: string; href: string };
type FooterSection = { title: string; links: FooterLink[] };

// Only link to pages that exist. Add the rest back here as you build them.
const FOOTER_SECTIONS: FooterSection[] = [
  {
    title: "Help & info",
    links: [
      { name: "Contact Us", href: "/contact" },
      { name: "Help & FAQs", href: "/help-faqs" },
      { name: "Size Guide", href: "/size-guide" },
      { name: "About Us", href: "/about" },
    ],
  },
  {
    title: "Policies",
    links: [
      { name: "Shipping & Delivery", href: "/policies/shipping-policy" },
      { name: "Returns & Refunds", href: "/policies/return-policy" },
      { name: "Privacy Policy", href: "/policies/privacy-policy" },
      { name: "Terms & Conditions", href: "/policies/terms-and-conditions" },
      { name: "Cookies", href: "/policies/privacy-policy#cookies" },
    ],
  },
];

// TODO: replace with your real Velano social pages.
const SOCIAL_LINKS = [
  { name: "Instagram", href: "https://instagram.com" },
  { name: "Facebook", href: "https://facebook.com" },
  { name: "TikTok", href: "https://tiktok.com" },
  { name: "YouTube", href: "https://youtube.com" },
] as const;

// Edit to match what you actually accept at checkout.
const PAYMENT_METHODS = [
  "Cash on delivery",
  "JazzCash",
  "Easypaisa",
  "Visa",
  "Mastercard",
];

function SocialIcon({ name }: { name: string }) {
  const common = {
    width: 18,
    height: 18,
    viewBox: "0 0 24 24",
    fill: "none",
    stroke: "currentColor",
    strokeWidth: 1.75,
    strokeLinecap: "round",
    strokeLinejoin: "round",
    "aria-hidden": true,
  } as const;

  switch (name) {
    case "Facebook":
      return (
        <svg {...common}>
          <path d="M18 2h-3a5 5 0 0 0-5 5v3H7v4h3v8h4v-8h3l1-4h-4V7a1 1 0 0 1 1-1h3z" />
        </svg>
      );
    case "Instagram":
      return (
        <svg {...common}>
          <rect x="2" y="2" width="20" height="20" rx="5" ry="5" />
          <path d="M16 11.37A4 4 0 1 1 12.63 8 4 4 0 0 1 16 11.37z" />
          <path d="M17.5 6.5h.01" />
        </svg>
      );
    case "TikTok":
      return (
        <svg {...common}>
          <path d="M21 7.917v4.034a9.948 9.948 0 0 1 -5 -1.951v4.5a6.5 6.5 0 1 1 -8 -6.326v4.326a2.5 2.5 0 1 0 4 2v-11.5h4.083a6.005 6.005 0 0 0 4.917 4.917z" />
        </svg>
      );
    default:
      return (
        <svg {...common}>
          <path d="M22.54 6.42a2.78 2.78 0 0 0-1.94-2C18.88 4 12 4 12 4s-6.88 0-8.6.46a2.78 2.78 0 0 0-1.94 2A29 29 0 0 0 1 11.75a29 29 0 0 0 .46 5.33A2.78 2.78 0 0 0 3.4 19c1.72.46 8.6.46 8.6.46s6.88 0 8.6-.46a2.78 2.78 0 0 0 1.94-2 29 29 0 0 0 .46-5.25 29 29 0 0 0-.46-5.33z" />
          <path d="M9.75 15.02 15.5 11.75 9.75 8.48z" />
        </svg>
      );
  }
}

function PlusMinus({ open }: { open: boolean }) {
  return (
    <span aria-hidden="true" className="relative block h-3.5 w-3.5 text-muted">
      <span className="absolute left-0 top-1/2 h-[1.5px] w-full -translate-y-1/2 bg-current" />
      <span
        className={`absolute left-1/2 top-0 h-full w-[1.5px] -translate-x-1/2 bg-current transition-transform duration-300 motion-reduce:transition-none ${open ? "rotate-90" : ""
          }`}
      />
    </span>
  );
}

const focusRing =
  "focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand";

const Footer = () => {
  const [email, setEmail] = useState("");
  const [joined, setJoined] = useState(false);
  const [openSections, setOpenSections] = useState<Record<number, boolean>>({});

  const handleEmailSubmit = (e: FormEvent) => {
    e.preventDefault();
    // TODO: send `email` to your newsletter provider before showing success.
    console.log("Email submitted:", email);
    setEmail("");
    setJoined(true);
  };

  const toggleSection = (index: number) => {
    setOpenSections((prev) => ({ ...prev, [index]: !prev[index] }));
  };

  return (
    <footer
      id="footer"
      className="mt-section border-t border-border bg-surface pt-section pb-[max(2rem,env(safe-area-inset-bottom))]"
    >
      <div className="px-gutter">
        <div className="grid gap-8 lg:grid-cols-[minmax(0,1.5fr)_minmax(0,2fr)] lg:gap-20">
          {/* Brand note + newsletter. First on mobile, left column on desktop. */}
          <div className="max-w-md">
            <p className="text-small text-muted">
              With its beautiful details, soft fabrics and unique styles, the{" "}
              {STORE.name} lingerie is perfect for embracing the
              underwear-as-outerwear trend.
            </p>

            <h3 className="mt-8 text-h5">Connect with us</h3>
            <p className="mt-2 text-small text-muted">
              Join our list and receive an exclusive 10% off your order, only on{" "}
              {STORE.website}.
            </p>

            <form onSubmit={handleEmailSubmit} className="mt-4 flex">
              <label htmlFor="footer-email" className="sr-only">
                Email address
              </label>
              <input
                id="footer-email"
                type="email"
                inputMode="email"
                autoComplete="email"
                value={email}
                onChange={(e) => {
                  setEmail(e.target.value);
                  if (joined) setJoined(false);
                }}
                placeholder="Email address"
                className="min-w-0 flex-1 border border-border bg-transparent px-4 py-3 text-body focus:outline-none focus:ring-2 focus:ring-inset focus:ring-champagne"
                required
              />
              <button
                type="submit"
                className={`bg-brand px-6 py-3 text-small font-medium text-inverse transition-colors duration-200 hover:bg-brand-hover ${focusRing}`}
              >
                JOIN
              </button>
            </form>
            <p role="status" className="mt-2 min-h-5 text-small text-muted">
              {joined ? "Thank you for joining. Please check your inbox." : ""}
            </p>
          </div>

          {/* Link sections: accordions on mobile, open columns from md up. */}
          <nav
            aria-label="Footer"
            className="border-t border-border md:grid md:grid-cols-2 md:gap-10 md:border-0 lg:pt-1"
          >
            {FOOTER_SECTIONS.map((section, index) => {
              const isOpen = !!openSections[index];
              const panelId = `footer-section-${index}`;

              return (
                <div key={section.title} className="border-b border-border md:border-0">
                  <h3 className="md:hidden">
                    <button
                      type="button"
                      onClick={() => toggleSection(index)}
                      aria-expanded={isOpen}
                      aria-controls={panelId}
                      className={`flex w-full items-center justify-between py-4 text-left text-h6 uppercase tracking-wide ${focusRing}`}
                    >
                      {section.title}
                      <PlusMinus open={isOpen} />
                    </button>
                  </h3>
                  <h3 className="hidden text-h6 uppercase tracking-wide md:block">
                    {section.title}
                  </h3>

                  <div
                    id={panelId}
                    className={`grid transition-[grid-template-rows,visibility] duration-300 ease-out motion-reduce:transition-none md:visible md:mt-4 md:grid-rows-[1fr] ${isOpen ? "visible grid-rows-[1fr]" : "invisible grid-rows-[0fr]"
                      }`}
                  >
                    <ul className="min-h-0 overflow-hidden">
                      {section.links.map((link) => (
                        <li key={link.href}>
                          <Link
                            href={link.href}
                            className={`block py-2 text-small text-muted transition-colors duration-200 hover:text-foreground md:py-1.5 ${focusRing}`}
                          >
                            {link.name}
                          </Link>
                        </li>
                      ))}
                    </ul>
                  </div>
                </div>
              );
            })}
          </nav>
        </div>

        {/* Bottom bar */}
        <div className="mt-8 flex flex-col gap-6 md:mt-14 md:flex-row-reverse md:items-center md:justify-between md:border-t md:border-border md:pt-6">
          <ul aria-label="Social media" className="flex gap-2">
            {SOCIAL_LINKS.map((social) => (
              <li key={social.name}>
                <a
                  href={social.href}
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label={social.name}
                  className={`flex h-10 w-10 items-center justify-center rounded-full border border-border text-foreground transition-colors duration-200 hover:border-brand hover:bg-brand hover:text-inverse ${focusRing}`}
                >
                  <SocialIcon name={social.name} />
                </a>
              </li>
            ))}
          </ul>

          <ul aria-label="Payment methods" className="flex flex-wrap gap-2">
            {PAYMENT_METHODS.map((method) => (
              <li
                key={method}
                className="rounded-sm border border-border px-2.5 py-1 text-caption text-muted"
              >
                {method}
              </li>
            ))}
          </ul>
        </div>

        <div className="mt-6 flex flex-col gap-1 text-caption text-muted md:flex-row md:items-center md:justify-between">
          <p>
            © {new Date().getFullYear()} {STORE.name}. All rights reserved.
          </p>
          <p>
            Website by{" "}
            <a
              href="https://instagram.com/byalidev"
              target="_blank"
              rel="noopener noreferrer"
              className={`hover:text-foreground ${focusRing}`}
            >
              @byalidev
            </a>
          </p>
        </div>
      </div>
    </footer>
  );
};

export default Footer;