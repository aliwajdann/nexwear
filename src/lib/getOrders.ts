import { getAdminFirestore } from './firebaseAdmin';
import { isAdminRequest } from './requireAdmin';

export async function getOrders() {
  if (!(await isAdminRequest())) return [];
  const snapshot = await getAdminFirestore().collection('orders').orderBy('createdAt', 'desc').get();
  return snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() }));
}
