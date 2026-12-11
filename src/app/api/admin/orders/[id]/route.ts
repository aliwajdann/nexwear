import { currentUser } from '@clerk/nextjs/server';
import { isAdminRequest } from '@/lib/requireAdmin';
import { getAdminFirestore } from '@/lib/firebaseAdmin';
import { updateOrder } from '@/lib/orderFlow';
export async function PATCH(request: Request, context: RouteContext<'/api/admin/orders/[id]'>) {
  if (!(await isAdminRequest())) return new Response(null, { status: 403 });
  const user = await currentUser();
  if (!user) return new Response(null, { status: 403 });
  try {
    await updateOrder(getAdminFirestore(), (await context.params).id, await request.json(), user.id);
    return Response.json({ ok: true }, { headers: { 'Cache-Control': 'no-store' } });
  } catch (error) {
    return Response.json({ error: error instanceof Error ? error.message : 'Invalid update.' }, { status: 400 });
  }
}
