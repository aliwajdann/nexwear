import { readCatalogIndex, resolveMemberships, saveCollection, deleteCollection, setCollectionMembership } from '@/lib/collectionStore';
import { isDocumentId } from '@/lib/collections';
import { catalogErrorResponse } from '@/lib/catalogResponse';
import { getAdminFirestore } from '@/lib/firebaseAdmin';
import { isAdminRequest } from '@/lib/requireAdmin';

type Context = { params: Promise<{ id: string }> };

export async function GET(_request: Request, { params }: Context) {
  if (!(await isAdminRequest())) return new Response(null, { status: 403 });
  const { id } = await params;
  if (!isDocumentId(id)) return new Response(null, { status: 400 });
  try {
    const index = await readCatalogIndex();
    const entry = index.byId.get(id);
    if (!entry) return Response.json({ error: 'Collection not found.' }, { status: 404 });
    return Response.json({
      collection: entry,
      products: index.products.map(doc => ({
        id: doc.id, title: doc.get('title') || 'Untitled product', productCode: doc.get('productCode') || '',
        assigned: resolveMemberships(doc.data(), index, true).collectionIds.includes(id),
      })).sort((a, b) => a.title.localeCompare(b.title)),
    });
  } catch (error) {
    return catalogErrorResponse(error);
  }
}

export async function PATCH(request: Request, { params }: Context) {
  if (!(await isAdminRequest())) return new Response(null, { status: 403 });
  const { id } = await params;
  try {
    return Response.json(await saveCollection(getAdminFirestore(), id, await request.json().catch(() => null), false));
  } catch (error) {
    return catalogErrorResponse(error);
  }
}

export async function PUT(request: Request, { params }: Context) {
  if (!(await isAdminRequest())) return new Response(null, { status: 403 });
  const { id } = await params;
  const body = await request.json().catch(() => null);
  if (!isDocumentId(id) || !isDocumentId(body?.productId) || typeof body.assigned !== 'boolean') {
    return Response.json({ error: 'Invalid product assignment.' }, { status: 400 });
  }
  try {
    await setCollectionMembership(getAdminFirestore(), id, body.productId, body.assigned);
    return Response.json({ ok: true });
  } catch (error) {
    return catalogErrorResponse(error);
  }
}

export async function DELETE(_request: Request, { params }: Context) {
  if (!(await isAdminRequest())) return new Response(null, { status: 403 });
  const { id } = await params;
  if (!isDocumentId(id)) return new Response(null, { status: 400 });
  try {
    await deleteCollection(getAdminFirestore(), id);
    return Response.json({ ok: true });
  } catch (error) {
    return catalogErrorResponse(error);
  }
}
