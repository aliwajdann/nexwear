import { getPublicCatalog } from '@/lib/storefrontCatalog';

export async function GET() {
  try {
    return Response.json(await getPublicCatalog());
  } catch (error) {
    console.error('Storefront catalog could not be loaded', error);
    return Response.json({ error: 'The catalog could not be loaded.' }, { status: 503 });
  }
}
