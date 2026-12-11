export async function saveProduct(id: string, product: object, action: 'create' | 'update') {
  const response = await fetch('/api/admin/products/save', {
    method: 'POST', headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ id, product, action }),
  });
  if (!response.ok) throw new Error('Product could not be saved');
}

export async function deleteProduct(id: string): Promise<{
  cleanupPending: boolean;
  preservedImages: number;
}> {
  const response = await fetch('/api/admin/products/delete', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ productId: id }),
  });

  const result = await response.json().catch(() => null);
  if (result?.cleanupPending === true) {
    return { cleanupPending: true, preservedImages: 0 };
  }
  if (!response.ok || result?.ok !== true) {
    throw new Error(result?.error || 'Product deletion failed');
  }

  return { cleanupPending: false, preservedImages: result.preservedImages };
}
