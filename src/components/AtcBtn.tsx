import { addToCart } from '@/redux/cartSlice';
import {  useDispatch } from "react-redux";
import { toggle } from "@/redux/drawerSlice";
import { Plus } from 'lucide-react';
interface MediaType {
  type: string;
  url: string;
}

interface ProductInfoProps {
  id: string;
  name: string;
  price: number;
  description: string;
  media: MediaType[],
  quantity: number
}
interface Product {
    chooseOptions?: () => void;
    product: ProductInfoProps
}

function AtcBtn({ product, chooseOptions }: Product) {
  const dispatch = useDispatch();

  const handleAddToCart = (event: React.MouseEvent<HTMLButtonElement>) => {
    event.stopPropagation();
    if (chooseOptions) return chooseOptions();
    dispatch(toggle());
    dispatch(addToCart({
      id: product.id,
      title: product.name,
      price: product.price,
      media: product.media.map(item => ({ ...item, type: item.type || 'image' })),
      quantity: product.quantity,
    }));
  };

  return (
    <button type="button" aria-label={chooseOptions ? 'Choose product options' : 'Add to shopping bag'}
      className="z-30 absolute bottom-2.5 right-2.5 bg-white text-gray-600 p-1 rounded-full font-semibold text-sm transition-all duration-300 hover:shadow-lg hover:scale-[1.02] active:scale-[0.98]"
      onClick={handleAddToCart}>
      <Plus className="w-3.5 h-3.5" />
    </button>
  );
}

export default AtcBtn
