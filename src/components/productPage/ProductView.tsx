'use client';

import { useEffect, useState } from 'react';
import { collection, getDocs } from 'firebase/firestore';
import { readOptions, includeOptionImages, type ProductOption, type OptionValue } from '@/lib/productOptions';
import type { CartItem, CartOption } from '@/redux/cartSlice';
import { db } from '@/lib/firebase';
import type { StoreProduct } from '@/lib/productData';
import useProducts from '@/hooks/useProducts';
import Link from 'next/link';
import { collectionUrl, type Memberships } from '@/lib/collections';

import CartActivityToast from '@/components/CartActivityToast';
import ProductMedia from '@/components/productPage/ProductMedia';
import ProductInfo from '@/components/productPage/ProductInfo';
import ProductDetails from '@/components/productPage/ProductDetails';
import RelatedProducts from '@/components/productPage/RelatedProducts';
import Reviews from '@/components/productPage/ReviewsSection';
import ReviewSlider from '@/components/productPage/ReviewsSlider';
import StickyATB from '@/components/productPage/StickyAtb';

type OptionValueChoice = Pick<CartOption, 'optionId' | 'valueId'>;

export default function ProductView({ product }: { product: Omit<StoreProduct, keyof Memberships> }) {
  const [reviewsCount, setReviewsCount] = useState(0);
  useEffect(() => {
    let current = true;
    getDocs(collection(db, 'products', product.id, 'reviews')).then(snapshot => {
      if (current) setReviewsCount(snapshot.size);
    }).catch(error => console.error('Error fetching reviews:', error));
    return () => { current = false; };
  }, [product.id]);
  const { products, collections } = useProducts();
  const memberships = products.find(item => item.id === product.id);
  const primary = collections.find(entry => entry.id === memberships?.collectionIds[0]);
  const sub = memberships?.subCollections.find(item => item.collectionId === primary?.id);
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
  const gallery = includeOptionImages(product.media, options);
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
      <div className="w-full">
        <nav aria-label="Breadcrumb" className="flex flex-wrap gap-2 px-gutter pb-3 text-small md:px-3">
          <Link href="/products" className="hover:underline">All jewelry</Link>
          {primary && <><span aria-hidden>/</span><Link href={collectionUrl(primary.slug)} className="hover:underline">{primary.title}</Link></>}
          {primary && sub && <><span aria-hidden>/</span><Link href={collectionUrl(primary.slug, sub.slug)} className="hover:underline">{sub.name}</Link></>}
        </nav>
        <CartActivityToast productTitle={product.title} />
        <StickyATB product={cartItem} />

        <div className="grid grid-cols-1 md:grid-cols-[60%_auto]  ">
          <ProductMedia media={gallery} imageUrl={imageUrl} selection={choices} />
          <ProductInfo
            product={cartItem}
            options={options}
            reviewsCount={reviewsCount}
            originalprice={product.originalPrice ?? 0}
            onSelect={onSelect}
            setQty={setQty}
          />
        </div>
      </div>

      <ProductDetails productdetails={product} />
      <ReviewSlider productId={product.id} />
      <Reviews productId={product.id} />
      <RelatedProducts currentProductId={product.id} />
    </>
  );
}
