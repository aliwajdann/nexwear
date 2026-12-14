import CollectionPage, { collectionMetadata } from '@/components/CollectionPage';

export const dynamic = 'force-dynamic';
type Props = { params: Promise<{ slug: string }> };

export async function generateMetadata({ params }: Props) {
  return collectionMetadata((await params).slug);
}

export default async function Page({ params }: Props) {
  return <CollectionPage slug={(await params).slug} />;
}
