'use client';

import ProductSlider from './ProductSlider';
import ProductCard from './ProductCard';
import useProducts from '@/hooks/useProducts';

export default function ProductsSection() {
  const { products, loading } = useProducts();

  if (!loading && products.length === 0) return null;

  // Calculate discount percentage
  const getDiscount = (price: number, originalPrice?: number) => {
    if (!originalPrice || originalPrice <= price) return null;
    return Math.round(((originalPrice - price) / originalPrice) * 100);
  };

  return (
    <section id="productpage-related-products-section" className="px-2 md:px-4 py-10 min-h-screen bg-light dark:bg-dark transition-colors duration-500">
      <div className="mx-auto md:w-4/5">
        <h2 className="text-2xl md:text-3xl font-bold mb-6 text-gray-800 dark:text-primary-dark">
          Related Products
        </h2>
      </div>
      <ProductSlider label="Related Products" loading={loading}>
        {products.map(product => (
          <div key={product.id} className="relative">
            {product.originalPrice && (
              <div className="absolute top-0 left-0 bg-red-500 text-white text-xs font-semibold px-3 py-1 z-10">
                -{getDiscount(product.price, product.originalPrice)}%
              </div>
            )}
            <ProductCard
              product={{
                id: product.id,
                title: product.title,
                price: product.price,
                originalprice: product.originalPrice,
                optionSource: product,
                images: product.media,
                href: `/products/${product.id}`,
                description: product.description,
              }}
            />
          </div>
        ))}
      </ProductSlider>
    </section>
  );
}
