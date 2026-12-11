import 'server-only';

export function sandboxConfig() {
  const { SAFEPAY_API_KEY: apiKey, SAFEPAY_SECRET_KEY: secret, SAFEPAY_WEBHOOK_SECRET: webhookSecret,
    SAFEPAY_STORE_ORIGIN: storeOrigin, FIRESTORE_EMULATOR_HOST: emulator } = process.env;
  if (process.env.SAFEPAY_ENVIRONMENT !== 'sandbox' || process.env.VERCEL_ENV === 'production') return null;
  // Use the same build-time public setting as the browser's Firebase client.
  if (!emulator || emulator !== process.env.NEXT_PUBLIC_FIRESTORE_EMULATOR_HOST) return null;
  if (!apiKey || !secret || !webhookSecret || !storeOrigin) return null;
  if ([apiKey, secret, webhookSecret].some(value => value.startsWith('<'))) return null;
  let origin: URL;
  try { origin = new URL(storeOrigin); } catch { return null; }
  const localHttp = origin.protocol === 'http:' && ['localhost', '127.0.0.1'].includes(origin.hostname);
  if (origin.origin !== storeOrigin || (origin.protocol !== 'https:' && !localHttp)) return null;
  return { apiKey, secret, webhookSecret, origin: origin.origin };
}
