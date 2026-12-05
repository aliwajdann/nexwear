"use client";

import { useEffect, useState } from "react";
import { useParams } from "next/navigation";
import Link from "next/link";
import ThankYouPage, { type Order } from "@/components/ThankYouPage"; // adjust if the component lives elsewhere
import { getOrder } from "@/lib/firestoreOrders";

type Status = "loading" | "ready" | "missing" | "error";

export default function OrderThankYou() {
  const { id: orderId } = useParams<{ id: string }>();
  const [order, setOrder] = useState<Order | null>(null);
  const [status, setStatus] = useState<Status>("loading");

  useEffect(() => {
    if (!orderId) return;
    let cancelled = false;

    getOrder(orderId)
      .then((o) => {
        if (cancelled) return;
        if (o) {
          setOrder(o);
          setStatus("ready");
        } else {
          setStatus("missing");
        }
      })
      .catch((err) => {
        console.error(err);
        if (!cancelled) setStatus("error");
      });

    return () => {
      cancelled = true;
    };
  }, [orderId]);

  if (status === "ready" && order) return <ThankYouPage order={order} />;

  if (status === "loading") {
    return (
      <main className=" mt-24 px-gutter pb-10 md:mt-30 md:pb-16">
        <div className="mx-auto w-full max-w-lg animate-pulse space-y-4" aria-busy="true">
          <div className="mx-auto h-14 w-14 rounded-full bg-surface-secondary" />
          <div className="mx-auto h-6 w-40 rounded-sm bg-surface-secondary" />
          <div className="h-48 rounded-sm bg-surface-secondary" />
        </div>
      </main>
    );
  }

  return (
    <main className=" mt-24 px-gutter pb-10 md:mt-30 md:pb-16">
      <div className="mx-auto w-full max-w-lg text-center">
        <h1 className="text-h4">
          {status === "missing" ? "Order not found" : "Couldn't load your order"}
        </h1>
        <p className="mt-2 text-small text-muted">
          {status === "missing"
            ? "We couldn't find an order with this link."
            : "Your order was placed, but we couldn't load its details here."}
        </p>
        <Link
          href="/"
          className="mt-8 block w-full rounded bg-brand py-3 text-center text-small font-medium text-inverse transition-colors hover:bg-brand-hover"
        >
          Continue shopping
        </Link>
      </div>
    </main>
  );
}