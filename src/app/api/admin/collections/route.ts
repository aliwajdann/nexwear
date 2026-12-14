import { adminCollectionList, readCatalogIndex, saveCollection } from '@/lib/collectionStore';
import { catalogErrorResponse } from '@/lib/catalogResponse';
import { getAdminFirestore } from '@/lib/firebaseAdmin';
import { isAdminRequest } from '@/lib/requireAdmin';

export async function GET() {
  if (!(await isAdminRequest())) return new Response(null, { status: 403 });
  try {
    return Response.json(adminCollectionList(await readCatalogIndex()));
  } catch (error) {
    return catalogErrorResponse(error);
  }
}

export async function POST(request: Request) {
  if (!(await isAdminRequest())) return new Response(null, { status: 403 });
  try {
    const body = await request.json().catch(() => null);
    return Response.json(await saveCollection(getAdminFirestore(), body?.id, body, true), { status: 201 });
  } catch (error) {
    return catalogErrorResponse(error);
  }
}
