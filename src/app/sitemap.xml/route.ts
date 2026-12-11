import { NextResponse } from "next/server";
import { db } from "@/lib/firebase";
import { collection, getDocs } from "firebase/firestore";
import { isLaunchProduct } from "@/lib/catalog";

export async function GET() {
  const base = "https://www.zellm.shop";
  const snapshot = await getDocs(collection(db, "products"));
  const products = snapshot.docs.filter(doc => isLaunchProduct(doc.data()));
  const categories = new Set(products.flatMap(doc => {
    const data = doc.data();
    if (!data.category?.slug || !data.subcategory?.slug) return [];
    return [`/category/${encodeURIComponent(data.category.slug)}/${encodeURIComponent(data.subcategory.slug)}`];
  }));
  const paths = ["/", "/products", "/about", "/contact", "/help-faqs",
    "/policies/shipping-policy", "/policies/return-policy", "/policies/privacy-policy", "/policies/terms-and-conditions",
    ...categories, ...products.map(doc => `/products/${encodeURIComponent(doc.id)}`)];
  return new NextResponse(`<?xml version="1.0" encoding="UTF-8"?><urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">${paths.map(path => `<url><loc>${base}${path}</loc></url>`).join("")}</urlset>`, {
    headers: { "Content-Type": "application/xml" },
  });
}
