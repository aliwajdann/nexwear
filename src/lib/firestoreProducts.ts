import { doc, updateDoc } from 'firebase/firestore';
import { db } from './firebase';

export async function updateProduct(id: string, data: any) {
  const ref = doc(db, 'products', id);
  await updateDoc(ref, data);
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