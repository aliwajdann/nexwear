"use client";
import { useEffect, useState } from "react";
import { collection, getDocs, query, where } from "firebase/firestore";
import { db } from "@/lib/firebase";
import { isLaunchProduct } from "@/lib/catalog";
import ProductCard from "@/components/ProductCard";
import ProductSlider from '@/components/ProductSlider';

interface Product {
  id: string;
  title: string;
  price: number;
  originalPrice: number;
  media: { url: string; type: string }[];
  variants: {
    colors: string[];
    sizes: string[];
  };
  category: { name: string; slug: string };
  subcategory: { name: string; slug: string };
  description: string;
  tags?: string[];
}

interface RelatedProductsProps {
  category: string;
  currentProductId: string;
}

export default function RelatedProducts({
  category,
  currentProductId,
}: RelatedProductsProps) {
  const [products, setProducts] = useState<Product[]>([]);
  const [loading, setLoading] = useState(true);
  useEffect(() => {
    const fetchProducts = async () => {
      try {
        const q = query(
          collection(db, "products"),
          where("category.slug", "==", category)
        );
        const snapshot = await getDocs(q);
        const productsData = snapshot.docs.filter(doc => isLaunchProduct(doc.data()))
          .map((doc) => ({
            id: doc.id,
            ...doc.data(),
          }))
          .filter((p) => p.id !== currentProductId) as Product[]; // exclude current product

        setProducts(productsData);
      } catch (error) {
        console.error("❌ Failed to fetch related products:", error);
      } finally {
        setLoading(false);
      }
    };
    fetchProducts();
  }, [category, currentProductId]);

  if (!loading && products.length === 0) return null;

  return (
    <section className="w-full flex flex-col items-center pt-section">
      <div className="flex items-center flex-col gap-2 md:gap-4 mb-heading">
        <h2 className="text-h3 capitalize">You may also like</h2>
      </div>

      <ProductSlider label="You may also like" loading={loading} className="pl-gutter product-slider--with-tags">
        {products.map(product => (
          <ProductCard
            key={product.id}
            product={{
              id: product.id,
              title: product.title,
              price: product.price,
              originalprice: product.originalPrice,
              optionSource: product,
              images: product.media,
              href: `/products/${product.id}`,
              description: product.description,
              category: product.category,
              subcategory: product.subcategory,
              tags: product.tags,
            }}
          />
        ))}
      </ProductSlider>
    </section>
  );
}
