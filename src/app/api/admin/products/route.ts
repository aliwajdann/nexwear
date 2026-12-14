import { adminCollectionList, readCatalogIndex, storedMemberships } from '@/lib/collectionStore';
import { catalogErrorResponse } from '@/lib/catalogResponse';
import { getAdminFirestore } from '@/lib/firebaseAdmin';
import { isAdminRequest } from '@/lib/requireAdmin';
import { productDetails } from '@/lib/productData';

export async function GET() {
  if (!(await isAdminRequest())) return new Response(null, { status: 403 });
  try {
    const db = getAdminFirestore();
    const index = await readCatalogIndex(db, true);
    const products = index.products.map(doc => ({
      ...productDetails(doc.id, doc.data()),
      ...storedMemberships(doc.data(), index),
    }));
    return Response.json({ products, collections: adminCollectionList(index) });
  } catch (error) {
    return catalogErrorResponse(error);
  }
}
