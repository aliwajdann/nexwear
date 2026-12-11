'use client';

import { useEffect, useState } from 'react';
import { useParams } from 'next/navigation';
import { collection, getDocs, query, where } from 'firebase/firestore';
import { db } from '@/lib/firebase';
import ProductCard from '@/components/ProductCard';
import { isLaunchProduct } from '@/lib/catalog';

// Mobile matches the card's `px-2` info inset; desktop uses the page gutter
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
  const subcategory = params.subcategorySlug as string;

  const [products, setProducts] = useState<Product[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!category || !subcategory) return;

    const fetchProducts = async () => {
      try {
        const q = query(
          collection(db, 'products'),
          where('category.slug', '==', category),
          where('subcategory.slug', '==', subcategory)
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
  }, [category, subcategory]);

  if (loading) {
    return (
      <section className="mt-24 md:mt-30 min-h-screen flex items-center justify-center">
        <p className="text-lead font-medium text-muted">Loading products...</p>
      </section>
    );
  }

  // Use the real subcategory name from the data, fall back to the slug
  const title = products[0]?.subcategory?.name || subcategory.replace(/-/g, ' ');

  return (
    <section className="min-h-screen mt-24 md:mt-30">
      {/* Title */}
      <div className={`${PAD} py-4`}>
        <h1 className="text-h4 capitalize">{title}</h1>
      </div>

      {/* Grid: no side padding on mobile so images touch the edges */}
      <div className="relative z-0 md:px-gutter">
        {products.length === 0 ? (
          <p className={`${PAD} py-10 text-small text-muted`}>
            No products found in this subcategory.
          </p>
        ) : (
          <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-x-2 gap-y-8 md:gap-x-3 md:gap-y-10">
            {products.map((product) => (
              <ProductCard
                key={product.id}
                edgeToEdge
                product={{
                  id: product.id,
                  title: product.title,
                  price: product.price,
                  originalprice: product.originalPrice,
                  optionSource: product,
                  images: product.media || [],
                  href: `/products/${product.id}`,
                  description: product.description,
                  category: product.category,
                  subcategory: product.subcategory,
                  tags: product.tags,
                }}
              />
            ))}
          </div>
        )}
      </div>
    </section>
  );
}
