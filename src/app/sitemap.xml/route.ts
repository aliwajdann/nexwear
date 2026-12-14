import { collectionUrl } from '@/lib/collections';
import { getPublicCollectionDirectory } from '@/lib/storefrontCatalog';

export const dynamic = 'force-dynamic';

export async function GET() {
  const base = 'https://www.zellm.shop';
  const { collections, productIds } = await getPublicCollectionDirectory();
  const paths = ['/', '/products', '/collections', '/about', '/contact', '/help-faqs',
    '/policies/shipping-policy', '/policies/return-policy', '/policies/privacy-policy', '/policies/terms-and-conditions',
    ...collections.flatMap(entry => [
      collectionUrl(entry.slug),
      ...entry.subCollections.map(sub => collectionUrl(entry.slug, sub.slug)),
    ]),
    ...productIds.map(id => `/products/${encodeURIComponent(id)}`),
  ];
  return new Response(`<?xml version="1.0" encoding="UTF-8"?><urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">${paths.map(path => `<url><loc>${base}${path}</loc></url>`).join('')}</urlset>`, {
    headers: { 'Content-Type': 'application/xml' },
  });
}
