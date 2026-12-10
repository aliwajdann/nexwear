'use client';

import { addToCart, type CartItem } from '@/redux/cartSlice';
import { useDispatch } from "react-redux";
import { toggle } from "@/redux/drawerSlice";
import { logCartActivity } from "@/lib/cartActivity";

export default function Ppatc({ product }: { product: CartItem }) {
  const dispatch = useDispatch();

  const handleAddToCart = (e: React.MouseEvent) => {
    e.stopPropagation();
    dispatch(toggle());

    dispatch(addToCart(product));

    logCartActivity(product.title); // ✅ Track add to cart
  };

  return (
    <button
      type="button"
      onClick={handleAddToCart}
      className="inline-block px-6 py-2 bg-brand text-inverse text-small font-medium text-center hover:bg-brand-hover transition-colors"
    >
      Add to shopping bag
    </button>
  );
}
