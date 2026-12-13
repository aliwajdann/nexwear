"use client";

import { useState, useSyncExternalStore } from "react";
import Link from "next/link";
import { ChevronDown } from "lucide-react";
import useProducts from "@/hooks/useProducts";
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
  const { products } = useProducts();
  const [openMenu, setOpenMenu] = useState<string | null>(null);
  const isMobile = useSyncExternalStore(subscribeToFooterViewport, isMobileFooter, () => false);

  const categories = new Map<string, string>();

  for (const product of products) {
    if (
      product.category?.slug &&
      product.subcategory?.slug &&
      product.subcategory.name
    ) {
      categories.set(
        `/category/${product.category.slug}/${product.subcategory.slug}`,
        product.subcategory.name
      );
    }
  }

  const groups = [
    {
      title: "Shop",
      links: [
        ["All jewelry", "/products"],
        ...Array.from(categories, ([url, name]) => [name, url]),
      ],
    },
    {
      title: "Help",
      links: [
        ["Contact", "/contact"],
        ["FAQs", "/help-faqs"],
        ["About", "/about"],
      ],
    },
    {
      title: "Policies",
      links: [
        ["Shipping", "/policies/shipping-policy"],
        ["Returns", "/policies/return-policy"],
        ["Privacy", "/policies/privacy-policy"],
        ["Terms", "/policies/terms-and-conditions"],
      ],
    },
  ];

  const toggleMenu = (title: string) => {
    setOpenMenu((prev) => (prev === title ? null : title));
  };

  return (
    <footer id="site-footer" className="mt-section border-t border-border bg-white px-gutter py-8 sm:py-10">
      <nav
        aria-label="Footer"
        className="grid grid-cols-1 sm:grid-cols-3 sm:gap-8"
      >
        {groups.map((group) => {
          const isOpen = openMenu === group.title;
          const menuId = `footer-${group.title.toLowerCase()}`;

          return (
            <div
              key={group.title}
              className="border-b border-border sm:border-none"
            >
              {/* Mobile accordion heading */}
              <h2 className="sm:hidden">
                <button
                  type="button"
                  onClick={() => toggleMenu(group.title)}
                  aria-expanded={isOpen}
                  aria-controls={menuId}
                  className="flex w-full cursor-pointer items-center justify-between py-5 text-left text-[15px] font-normal text-foreground"
                >
                  {group.title}

                  <ChevronDown
                    size={16}
                    strokeWidth={1.4}
                    aria-hidden="true"
                    className="accordion-icon"
                  />
                </button>
              </h2>

              {/* Desktop heading */}
              <h2 className="hidden text-h6 sm:block">
                {group.title}
              </h2>

              {/* Menu links */}
              <div
                id={menuId}
                className="accordion-panel accordion-panel--footer"
                data-open={isOpen ? "" : undefined}
                inert={isMobile && !isOpen}
              >
                <div className="accordion-panel-inner">
                  <ul className="space-y-3 pb-5 sm:mt-3 sm:space-y-2 sm:pb-0">
                    {group.links.map(([name, url]) => (
                      <li key={url}>
                        <Link
                          href={url}
                          onClick={() => setOpenMenu(null)}
                          className="text-small text-muted transition-colors duration-200 hover:text-foreground"
                        >
                          {name}
                        </Link>
                      </li>
                    ))}
                  </ul>
                </div>
              </div>
            </div>
          );
        })}
      </nav>

      {/* Footer bottom */}
      <div className="mt-12 sm:mt-10">
        <p className="text-small">Cash on delivery</p>

        <p className="mt-4 text-caption leading-relaxed text-muted">
          © {new Date().getFullYear()} {STORE.name}. {STORE.address}.
        </p>
      </div>
    </footer>
  );
}
