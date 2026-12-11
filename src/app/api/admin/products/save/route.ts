import { FieldValue } from 'firebase-admin/firestore';
import { getAdminFirestore } from '@/lib/firebaseAdmin';
import { isAdminRequest } from '@/lib/requireAdmin';

export async function POST(request: Request) {
  if (!(await isAdminRequest())) return new Response(null, { status: 403 });
  const body = await request.json().catch(() => null);
  if (!body || typeof body.id !== 'string' || !/^[\w-]{1,128}$/.test(body.id) ||
      !['create', 'update'].includes(body.action) || !body.product || typeof body.product !== 'object' ||
      Array.isArray(body.product)) {
    return new Response(null, { status: 400 });
  }
  const fields = ['title', 'description', 'price', 'originalPrice', 'productCode', 'media',
    'category', 'subcategory', 'options', 'features', 'tags'];
  const data = Object.fromEntries(fields.filter(k => k in body.product).map(k => [k, body.product[k]]));
  const ref = getAdminFirestore().collection('products').doc(body.id);
  const updatedAt = FieldValue.serverTimestamp();
  if (body.action === 'create') await ref.create({ ...data, createdAt: updatedAt, updatedAt });
  else await ref.update({ ...data, updatedAt });
  return Response.json({ ok: true });
}
