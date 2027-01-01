"use client";

import { useState, useSyncExternalStore } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { ArrowUp, Banknote, ChevronDown, Mail, Phone } from "lucide-react";
import { FaWhatsapp } from "react-icons/fa6";
import styles from "./Footer.module.css";
import useProducts from "@/hooks/useProducts";
import { collectionUrl } from "@/lib/collections";
import { STORE } from "@/lib/storeInfo";

// Match the footer's sm breakpoint. Desktop links are always interactive.
const mobileFooterQuery = "(width < 40rem)";

function subscribeToFooterViewport(onChange: () => void) {
  const media = window.matchMedia(mobileFooterQuery);
  media.addEventListener("change", onChange);
  return () => media.removeEventListener("change", onChange);
}

function isMobileFooter() {
  return window.matchMedia(mobileFooterQuery).matches;
}

export default function Footer() {
  const pathname = usePathname();
  const isAdmin = pathname === "/admin" || pathname.startsWith("/admin/");
  const { collections } = useProducts();
  const [openMenu, setOpenMenu] = useState<string | null>(null);
  const isMobile = useSyncExternalStore(subscribeToFooterViewport, isMobileFooter, () => false);

  const shopLinks = [
    ["All jewelry", "/products"],
    ["Collections", "/collections"],
  ];
  const browseLinks = collections.flatMap(entry =>
    entry.subCollections.map(sub => [sub.name, collectionUrl(entry.slug, sub.slug)]),
  );
  const shop = {
    title: "Shop",
    links: [
      ...shopLinks,
      ...collections.flatMap(entry => [
        [entry.title, collectionUrl(entry.slug)],
        ...entry.subCollections.map(sub => [sub.name, collectionUrl(entry.slug, sub.slug)]),
      ]),
    ],
  };
  const help = [["Contact", "/contact"], ["FAQs", "/help-faqs"]];
  const shipping = [["Shipping", "/policies/shipping-policy"], ["Returns", "/policies/return-policy"]];
  const legal = [["Privacy", "/policies/privacy-policy"], ["Terms", "/policies/terms-and-conditions"]];
  const about = ["About", "/about"];

  // The shared root layout also renders this footer on dashboard routes.
  const groups = isAdmin ? [
    shop,
    { title: "Help", links: [...help, about] },
    { title: "Policies", links: [...shipping, ...legal] },
  ] : [
    {
      title: "Shop",
      links: [...shopLinks, ...collections.map(entry => [entry.title, collectionUrl(entry.slug)])],
    },
    { title: "Customer care", links: [...help, ...shipping, ["Order tracking", "/policies/shipping-policy#tracking"]] },
    { title: "Information", links: [about, ...legal] },
  ];

  const toggleMenu = (title: string) => {
    setOpenMenu((prev) => (prev === title ? null : title));
  };

  const navigation = (
    <nav aria-label="Footer" className={isAdmin ? "grid grid-cols-1 sm:grid-cols-3 sm:gap-8" : styles.navigation}>
      {groups.map((group) => {
        const isOpen = openMenu === group.title;
        const menuId = `footer-${group.title.toLowerCase().replaceAll(" ", "-")}`;
        const hasBrowseColumn = !isAdmin && group.title === "Shop" && browseLinks.length > 0;
        const columns = hasBrowseColumn ? [group, { title: "Browse by type", links: browseLinks }] : [group];

        return (
          <div
            key={group.title}
            className={isAdmin ? "border-b border-border sm:border-none" : styles.group}
          >
            {/* Mobile accordion heading */}
            <h2 className="sm:hidden">
              <button
                type="button"
                onClick={() => toggleMenu(group.title)}
                aria-expanded={isOpen}
                aria-controls={menuId}
                className={isAdmin
                  ? "flex w-full cursor-pointer items-center justify-between py-5 text-left text-small font-sans font-medium text-foreground"
                  : styles.toggle}
              >
                {group.title}

                {isAdmin ? <ChevronDown size={16} strokeWidth={1.4} aria-hidden className="accordion-icon" />
                  : <span className={styles.plus} aria-hidden="true" />}
              </button>
            </h2>

            {isAdmin && <h2 className="hidden text-h6 sm:block">{group.title}</h2>}

            {/* Menu links */}
            <div
              id={menuId}
              className={isAdmin ? "accordion-panel accordion-panel--footer" : styles.panel}
              data-open={isOpen ? "" : undefined}
              inert={isMobile && !isOpen}
            >
              <div className={hasBrowseColumn ? `accordion-panel-inner ${styles.shopColumns}` : "accordion-panel-inner"}>
                {columns.map(({ title, links }) => (
                  <div key={title}>
                    {!isAdmin && <h2 className="hidden sm:block">{title}</h2>}
                    <ul className={isAdmin ? "space-y-3 pb-5 sm:mt-3 sm:space-y-2 sm:pb-0" : styles.links}>
                      {links.map(([name, url]) => (
                        <li key={url}>
                          <Link
                            href={url}
                            onClick={() => setOpenMenu(null)}
                            className={isAdmin
                              ? "text-small text-muted transition-colors duration-200 hover:text-foreground"
                              : styles.link}
                          >
                            {name}
                          </Link>
                        </li>
                      ))}
                    </ul>
                  </div>
                ))}
              </div>
            </div>
          </div>
        );
      })}
    </nav>
  );

  const copyright = <>© {new Date().getFullYear()} {STORE.name}. {STORE.address}.</>;
  if (isAdmin) {
    return (
      <footer id="site-footer" className="mt-section border-t border-border bg-white px-gutter py-8 sm:py-10">
        {navigation}
        <div className="mt-12 sm:mt-10">
          <p className="text-small">Cash on delivery</p>
          <p className="mt-4 text-caption leading-relaxed text-muted">{copyright}</p>
        </div>
      </footer>
    );
  }

  function backToTop() {
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    window.scrollTo({ top: 0, behavior: reduced ? "instant" : "smooth" });
    document.querySelector<HTMLElement>('header [role="navigation"] button')?.focus({ preventScroll: true });
  }

  return (
    <footer id="site-footer" className={styles.footer}>
      <div className={styles.columns}>
        <div className={styles.brand}>
          <Link href="/" aria-label="Zellm home">ZELLM</Link>
          <p>Everyday jewellery, with a little more character.</p>
          <div className={styles.contact}>
            <a href="https://wa.me/923015854413" aria-label="WhatsApp Zellm"><FaWhatsapp size={22} /></a>
            <a href={`mailto:${STORE.email}`} aria-label="Email Zellm"><Mail size={21} strokeWidth={1.5} /></a>
            <a href="tel:+923015854413" aria-label="Call Zellm"><Phone size={19} strokeWidth={1.5} /></a>
          </div>
        </div>
        {navigation}
      </div>

      <div className={styles.stamp} aria-hidden="true">
        <svg viewBox="0 0 300 87" preserveAspectRatio="none">
          <text x="0" y="87" textLength="300" lengthAdjust="spacingAndGlyphs">ZELLM</text>
        </svg>
        <span>Made for you.</span>
      </div>

      <div className={styles.bar}>
        <p>{copyright}</p>
        <div className={styles.legal}>
          {legal.map(([name, href]) => <Link key={href} href={href} className={styles.link}>{name}</Link>)}
        </div>
        <p className={styles.payment}><Banknote size={20} strokeWidth={1.5} aria-hidden />Cash on delivery</p>
        <button type="button" onClick={backToTop} className={styles.top}>
          Back to top <ArrowUp size={18} aria-hidden />
        </button>
      </div>
    </footer>
  );
}
