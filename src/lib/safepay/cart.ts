import { getCartLineKey, getCartOptionLabels, type CartItem } from '@/redux/cartSlice';

export function cardItems(items: CartItem[]) {
  return items.map(item => ({
    id: item.id, quantity: item.quantity, thumbnail: item.media?.[0]?.url ?? '',
    choices: item.selectedOptions?.length
      ? item.selectedOptions.map(({ optionId, valueId }) => ({ optionId, valueId }))
      : getCartOptionLabels(item).map(({ name, value }) => ({ optionId: name.toLowerCase(), valueId: value })),
  }));
}

export function cartSnapshot(items: CartItem[]) {
  return JSON.stringify(items.map(item => [getCartLineKey(item), item.quantity]).sort());
}

export function settleReturnedCart(id: string, status: string, storage: Pick<Storage, 'getItem' | 'removeItem'>,
  items: CartItem[], clear: () => void) {
  if (status !== 'paid') return;
  const key = 'safepay.cart.' + id;
  if (storage.getItem(key) === cartSnapshot(items)) clear();
  storage.removeItem(key);
  const draft = JSON.parse(storage.getItem('safepay.draft') || 'null');
  if (draft?.key === id) storage.removeItem('safepay.draft');
}

export function resultStatus(status: string, cancelled: boolean) {
  if (status === 'paid') return 'Payment received';
  if (status === 'failed') return 'Card payment declined';
  if (status === 'missing') return 'Payment session not found';
  if (cancelled) return 'Checkout cancelled';
  if (status === 'unavailable') return 'Payment status unavailable';
  return 'Waiting for payment confirmation';
}
