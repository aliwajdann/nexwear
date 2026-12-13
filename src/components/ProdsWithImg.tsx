'use client';
import { useEffect, useState } from 'react';
import { collection, getDocs, query, where } from 'firebase/firestore';
import { db } from '@/lib/firebase';
import { isLaunchProduct } from '@/lib/catalog';
import ProductCard from './ProductCard';
import ProductSlider from '@/components/ProductSlider';
import CustomProductCard from './CustomProductCard';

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
}

interface SubcategorySliderProps {
  category: string;
  subcategory: string;
  title?: string;
  linktext?: string
  buttonlink?: string
  tagline?: string
}

export default function ProdsWithImg({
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
      {/* Heading (desktop only) */}
      <div className="md:block hidden">
        <div
          className={`flex items-start justify-center flex-col mb-heading ${tagline ? 'gap-0' : 'gap-3'
            }`}
        >
          <h2 className="capitalize">{title}</h2>
          {tagline && <p className="text-body mb-6">{tagline}</p>}
          <a href={buttonlink} className="text-small text-foreground underline font-medium">
            {linktext}
          </a>
        </div>
      </div>

      <ProductSlider label={title || category + " products"} loading={loading} className="product-slider--image-only-desktop">
        {products.map(product => (
          <div key={product.id}>
            <div className="product-slider-image-card">
              <CustomProductCard
                product={{
                  id: product.id,
                  name: "",
                  price: 0,
                  optionSource: product,
                  images: product.media,
                  href: `/products/${product.id}`,
                  description: product.description,
                }}
              />
            </div>
            <div className="product-slider-mobile-card">
              <ProductCard
                product={{
                  id: product.id,
                  title: product.title,
                  price: product.price,
                  optionSource: product,
                  images: product.media,
                  href: `/products/${product.id}`,
                  description: product.description,
                }}
              />
            </div>
          </div>
        ))}
      </ProductSlider>
    </section>
  );
}
