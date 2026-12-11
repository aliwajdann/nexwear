"use client";
import Link from "next/link";
import useProducts from "@/hooks/useProducts";
import { STORE } from "@/lib/storeInfo";

export default function Footer() {
  const { products } = useProducts();
  const categories = new Map<string, string>();
  for (const product of products) {
    if (product.category?.slug && product.subcategory?.slug && product.subcategory.name) {
      categories.set(`/category/${product.category.slug}/${product.subcategory.slug}`, product.subcategory.name);
    }
  }
  const groups = [
    { title: "Shop", links: [["All jewelry", "/products"], ...Array.from(categories, ([url, name]) => [name, url])] },
    { title: "Help", links: [["Contact", "/contact"], ["FAQs", "/help-faqs"], ["About", "/about"]] },
    { title: "Policies", links: [["Shipping", "/policies/shipping-policy"], ["Returns", "/policies/return-policy"], ["Privacy", "/policies/privacy-policy"], ["Terms", "/policies/terms-and-conditions"]] },
  ];
  return <footer className="mt-section border-t border-border px-gutter py-10">
    <nav aria-label="Footer" className="grid gap-8 sm:grid-cols-3">
      {groups.map(group => <div key={group.title}><h2 className="text-h6">{group.title}</h2>
        <ul className="mt-3 space-y-2">{group.links.map(([name, url]) => <li key={url}><Link className="text-small text-muted hover:text-foreground" href={url}>{name}</Link></li>)}</ul>
      </div>)}
    </nav>
    <p className="mt-10 text-small">Cash on delivery</p>
    <p className="mt-4 text-caption text-muted">© {new Date().getFullYear()} {STORE.name}. {STORE.address}.</p>
  </footer>;
}
