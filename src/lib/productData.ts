import type { Memberships } from './collections';
import type { OptionSource } from './productOptions';

export type ProductMedia = { type: 'image' | 'video'; url: string; publicId?: string; width?: number; height?: number };
export type StoreProduct = Memberships & OptionSource & {
  id: string;
  title: string;
  price: number;
  originalPrice?: number;
  description: string;
  media: ProductMedia[];
  productCode: string;
  features: string[];
  tags: string[];
};

export function productDetails(id: string, data: Record<string, unknown>): Omit<StoreProduct, keyof Memberships> {
  const product = data as Partial<StoreProduct>;
  const media = (Array.isArray(data.media) ? data.media : []) as (ProductMedia | string)[];
  return {
    id, title: product.title || '', price: product.price ?? 0,
    originalPrice: product.originalPrice ?? undefined,
    description: product.description || '', productCode: product.productCode || '',
    media: media.map((item): ProductMedia => typeof item === 'string' ? { type: 'image', url: item } : item)
      .filter(item => typeof item?.url === 'string'),
    options: product.options, variants: product.variants,
    features: Array.isArray(product.features) ? product.features : [],
    tags: Array.isArray(product.tags) ? product.tags : [],
  };
}
