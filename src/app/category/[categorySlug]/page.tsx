'use client';

import { useEffect, useState } from 'react';
import { useParams } from 'next/navigation';
import { collection, getDocs, query, where } from 'firebase/firestore';
import { db } from '@/lib/firebase';
import ProductGrid from '@/components/ProductGrid';
import { isLaunchProduct } from '@/lib/catalog';

const PAD = 'px-2 md:px-gutter';

interface Product {
  id: string;
  title: string;
  price: number;
  originalPrice?: number;
  media: { url: string; type: string }[];
  variants?: { colors: string[]; sizes: string[] };
  category: { name: string; slug: string };
  subcategory: { name: string; slug: string };
  description: string;
  tags?: string[];
}

export default function SubCategoryProductsPage() {
  const params = useParams();
  const category = params.categorySlug as string;

  const [products, setProducts] = useState<Product[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!category) return;

    const fetchProducts = async () => {
      try {
        const q = query(
          collection(db, 'products'),
          where('category.slug', '==', category)
        );
        const snapshot = await getDocs(q);
        const productsData: Product[] = snapshot.docs.filter(doc => isLaunchProduct(doc.data())).map((doc) => {
          const data = doc.data() as Omit<Product, 'id'>;
          return { id: doc.id, ...data };
        });

        setProducts(productsData);
      } catch (err) {
        console.error('❌ Error fetching products:', err);
      } finally {
        setLoading(false);
      }
    };

    fetchProducts();
  }, [category]);

  return (
    <section className="min-h-screen mt-24 md:mt-30">
      {/* Title */}
      <div className={`${PAD} py-4`}>
        <h1 className="text-h4 capitalize">
          {category.replace(/-/g, ' ')} Collection
        </h1>
      </div>

      <div className="relative z-0 md:px-gutter">
        <ProductGrid
          products={products}
          loading={loading}
          emptyState={(
            <p className={`${PAD} py-10 text-small text-muted`}>
              No products found in this category.
            </p>
          )}
        />
      </div>
    </section>
  );
}
