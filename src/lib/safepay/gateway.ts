import 'server-only';
import Safepay from '@sfpy/node-core';

export function sandboxGateway(apiKey: string, secret: string, origin: string, httpClient?: Safepay.HttpClient) {
  const client = new Safepay(secret, { authType: 'secret', host: 'https://sandbox.api.getsafepay.com', timeout: 10000, httpClient });
  return {
    async tracker(orderId: string, amount: number): Promise<string> {
      const res = await client.payments.session.setup({
        merchant_api_key: apiKey, intent: 'CYBERSOURCE', mode: 'payment', entry_mode: 'raw',
        currency: 'PKR', amount, metadata: { source: 'hosted', order_id: orderId }, include_fees: false,
      });
      const tracker = res?.data?.tracker;
      if (tracker?.environment !== 'sandbox' || typeof tracker.token !== 'string' ||
          !/^track_[\w-]+$/.test(tracker.token)) throw new Error('Invalid sandbox tracker');
      return tracker.token;
    },
    async checkout(orderId: string, tracker: string): Promise<string> {
      const passport = await client.client.passport.create();
      if (typeof passport?.data !== 'string' || !passport.data) throw new Error('Invalid sandbox passport');
      const result = origin + '/checkout/result/' + orderId;
      return client.checkout.createCheckoutUrl({ env: 'sandbox', source: 'hosted', tracker, tbt: passport.data,
        redirect_url: result, cancel_url: result + '?cancelled=1' });
    },
  };
}
