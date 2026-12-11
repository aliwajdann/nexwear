'use client';
import { useEffect, useState, useRef } from 'react';
import { collection, getDocs, query, where } from 'firebase/firestore';
import { db } from '@/lib/firebase';
import { isLaunchProduct } from '@/lib/catalog';
import ProductCard from './ProductCard';
import { ChevronLeft, ChevronRight } from 'lucide-react';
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
  const [showArrows, setShowArrows] = useState(false);
  const [canScrollLeft, setCanScrollLeft] = useState(false);
  const [canScrollRight, setCanScrollRight] = useState(false);
  const scrollContainerRef = useRef<HTMLDivElement>(null);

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

  const checkScrollButtons = () => {
    if (scrollContainerRef.current) {
      const { scrollLeft, scrollWidth, clientWidth } = scrollContainerRef.current;
      setCanScrollLeft(scrollLeft > 0);
      setCanScrollRight(scrollLeft < scrollWidth - clientWidth);
    }
  };

  useEffect(() => {
    checkScrollButtons();
    const handleScroll = () => checkScrollButtons();

    if (scrollContainerRef.current) {
      scrollContainerRef.current.addEventListener('scroll', handleScroll);
      return () => {
        scrollContainerRef.current?.removeEventListener('scroll', handleScroll);
      };
    }
  }, [products]);

  const scrollLeft = () => {
    if (scrollContainerRef.current) {
      const container = scrollContainerRef.current;
      const cardWidth = container.children[0]?.clientWidth || 0;
      const gap = 12; // gap between cards
      const scrollAmount = cardWidth + gap;

      container.scrollBy({
        left: -scrollAmount,
        behavior: 'smooth'
      });
    }
  };

  const scrollRight = () => {
    if (scrollContainerRef.current) {
      const container = scrollContainerRef.current;
      const cardWidth = container.children[0]?.clientWidth || 0;
      const gap = 12; // gap between cards
      const scrollAmount = cardWidth + gap;

      container.scrollBy({
        left: scrollAmount,
        behavior: 'smooth'
      });
    }
  };

  if (loading || products.length === 0) return null;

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

      <div
        className="w-full relative"
        onMouseEnter={() => setShowArrows(true)}
        onMouseLeave={() => setShowArrows(false)}
      >
        {/* Navigation Arrows */}
        <div className={`hidden md:block transition-opacity duration-300 ${showArrows ? 'opacity-100' : 'opacity-0'}`}>
          <button
            onClick={scrollLeft}
            disabled={!canScrollLeft}
            className={`absolute left-2 top-1/2 -translate-y-1/2 z-50 bg-surface shadow-lg rounded-full px-4 py-0.5 border border-border hover:bg-background transition-all duration-200 ${!canScrollLeft ? 'opacity-50 cursor-not-allowed' : 'hover:shadow-xl'
              }`}
          >
            <ChevronLeft className="w-5 h-5 text-muted" />
          </button>

          <button
            onClick={scrollRight}
            disabled={!canScrollRight}
            className={`absolute right-2 top-1/2 -translate-y-1/2 z-50 bg-surface shadow-lg rounded-full px-4 py-0.5 border border-border hover:bg-background transition-all duration-200 ${!canScrollRight ? 'opacity-50 cursor-not-allowed' : 'hover:shadow-xl'
              }`}
          >
            <ChevronRight className="w-5 h-5 text-muted" />
          </button>
        </div>

        {/* Products Container */}
        <div
          ref={scrollContainerRef}
          className="flex overflow-x-auto gap-2 md:gap-3 pt-2 pb-4 scroll-smooth custom-scrollbar"
        >
          {products.map((product) => (
            <div
              key={product.id}
              className="md:block hidden relative flex-none w-1/2 md:w-[calc(33.333%-8px)] lg:w-[calc(25%-9px)]"
            >
              <CustomProductCard
                product={{
                  id: product.id,
                  name: "",
                  price: 0,
                  optionSource: product,
                  images: product.media,
                  href: `/products/${product.id}`,
                  description: product.description
                }}
              />
            </div>
          ))}

          {products.map((product) => (
            <div
              key={product.id}
              className="md:hidden block relative flex-none w-1/2 md:w-[calc(33.333%-8px)] lg:w-[calc(25%-9px)]"
            >
              <ProductCard
                product={{
                  id: product.id,
                  title: product.title,
                  price: product.price,
                  optionSource: product,
                  images: product.media,
                  href: `/products/${product.id}`,
                  description: product.description
                }}
              />
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
