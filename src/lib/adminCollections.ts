import type { AdminCollection, CollectionInput, StoreCollection } from './collections';

export async function catalogRequest<T>(url: string, method = 'GET', data?: object): Promise<T> {
  const response = await fetch(url, {
    method, cache: 'no-store',
    ...(data && { headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(data) }),
  });
  const body = await response.json().catch(() => null);
  if (!response.ok) throw new Error(body?.error || (response.status === 403 ? 'Admin access is required.' : 'The catalog request failed.'));
  return body as T;
}

export function fetchAdminCollections() {
  return catalogRequest<AdminCollection[]>('/api/admin/collections');
}

export function storeAdminCollection(id: string, data: CollectionInput, create: boolean) {
  return catalogRequest<StoreCollection>(
    create ? '/api/admin/collections' : `/api/admin/collections/${id}`, create ? 'POST' : 'PATCH', { id, ...data },
  );
}

export async function removeAdminCollection(id: string, title: string) {
  if (!window.confirm(`Delete “${title}”? Assigned products will stay in the store and keep their other collections. This collection and its sub-collection assignments will be removed.`)) return false;
  await catalogRequest(`/api/admin/collections/${id}`, 'DELETE');
  return true;
}
