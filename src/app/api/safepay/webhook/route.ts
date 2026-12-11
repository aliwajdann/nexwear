import { getAdminFirestore } from '@/lib/firebaseAdmin';
import { sandboxConfig } from '@/lib/safepay/config';
import { handleWebhook } from '@/lib/safepay/webhook';

export async function POST(request: Request) {
  const config = sandboxConfig();
  if (!config) return new Response(null, { status: 404 });
  try {
    const status = await handleWebhook(getAdminFirestore(), Buffer.from(await request.arrayBuffer()),
      request.headers.get('X-SFPY-SIGNATURE'), config.webhookSecret, config.apiKey);
    return new Response(null, { status });
  } catch {
    return new Response(null, { status: 503 });
  }
}
