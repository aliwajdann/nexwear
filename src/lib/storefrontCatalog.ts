import 'server-only';
import { cache } from 'react';
import { isStorefrontProduct } from './catalog';
import { productsInCollection, readCatalogIndex, resolveCollectionSlug, resolveMemberships } from './collectionStore';
import { type PublicCollection, type SubCollection } from './collections';
import { getAdminFirestore } from './firebaseAdmin';
import { isLaunchCollection, readLegacyMembership } from './legacyCollections';
import { productDetails, type StoreProduct } from './productData';

type Index = Awaited<ReturnType<typeof readCatalogIndex>>;
export type PublicCatalog = { collections: PublicCollection[]; products: StoreProduct[]; featuredCollectionId?: string };

const getIndex = cache(() => readCatalogIndex());

function needsLegacyVisibilityCheck(data: Record<string, unknown>) {
  const { parent } = readLegacyMembership(data);
  return parent && !isLaunchCollection(parent.slug);
}

function isPublic(data: Record<string, unknown>, index: Index) {
  return isStorefrontProduct(data) && (!needsLegacyVisibilityCheck(data) ||
    resolveMemberships(data, index).collectionIds.some(id => index.byId.get(id)?.status === 'active'));
}

export async function getPublicProduct(id: string) {
  const doc = await getAdminFirestore().collection('products').doc(id).get();
  const data = doc.data();
  if (!data || !isStorefrontProduct(data)) return null;
  if (needsLegacyVisibilityCheck(data) && !isPublic(data, await getIndex())) return null;
  return productDetails(doc.id, data);
}

function publicProduct(id: string, data: Record<string, unknown>, index: Index): StoreProduct {
  const resolved = resolveMemberships(data, index);
  const collectionIds = resolved.collectionIds.filter(id => index.byId.get(id)?.status === 'active');
  return {
    ...productDetails(id, data),
    collectionIds,
    subCollections: resolved.subCollections.filter(sub => collectionIds.includes(sub.collectionId)),
  };
}

function publicDirectory(index: Index) {
  const children = new Map<string, Map<string, SubCollection>>();
  const productIds: string[] = [];
  for (const doc of index.products) {
    const data = doc.data();
    if (!isPublic(data, index)) continue;
    productIds.push(doc.id);
    for (const sub of resolveMemberships(data, index).subCollections) {
      if (!children.has(sub.collectionId)) children.set(sub.collectionId, new Map());
      const entries = children.get(sub.collectionId)!;
      if (!entries.has(sub.slug)) entries.set(sub.slug, sub);
    }
  }
  const collections: PublicCollection[] = [...index.byId.values()]
    .filter(entry => entry.status === 'active')
    .map(({ status: _status, ...entry }) => ({
      ...entry, subCollections: [...(children.get(entry.id)?.values() ?? [])].sort((a, b) => a.name.localeCompare(b.name)),
    })).sort((a, b) => a.title.localeCompare(b.title));
  const featured = resolveCollectionSlug('jewellery', index) || resolveCollectionSlug('jewelry', index);
  const featuredCollectionId = featured?.status === 'active' ? featured.id : collections[0]?.id;
  return { collections, productIds, featuredCollectionId };
}

export const getPublicCollectionDirectory = cache(async () => publicDirectory(await getIndex()));

export async function getPublicCatalog(): Promise<PublicCatalog> {
  const index = await readCatalogIndex(getAdminFirestore(), true);
  const directory = publicDirectory(index);
  const visible = new Set(directory.productIds);
  return {
    collections: directory.collections, featuredCollectionId: directory.featuredCollectionId,
    products: index.products.filter(doc => visible.has(doc.id)).map(doc => publicProduct(doc.id, doc.data(), index)),
  };
}

export const getPublicCollection = cache(async (slug: string) => {
  const [index, directory] = await Promise.all([getIndex(), getPublicCollectionDirectory()]);
  const entry = resolveCollectionSlug(slug, index);
  return directory.collections.find(collection => collection.id === entry?.id);
});

export async function getPublicCollectionProducts(id: string) {
  const index = await getIndex();
  const entry = index.byId.get(id);
  if (entry?.status !== 'active') return [];
  const docs = await productsInCollection(getAdminFirestore(), index, id);
  return docs.filter(doc => isPublic(doc.data(), index)).map(doc => publicProduct(doc.id, doc.data(), index));
}
