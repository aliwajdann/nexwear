'use client';

import { useEffect, useState } from 'react';
import { useParams } from 'next/navigation';
import { doc, getDoc, collection, getDocs } from 'firebase/firestore';
import { readOptions, includeOptionImages, type ProductOption, type OptionValue } from '@/lib/productOptions';
import type { CartItem, CartOption } from '@/redux/cartSlice';
import { db } from '@/lib/firebase';
import { isLaunchProduct } from '@/lib/catalog';

import CartActivityToast from '@/components/CartActivityToast';
import ProductMedia from '@/components/productPage/ProductMedia';
import ProductInfo from '@/components/productPage/ProductInfo';
import ProductDetails from '@/components/productPage/ProductDetails';
import RelatedProducts from '@/components/productPage/RelatedProducts';
import Reviews from '@/components/productPage/ReviewsSection';
import ReviewSlider from '@/components/productPage/ReviewsSlider';
import StickyATB from '@/components/productPage/StickyAtb';

interface MediaType {
  type: 'image' | 'video';
  url: string;
}

interface ColorVariant {
  colorCode: string;
  colorName: string;
  swatchImage?: string;
  images?: MediaType[];
}

interface VariantsType {
  sizes: string[];
  colors: ColorVariant[];
}

interface categoryType {
  slug: string,
  name: string,
}
interface subcategoryType {
  slug: string,
  name: string,
}

interface Product {
  id: string;
  title: string;
  price: number;
  category: categoryType;
  originalPrice: number;
  description: string;
  media: MediaType[];
  variants: VariantsType;
  options?: ProductOption[];
  subcategory: subcategoryType;
  productCode: string;
  features: string[]
}

export default function ProductPage() {
  const params = useParams();
  const id = params?.id as string;

  const [product, setProduct] = useState<Product | null>(null);
  const [loading, setLoading] = useState(true);
  const [reviewsCount, setReviewsCount] = useState<number>(0);

  // fetch product details
  useEffect(() => {
    if (!id) return;

    let cancelled = false;
    const fetchProduct = async () => {
      try {
        const docRef = doc(db, 'products', id);
        const docSnap = await getDoc(docRef);

        if (cancelled) return;
        if (docSnap.exists() && isLaunchProduct(docSnap.data())) {
          const data = docSnap.data();
          setProduct({ ...data, id: docSnap.id } as Product);
        } else {
          console.error('❌ Product not found');
        }
      } catch (err) {
        console.error('❌ Error fetching product:', err);
      } finally {
        if (!cancelled) setLoading(false);
      }
    };

    fetchProduct();
    return () => { cancelled = true; };
  }, [id]);

  // fetch reviews count
  useEffect(() => {
    if (!id) return;

    const fetchReviewsCount = async () => {
      try {
        const reviewsRef = collection(db, "products", id, "reviews");
        const reviewsSnap = await getDocs(reviewsRef);
        setReviewsCount(reviewsSnap.size);
      } catch (err) {
        console.error("❌ Error fetching reviews:", err);
      }
    };

    fetchReviewsCount();
  }, [id]);

  if (loading || !product || product.id !== id) {
    return (
      <div className="flex items-center justify-center h-screen">
        <div className="w-10 h-10 border-4 border-brand border-t-transparent rounded-full animate-spin"></div>
      </div>
    );
  }

  return <ProductView key={product.id} product={product} reviewsCount={reviewsCount} />;
}

type OptionValueChoice = Pick<CartOption, 'optionId' | 'valueId'>;

function ProductView({ product, reviewsCount }: { product: Product; reviewsCount: number }) {
  const [qty, setQty] = useState(1);
  const [choices, setChoices] = useState<OptionValueChoice[]>([]);
  const options = readOptions(product);
  const selectedOptions: CartOption[] = [];
  const imagesByOption = new Map<string, string>();
  for (const option of options) {
    const choice = choices.find(choice => choice.optionId === option.id);
    const value = option.values.find(value => value.id === choice?.valueId) ?? option.values[0];
    if (!value) continue;
    selectedOptions.push({ optionId: option.id, valueId: value.id, name: option.name, value: value.label });
    if (value.image) imagesByOption.set(option.id, value.image);
  }
  const imageUrl = choices.map(choice => imagesByOption.get(choice.optionId)).find(Boolean)
    ?? imagesByOption.values().next().value;
  const media = (product.media ?? []).map(item => typeof item === 'string' ? { type: 'image' as const, url: item } : item);
  const gallery = includeOptionImages(media, options);
  const thumbnail = gallery.find(image => image.url === imageUrl) ?? gallery.find(image => image.type === 'image');
  const cartItem: CartItem = {
    id: product.id, title: product.title, price: product.price, quantity: qty,
    media: thumbnail ? [thumbnail] : [], selectedOptions,
  };
  const onSelect = (option: ProductOption, value: OptionValue) => {
    setChoices(previous => [{ optionId: option.id, valueId: value.id }, ...previous.filter(choice => choice.optionId !== option.id)]);
  };

  return (
    <>
      <div className="w-full pt-[var(--header-height,6rem)]">
        <p className="px-gutter py-3 text-body font-medium text-foreground">
          Women - {product.category?.name} - {product.subcategory?.name}
        </p>
        <CartActivityToast productTitle={product.title} />
        <StickyATB product={cartItem} />

        <div className="grid grid-cols-1 md:grid-cols-[60%_auto] mt-1 md:mt-4">
          <ProductMedia media={gallery} imageUrl={imageUrl} selection={choices} />
          <ProductInfo
            product={cartItem}
            options={options}
            reviewsCount={reviewsCount}
            originalprice={product.originalPrice}
            onSelect={onSelect}
            setQty={setQty}
          />
        </div>
      </div>

      <ProductDetails productdetails={product} />
      <ReviewSlider productId={product.id} />
      <Reviews productId={product.id} />
      <RelatedProducts category={product.category?.slug} currentProductId={product.id} />
    </>
  );
}
