import { getAdminFirestore } from '@/lib/firebaseAdmin';
import { createCodOrder } from '@/lib/orderFlow';
import { CheckoutError } from '@/lib/safepay/quote';
export async function POST(request: Request) {
  try {
    const result = await createCodOrder(getAdminFirestore(), await request.json());
    return Response.json(result, { headers: { 'Cache-Control': 'no-store' } });
  } catch (error) {
    return Response.json({ error: error instanceof CheckoutError ? error.message : 'Could not place your order. Please retry.' }, { status: error instanceof CheckoutError ? 400 : 500 });
  }
}
