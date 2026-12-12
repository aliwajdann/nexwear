export function customerOrderNumber(id: string, orderNumber?: unknown): string {
  return orderNumber ? String(orderNumber) : id.slice(-6).toUpperCase();
}

export function matchesOrderId(id: string, orderNumber: unknown, query: string): boolean {
  const normalized = query.trim().replace(/^#/, '').trim().toLowerCase();
  return !normalized || id.toLowerCase() === normalized || customerOrderNumber(id, orderNumber).trim().toLowerCase() === normalized;
}

export function privateOrderPath(id: string, token: string): string {
  return `/order/${encodeURIComponent(id)}?token=${encodeURIComponent(token)}`;
}
