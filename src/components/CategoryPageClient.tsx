'use client';

import ProductGrid, { type ProductGridItem } from '@/components/ProductGrid';

const PAD = 'px-2 md:px-8';

export default function CategoryPageClient({
  category,
  products,
}: {
  category: string;
  products: ProductGridItem[];
}) {
  return (
    <section className="min-h-screen pb-12">
      {/* Title */}
      <div className={`${PAD} py-4`}>
        <h1 className="text-[20px] md:text-[28px] font-medium capitalize text-black">
          {category.replace(/-/g, ' ')}
        </h1>
      </div>

      <div className="relative z-0 md:px-8">
        <ProductGrid
          products={products}
          emptyState={(
            <p className={`${PAD} py-10 text-gray-500`}>
              No products found in this category.
            </p>
          )}
        />
      </div>
    </section>
  );
}
