import { createHash } from 'node:crypto';
import { slugify, type StoreCollection } from './collections';

export const legacyProductFields = ['category', 'subcategory'] as const;
export const legacyCollectionPath = 'categories';

export function formerSlug(value: string) {
  const slug = slugify(value);
  if (slug) return slug;
  return value.trim() ? 'legacy-' + createHash('sha256').update(value.trim()).digest('hex').slice(0, 20) : '';
}

function label(value: unknown) {
  const entry = typeof value === 'string' ? { name: value, slug: value } :
    value as { name?: unknown; slug?: unknown } | null;
  const oldSlug = typeof entry?.slug === 'string' ? entry.slug.trim() : '';
  const name = typeof entry?.name === 'string' ? entry.name.trim() : '';
  const slug = formerSlug(oldSlug || name);
  return slug ? { name: name || oldSlug.replace(/-/g, ' '), slug } : null;
}

export function readLegacyMembership(product: Record<string, unknown>) {
  return { parent: label(product.category), child: label(product.subcategory) };
}

export function isLaunchCollection(slug: string) {
  return slug === 'jewellery' || slug === 'jewelry';
}

export function legacyCollection(label: { name: string; slug: string }): StoreCollection {
  return {
    id: 'legacy-' + createHash('sha256').update(label.slug).digest('hex').slice(0, 32),
    title: label.name, slug: label.slug, status: isLaunchCollection(label.slug) ? 'active' : 'draft', description: '', image: null,
  };
}

export function readLegacyCollection(id: string, data: Record<string, unknown>) {
  const entry = label({ name: data.name ?? data.title, slug: data.slug ?? id });
  if (!entry) return null;
  const image = typeof data.image === 'string' ? data.image : typeof data.imageUrl === 'string' ? data.imageUrl : null;
  return {
    ...legacyCollection(entry),
    description: typeof data.description === 'string' ? data.description : '',
    image: image && /^https?:\/\//i.test(image) ? { url: image } : null,
  };
}
