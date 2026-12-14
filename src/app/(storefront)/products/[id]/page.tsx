import { notFound } from 'next/navigation';
import ProductView from '@/components/productPage/ProductView';
import { getPublicProduct } from '@/lib/storefrontCatalog';

export const dynamic = 'force-dynamic';

export default async function ProductPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  if (!id || id.includes('/') || id === '.' || id === '..') notFound();
  const product = await getPublicProduct(id);
  if (!product) notFound();
  return <ProductView key={id} product={product} />;
}
