import { after } from 'next/server';
import { getAdminFirestore } from '@/lib/firebaseAdmin';
import { sendOrderConfirmation } from '@/lib/orderConfirmation';
import { createCodOrder } from '@/lib/orderFlow';
import { CheckoutError } from '@/lib/safepay/quote';
export async function POST(request: Request) {
  try {
    const { orderId, token, orderNumber, total, email } = await createCodOrder(getAdminFirestore(), await request.json());
    if (email) after(() => sendOrderConfirmation({ orderId, token, orderNumber, total, email }));
    return Response.json({ orderId, token }, { headers: { 'Cache-Control': 'no-store' } });
  } catch (error) {
    return Response.json({ error: error instanceof CheckoutError ? error.message : 'Could not place your order. Please retry.' }, { status: error instanceof CheckoutError ? 400 : 500 });
  }
}
