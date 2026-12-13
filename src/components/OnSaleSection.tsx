'use client';
import { useEffect, useId, useState } from 'react';
import { collection, getDocsFromServer } from 'firebase/firestore';
import { db } from '@/lib/firebase';
import { isLaunchProduct } from '@/lib/catalog';
import ProductCard from './ProductCard';
import ProductSlider from './ProductSlider';
import Link from 'next/link';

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

interface OnSaleSectionProps {
  category: string;
  subcategory: string;
  title?: string;
}

export default function OnSaleSection({
  category,
  subcategory,
  title = 'On Sale',
}: OnSaleSectionProps) {
  const [result, setResult] = useState<Product[] | 'error' | null>(null);
  const headingId = useId();
  const loading = result === null;
  const products = Array.isArray(result) ? result : null;
  const message = result === 'error'
    ? 'Sale products couldn’t be loaded. Please try again later.'
    : products?.length === 0 ? 'There are no products on sale right now.' : '';

  useEffect(() => {
    let active = true;
    const fetchProducts = async () => {
      try {
        const snapshot = await getDocsFromServer(collection(db, 'products'));
        const products = snapshot.docs
          .filter(doc => isLaunchProduct(doc.data()))
          .map(doc => ({ id: doc.id, ...doc.data() })) as Product[];
        if (active) setResult(products.filter(product => product.tags?.includes('onsale')));
      } catch (error) {
        if (active) {
          console.error('Failed to load sale products:', error);
          setResult('error');
        }
      }
    };
    fetchProducts();
    return () => { active = false; };
  }, [category, subcategory]);

  return (
    <section className="on-sale w-full flex flex-col items-center pt-section" aria-labelledby={headingId}>
      <div className="flex items-center flex-col gap-2 md:gap-4 mb-heading">
        <h2 id={headingId} className="text-h3 capitalize">{title}</h2>
        <Link href="/products" className="text-small text-foreground underline">
          Shop Now
        </Link>
      </div>

      <ProductSlider label={title} loading={loading} className="pl-gutter" status={message}>
        {products?.map(product => (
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
