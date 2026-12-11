import { getAdminFirestore } from '@/lib/firebaseAdmin';
import { sandboxConfig } from '@/lib/safepay/config';

export async function GET(_request: Request, context: RouteContext<'/api/safepay/status/[id]'>) {
  const { id } = await context.params;
  if (!sandboxConfig() || !/^[a-f0-9-]{36}$/.test(id)) return new Response(null, { status: 404 });
  const payment = (await getAdminFirestore().collection('safepayPayments').doc(id).get()).data();
  if (!payment) return new Response(null, { status: 404 });
  return Response.json({ status: payment.status, total: payment.amount / 100 },
    { headers: { 'Cache-Control': 'no-store' } });
}
