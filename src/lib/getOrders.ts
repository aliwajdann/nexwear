import { getAdminFirestore } from './firebaseAdmin';
import { isAdminRequest } from './requireAdmin';

export async function getOrders() {
  if (!(await isAdminRequest())) return [];
  const snapshot = await getAdminFirestore().collection('orders').get();
  return snapshot.docs.map(doc => ({ ...doc.data(), id: doc.id, createdAt: doc.data().createdAt })).sort((a, b) => {
    const timestamp = (value: any) => value?.toMillis?.() ?? (typeof value === 'string' ? Date.parse(value) || 0 : 0);
    return timestamp(b.createdAt) - timestamp(a.createdAt);
  });
}
