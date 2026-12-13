'use client';
import { useEffect, useState } from 'react';
import { collection, getDocs, query, where } from 'firebase/firestore';
import { db } from '@/lib/firebase';
import { isLaunchProduct } from '@/lib/catalog';
import ProductCard from './ProductCard';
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

interface SubcategorySliderProps {
  category: string;
  subcategory: string;
  title?: string;
  linktext?: string
  buttonlink?: string
  tagline?: string
}

export default function ProductsWithoutPrices({
  category,
  subcategory,
  title,
  linktext,
  buttonlink,
  tagline,
}: SubcategorySliderProps) {
  const [products, setProducts] = useState<Product[]>([]);
  const [loading, setLoading] = useState(true);
  useEffect(() => {
    const fetchProducts = async () => {
      try {
        const q = query(
          collection(db, 'products'),
          where('category.slug', '==', category),
          //   where('subcategory.slug', '==', subcategory)
        );
        const snapshot = await getDocs(q);
        const productsData = snapshot.docs.filter(doc => isLaunchProduct(doc.data())).map((doc) => ({
          id: doc.id,
          ...doc.data(),
        })) as Product[];
        setProducts(productsData);
      } catch (error) {
        console.error('❌ Failed to fetch products:', error);
      } finally {
        setLoading(false);
      }
    };
    fetchProducts();
  }, [category, subcategory]);

  if (!loading && products.length === 0) return null;

  return (
    <section className="w-full pt-heading md:pt-0 flex flex-col items-start pl-gutter">
      {/* Desktop heading */}
      {(title || tagline || linktext) && (
        <div className="hidden md:flex flex-col items-start gap-4 mb-heading">
          {title && <h2 className="capitalize">{title}</h2>}
          {tagline && <p className="text-body">{tagline}</p>}
          {linktext && (
            <a href={buttonlink} className="text-small text-foreground underline font-medium">
              {linktext}
            </a>
          )}
        </div>
      )}

      <ProductSlider label={title || category + " products"} loading={loading} className="product-slider--with-tags">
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
