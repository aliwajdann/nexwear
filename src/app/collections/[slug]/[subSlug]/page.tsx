import CollectionPage, { collectionMetadata } from '@/components/CollectionPage';

export const dynamic = 'force-dynamic';
type Props = { params: Promise<{ slug: string; subSlug: string }> };

export async function generateMetadata({ params }: Props) {
  const { slug, subSlug } = await params;
  return collectionMetadata(slug, subSlug);
}

export default async function Page({ params }: Props) {
  return <CollectionPage {...await params} />;
}
