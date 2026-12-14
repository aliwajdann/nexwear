export type CollectionImage = {
  url: string;
  publicId?: string;
  width?: number;
  height?: number;
};

export type CollectionInput = {
  title: string;
  slug: string;
  description: string;
  image: CollectionImage | null;
  status: 'active' | 'draft';
};

export type StoreCollection = Omit<CollectionInput, 'status'> & {
  id: string;
  status: CollectionInput['status'] | 'deleting';
};

export type SubCollection = { collectionId: string; name: string; slug: string };
export type Memberships = { collectionIds: string[]; subCollections: SubCollection[] };
export type AdminCollection = StoreCollection & { productCount: number };
export type PublicCollection = Omit<StoreCollection, 'status'> & { subCollections: SubCollection[] };

export function slugify(value: string) {
  return value.normalize('NFKD').toLowerCase().replace(/\p{M}/gu, '')
    .replace(/[^a-z0-9]+/g, '-').slice(0, 100).replace(/^-+|-+$/g, '');
}

export function collectionUrl(slug: string, subSlug?: string) {
  return `/collections/${encodeURIComponent(slug)}${subSlug ? `/${encodeURIComponent(subSlug)}` : ''}`;
}

export function isDocumentId(value: unknown): value is string {
  return typeof value === 'string' && /^[\w-]{1,128}$/.test(value) && !/^__.*__$/.test(value);
}

export function membershipIds(value: unknown): string[] {
  return Array.isArray(value) ? [...new Set(value.filter(isDocumentId))] : [];
}

export function membershipSubCollections(value: unknown, ids: string[]): SubCollection[] {
  if (!Array.isArray(value)) return [];
  const result = new Map<string, SubCollection>();
  for (const item of value) {
    if (!item || !ids.includes(item.collectionId) || typeof item.name !== 'string' ||
      typeof item.slug !== 'string' || !item.name.trim() || !item.slug.trim()) continue;
    result.set(item.collectionId, { collectionId: item.collectionId, name: item.name.trim(), slug: item.slug.trim() });
  }
  return [...result.values()];
}

export function sameMemberships(left: Memberships, right: Memberships) {
  return left.collectionIds.length === right.collectionIds.length &&
    left.collectionIds.every(id => right.collectionIds.includes(id)) &&
    left.subCollections.length === right.subCollections.length &&
    left.subCollections.every(sub => right.subCollections.some(other =>
      sub.collectionId === other.collectionId && sub.name === other.name && sub.slug === other.slug));
}
