import 'server-only';
import { Resend } from 'resend';
import { privateOrderPath } from './orderNumber';
import { STORE } from './storeInfo';

type OrderConfirmation = {
  orderId: string;
  orderNumber: string;
  token: string;
  total: number;
  email: string;
};

export async function sendOrderConfirmation(order: OrderConfirmation) {
  const apiKey = process.env.RESEND_API_KEY;
  const templateId = process.env.RESEND_ORDER_CONFIRMATION_TEMPLATE;
  if (!apiKey || !templateId) return;

  const trackingUrl = new URL(privateOrderPath(order.orderId, order.token), `https://${STORE.website}`);
  try {
    const { data, error } = await new Resend(apiKey).emails.send({
      from: 'Zellm <orders@mail.zellm.shop>',
      replyTo: STORE.email,
      to: order.email,
      subject: `Zellm order #${order.orderNumber} confirmed`,
      template: {
        id: templateId,
        variables: {
          ORDER_NUMBER: order.orderNumber,
          ORDER_TOTAL: order.total.toLocaleString('en-PK', { maximumFractionDigits: 2 }),
          TRACKING_URL: trackingUrl.href,
        },
      },
    }, { idempotencyKey: `order-confirmation/${order.orderId}` });

    if (error) {
      console.error('Order confirmation rejected', { orderId: order.orderId, error: error.name, status: error.statusCode });
      return;
    }
    console.info('Order confirmation accepted', { orderId: order.orderId, emailId: data.id });
  } catch {
    console.error('Order confirmation request failed', { orderId: order.orderId });
  }
}
