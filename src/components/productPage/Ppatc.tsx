'use client';

import { addToCart } from '@/redux/cartSlice';
import { useDispatch } from "react-redux";
import { toggle } from "@/redux/drawerSlice";
import { logCartActivity } from "@/lib/cartActivity";

interface MediaType {
  type: string;
  url: string;
}

interface ProductInfoProps {
  id: string;
  title: string;
  price: number;
  description: string;
  media: MediaType[];
  quantity: number;
  selectedColor?: string;
  selectedSize?: string;
}

interface Product {
  product: ProductInfoProps;
}

function Ppatc({ product }: Product) {
  const dispatch = useDispatch();

  const handleAddToCart = (e: React.MouseEvent) => {
    e.stopPropagation();
    dispatch(toggle());

    dispatch(addToCart({
      id: product.id,
      title: product.title,
      price: product.price,
      media: product.media.map((m) => ({
        url: m.url,
        type: m.type || "image",
      })),
      quantity: product.quantity,
      selectedColor: product.selectedColor ?? undefined,
      selectedSize: product.selectedSize ?? undefined,
    }));

    logCartActivity(product.title); // ✅ Track add to cart
  };

  return (
    <button
      type="button"
      id="main-atb"
      onClick={handleAddToCart}
      className="inline-block px-6 py-2 bg-brand text-inverse text-small font-medium text-center hover:bg-brand-hover transition-colors"
    >
      Add to shopping bag
    </button>
  );
}

export default Ppatc;