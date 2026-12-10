// lib/firestoreOrders.ts

import { db } from "@/lib/firebase";
import {
  collection,
  doc,
  getDoc,
  setDoc,
  Timestamp,
} from "firebase/firestore";
import type { Order } from "@/components/ThankYouPage"; // adjust if the component lives elsewhere

export const createOrder = async (orderData: any): Promise<string> => {
  // Make the id first so the short order number can be saved with the order
  const ref = doc(collection(db, "orders"));

  await setDoc(ref, {
    ...orderData,
    orderNumber: ref.id.slice(-6).toUpperCase(),
    createdAt: Timestamp.now(),
    status: "pending",
  });

  return ref.id;
};

export const getOrder = async (id: string): Promise<Order | null> => {
  const snap = await getDoc(doc(db, "orders", id));
  if (!snap.exists()) return null;

  const d = snap.data();

  const createdAt =
    d.createdAt instanceof Timestamp
      ? d.createdAt.toDate().toISOString()
      : d.createdAt ?? new Date().toISOString();

  return {
    orderNumber: d.orderNumber ?? snap.id.slice(-6).toUpperCase(),
    createdAt,
    items: (d.items ?? []).map((it: any) => ({
      id: it.id,
      title: it.title,
      price: it.price,
      quantity: it.quantity,
      image:
        it.media?.find((m: any) => m.type === "image")?.url ??
        it.media?.[0]?.url,
      selectedOptions: it.selectedOptions,
      selectedSize: it.selectedSize ?? undefined,
      selectedColor: it.selectedColor ?? undefined,
    })),
    subtotal: d.subtotal ?? 0,
    deliveryFee: d.deliveryFee ?? 0,
    total: d.total ?? 0,
    paymentMethod: d.paymentMethod ?? "cod",
    customer: {
      name: d.customer?.name ?? "",
      phone: d.customer?.phone ?? "",
      address: d.customer?.address ?? "",
      city: d.customer?.city ?? "",
    },
  };
};