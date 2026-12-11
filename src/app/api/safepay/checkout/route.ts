import { getAdminFirestore } from '@/lib/firebaseAdmin';
import { sandboxConfig } from '@/lib/safepay/config';
import { sandboxGateway } from '@/lib/safepay/gateway';
import { startCheckout } from '@/lib/safepay/orders';
import { CheckoutError } from '@/lib/safepay/quote';

export function GET() {
  return Response.json({ enabled: Boolean(sandboxConfig()) }, { headers: { 'Cache-Control': 'no-store' } });
}

export async function POST(request: Request) {
  const config = sandboxConfig();
  if (!config) return new Response(null, { status: 404 });
  if (request.headers.get('origin') !== config.origin) {
    return Response.json({ error: 'Open checkout at the configured sandbox store address.' }, { status: 403 });
  }
  const body = await request.json().catch(() => null);
  try {
    const result = await startCheckout(getAdminFirestore(), sandboxGateway(config.apiKey, config.secret, config.origin), body);
    return Response.json(result, { headers: { 'Cache-Control': 'no-store' } });
  } catch (error) {
    const invalid = error instanceof CheckoutError;
    return Response.json({ error: invalid ? error.message : 'Could not open Safepay. Your bag is saved. Please retry.' },
      { status: invalid ? 400 : 503 });
  }
}
