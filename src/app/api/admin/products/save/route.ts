import { saveCatalogProduct, validateMemberships } from '@/lib/collectionStore';
import { isDocumentId } from '@/lib/collections';
import { catalogErrorResponse } from '@/lib/catalogResponse';
import { getAdminFirestore } from '@/lib/firebaseAdmin';
import { isAdminRequest } from '@/lib/requireAdmin';

export async function POST(request: Request) {
  if (!(await isAdminRequest())) return new Response(null, { status: 403 });
  const body = await request.json().catch(() => null);
  if (!isDocumentId(body?.id) || !['create', 'update'].includes(body.action) ||
    !body.product || typeof body.product !== 'object' || Array.isArray(body.product)) {
    return Response.json({ error: 'Invalid product.' }, { status: 400 });
  }
  try {
    const expected = body.action === 'update' ? validateMemberships(body.expected) : undefined;
    return Response.json(await saveCatalogProduct(getAdminFirestore(), body.id, body.product, body.action === 'create', expected));
  } catch (error) {
    return catalogErrorResponse(error);
  }
}
