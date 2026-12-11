export const COD_DELIVERY_PKR = 300;
export function deliveryFeePKR(subtotal: number, method: 'cod' | 'prepaid' = 'cod') {
  return subtotal > 0 && method === 'cod' ? COD_DELIVERY_PKR : 0;
}
