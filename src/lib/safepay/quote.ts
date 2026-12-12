import { readOptions, type OptionSource } from '../productOptions';
import { deliveryFeePKR } from '../delivery';
import { isCheckoutEmail } from '../checkoutEmail';

export class CheckoutError extends Error {}
function record(value: unknown): Record<string, unknown> {
  if (value === null || typeof value !== 'object' || Array.isArray(value)) throw new CheckoutError('Invalid checkout data.');
  return value as Record<string, unknown>;
}
function field(value: unknown, max = 200) {
  if (typeof value !== 'string' || !value.trim() || value.length > max) throw new CheckoutError('Check your delivery details and cart selections.');
  return value.trim();
}

export function checkoutInput(raw: unknown) {
  const body = record(raw);
  const customer = record(body.customer);
  const optional = (v: unknown) => v == null || v === '' ? '' : field(v, 1000);
  const email = typeof customer.email === 'string' ? customer.email.trim() : customer.email;
  if (email != null && email !== '' && !isCheckoutEmail(email)) {
    throw new CheckoutError('Enter a valid email address or leave it blank.');
  }
  if (typeof body.key !== 'string' || !/^[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/.test(body.key)) {
    throw new CheckoutError('Refresh checkout and try again.');
  }
  if (!Array.isArray(body.items) || !body.items.length || body.items.length > 100) throw new CheckoutError('Check your bag before paying.');
  return {
    key: body.key,
    customer: { name: field(customer.name), phone: field(customer.phone, 64), address: field(customer.address, 1000),
      city: optional(customer.city), postcode: optional(customer.postcode), notes: optional(customer.notes),
      ...(email ? { email } : {}) },
    items: body.items.map(rawLine => {
      const line = record(rawLine);
      const id = field(line.id);
      if (id.includes('/') || /^\.{1,2}$/.test(id) || /^__.*__$/.test(id)) throw new CheckoutError('Invalid product.');
      if (typeof line.quantity !== 'number' || !Number.isSafeInteger(line.quantity) || line.quantity < 1) throw new CheckoutError('Invalid quantity.');
      if (!Array.isArray(line.choices) || line.choices.length > 100) throw new CheckoutError('Invalid options.');
      return { id, quantity: line.quantity,
        choices: line.choices.map(rawChoice => {
          const c = record(rawChoice);
          return { optionId: field(c.optionId), valueId: field(c.valueId) };
        }),
        thumbnail: typeof line.thumbnail === 'string' ? line.thumbnail : '',
      };
    }),
  };
}

type Product = OptionSource & { price?: unknown; title?: unknown; media?: ({ url: string; type: string } | string)[] };
export function quoteCart(lines: ReturnType<typeof checkoutInput>['items'], products: Map<string, Product>) {
  let subtotalMinor = 0;
  const items = lines.map(line => {
    const product = products.get(line.id);
    if (!product || typeof product.title !== 'string') throw new CheckoutError('A product is no longer available. Update your bag.');
    const price = product.price;
    if (typeof price !== 'number' || !Number.isFinite(price) || price < 0 || Number(price.toFixed(2)) !== price) {
      throw new CheckoutError('This product has an invalid price.');
    }
    const options = readOptions(product);
    if (options.length !== line.choices.length) throw new CheckoutError('Product options have changed. Select the product again.');
    const selectedImages: string[] = [];
    const selectedOptions = options.map(group => {
      const choice = line.choices.find(c => c.optionId === group.id);
      const value = group.values.find(v => v.id === choice?.valueId);
      if (!value) throw new CheckoutError('Product options have changed. Select the product again.');
      if (value.image) selectedImages.push(value.image);
      return { optionId: group.id, valueId: value.id, name: group.name, value: value.label };
    });
    const images = (product.media ?? []).map(m => typeof m === 'string' ? { type: 'image', url: m } : m)
      .filter(m => m.type === 'image').map(m => m.url);
    const allowed = selectedImages.length ? selectedImages : images;
    const thumbnail = allowed.includes(line.thumbnail) ? line.thumbnail : allowed[0];
    subtotalMinor += Math.round(price * 100) * line.quantity;
    return { id: line.id, title: product.title, price, quantity: line.quantity, selectedOptions,
      selectedSize: selectedOptions.find(o => o.name.toLowerCase() === 'size')?.value ?? null,
      selectedColor: selectedOptions.find(o => o.name.toLowerCase() === 'color')?.value ?? null,
      media: thumbnail ? [{ type: 'image', url: thumbnail }] : [] };
  });
  const subtotal = subtotalMinor / 100;
  const deliveryFee = deliveryFeePKR(subtotal, 'prepaid');
  const amount = subtotalMinor + deliveryFee * 100;
  if (!Number.isSafeInteger(amount) || amount <= 0) throw new CheckoutError('Invalid order total.');
  return { items, subtotal, deliveryFee, total: amount / 100, amount };
}
