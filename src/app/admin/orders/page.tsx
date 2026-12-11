// app/admin/orders/page.tsx
import { Banknote, Clock, ShoppingBag, TrendingUp } from "lucide-react";
import { getOrders } from "@/lib/getOrders";
import { getCartOptionLabels, type CartItem } from "@/redux/cartSlice";
import AdminNav from "@/components/admin/AdminNav";
import OrderControls, { OrderEditButton, OrderEditorProvider } from "@/components/admin/OrderControls";
import { Fragment } from "react";
import { OrderSearch, OrderSearchRow } from "@/components/admin/OrderSearch";
import { customerOrderNumber } from "@/lib/orderNumber";


const statusStyles: Record<string, string> = {
  pending: "bg-amber-100 text-amber-800",
  confirmed: "bg-sky-100 text-sky-800",
  processing: "bg-sky-100 text-sky-800",
  shipped: "bg-indigo-100 text-indigo-800",
  delivered: "bg-emerald-100 text-emerald-800",
  completed: "bg-emerald-100 text-emerald-800",
  cancelled: "bg-brand/10 text-brand",
};

const rs = (n?: number | null) =>
  n == null ? "N/A" : `Rs ${Number(n).toLocaleString("en-US")}`;

const formatDate = (createdAt: any) => {
  const date = createdAt?.toDate?.();
  if (!date) return "—";
  return date.toLocaleString("en-GB", {
    day: "numeric",
    month: "short",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
    timeZone: "Asia/Karachi", // server runs in UTC, so pin the store's timezone
  });
};

function OrderedItems({ items }: { items?: CartItem[] }) {
  if (!items?.length) return null;
  return (
    <details className="mt-2 text-xs">
      <summary className="cursor-pointer">Order items</summary>
      <ul className="mt-1 space-y-1">{items.map((item, index) => (
        <li key={index}>
          {item.media?.[0]?.url && <img src={item.media[0].url} alt="" className="inline-block mr-2 h-8 w-8 object-cover" />}
          {item.quantity} &times; {item.title}
          {getCartOptionLabels(item).map(({ name, value }) => <div key={name}>{name}: {value}</div>)}
        </li>
      ))}</ul>
    </details>
  );
}

function paymentLabel(order: { paymentMethod?: string; paymentStatus?: string; codCollection?: { at?: unknown; by?: string } }) {
  return order.paymentMethod === 'safepay_sandbox'
    ? 'Safepay Sandbox · ' + (order.paymentStatus || 'pending')
    : order.codCollection?.at && order.codCollection?.by ? 'Cash on delivery · Collected' : 'Cash on delivery · Payable on delivery';
}

function StatusBadge({ status }: { status?: string }) {
  const key = (status || "").toLowerCase();
  return (
    <span
      className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-xs font-medium capitalize ${statusStyles[key] || "bg-black/5 text-black/60"
        }`}
    >
      <span className="h-1.5 w-1.5 rounded-full bg-current" />
      {status === "awaiting_payment" ? "On hold for payment" : status || "unknown"}
    </span>
  );
}

function StatCard({
  label,
  value,
  icon: Icon,
}: {
  label: string;
  value: string | number;
  icon: React.ComponentType<{ size?: number }>;
}) {
  return (
    <div className="admin-card flex items-center gap-4 p-5">
      <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-brand/10 text-brand">
        <Icon size={20} />
      </div>
      <div className="min-w-0">
        <p className="text-xs uppercase tracking-wider text-black/50">{label}</p>
        <p className="truncate text-xl font-semibold">{value}</p>
      </div>
    </div>
  );
}

export default async function AdminOrdersPage() {
  const orders: any[] = await getOrders();

  const activeOrders = orders.filter(
    (o) => (o.status || "").toLowerCase() !== "cancelled" &&
      (o.paymentMethod !== "safepay_sandbox" || o.paymentStatus === "paid")
  );
  const revenue = activeOrders.reduce((sum, o) => sum + (Number(o.total) || 0), 0);
  const pending = activeOrders.filter(
    (o) => (o.status || "").toLowerCase() === "pending"
  ).length;
  const avgOrder = activeOrders.length ? Math.round(revenue / activeOrders.length) : 0;

  return (
    <div className="mt-24 md:mt-30 px-4 pb-20 md:px-8">
      <div className="mx-auto max-w-6xl">
        <AdminNav />

        {/* Header */}
        <div className="mb-8">
          <p className="mb-2 text-xs font-medium uppercase tracking-[0.25em] text-brand">
            Zellm Admin
          </p>
          <h1 className="text-3xl md:text-4xl">Orders</h1>
          <p className="mt-1 text-sm text-black/55">
            Every order placed in your store, newest first.
          </p>
        </div>

        {/* Stats */}
        <div className="mb-8 grid grid-cols-2 gap-4 lg:grid-cols-4">
          <StatCard label="Total orders" value={orders.length} icon={ShoppingBag} />
          <StatCard label="Revenue" value={rs(revenue)} icon={Banknote} />
          <StatCard label="Pending" value={pending} icon={Clock} />
          <StatCard label="Avg. order" value={rs(avgOrder)} icon={TrendingUp} />
        </div>

        {orders.length === 0 ? (
          <div className="admin-card px-6 py-16 text-center text-sm text-black/50">
            No orders yet. They'll show up here as soon as customers check out.
          </div>
        ) : (
          <OrderSearch orders={orders.map(order => ({ id: order.id, orderNumber: order.orderNumber }))}>
          <OrderEditorProvider>
            {/* Desktop table */}
            <div className="admin-card hidden overflow-hidden md:block">
              <div className="overflow-x-auto">
                <table className="w-full text-left text-sm">
                  <thead className="bg-champagne/10 text-xs uppercase tracking-wider text-black/50">
                    <tr>
                      <th className="px-5 py-4 font-medium">Order</th>
                      <th className="px-5 py-4 font-medium">Customer</th>
                      <th className="px-5 py-4 font-medium">Address</th>
                      <th className="px-5 py-4 font-medium">Subtotal</th>
                      <th className="px-5 py-4 font-medium">Delivery</th>
                      <th className="px-5 py-4 font-medium">Total</th>
                      <th className="px-5 py-4 font-medium">Status</th>
                      <th className="px-5 py-4 font-medium">Placed</th>
                    </tr>
                  </thead>
                  <tbody>
                    {orders.map((order) => (
                      <OrderSearchRow key={order.id} id={order.id} orderNumber={order.orderNumber}><Fragment>
                      <tr
                        className="border-t border-champagne/20 transition-colors hover:bg-champagne/5"
                      >
                        <td className="px-5 py-4">
                          <span
                            title={order.id}
                            className="font-mono text-xs font-medium text-brand"
                          >
                            #{customerOrderNumber(order.id, order.orderNumber)}
                          </span>
                          <OrderedItems items={order.items} />
                        </td>
                        <td className="px-5 py-4">
                          <p className="font-medium">{order.customer?.name || "—"}</p>
                          <p className="text-xs text-black/50">{order.customer?.phone}</p>
                        </td>
                        <td className="max-w-[240px] px-5 py-4 text-black/70">
                          <p className="line-clamp-2">{order.customer?.address}</p>
                        </td>
                        <td className="whitespace-nowrap px-5 py-4 text-black/70">
                          {rs(order.subtotal)}
                        </td>
                        <td className="whitespace-nowrap px-5 py-4 text-black/70">
                          {order.deliveryFee === 0 ? "Free" : rs(order.deliveryFee)}
                        </td>
                        <td className="whitespace-nowrap px-5 py-4 font-semibold">
                          {rs(order.total)}
                        </td>
                        <td className="px-5 py-4">
                          <StatusBadge status={order.status} />
                          <p className="mt-1 text-xs">{paymentLabel(order)}</p>
                          <OrderEditButton id={order.id} layout="desktop" />
                        </td>
                        <td className="whitespace-nowrap px-5 py-4 text-xs text-black/55">
                          {formatDate(order.createdAt)}
                        </td>
                      </tr>
                      <OrderControls layout="desktop" id={order.id} status={order.status || 'pending'} courier={order.courier || ''} trackingNumber={order.trackingNumber || ''} trackingUrl={order.trackingUrl || ''} cod={!order.paymentMethod || order.paymentMethod === 'cod'} collected={Boolean(order.codCollection?.at && order.codCollection?.by)} />
                      </Fragment></OrderSearchRow>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>

            {/* Mobile cards */}
            <div className="space-y-4 md:hidden">
              {orders.map((order) => (
                <OrderSearchRow key={order.id} id={order.id} orderNumber={order.orderNumber}><article className="admin-card p-5">
                  <div className="flex items-center justify-between gap-3">
                    <span className="font-mono text-xs font-medium text-brand">
                      #{customerOrderNumber(order.id, order.orderNumber)}
                    </span>
                    <StatusBadge status={order.status} />
                  </div>

                  <h2 className="mt-3 text-base font-semibold">
                    {order.customer?.name || "—"}
                  </h2>
                  <p className="text-xs">{paymentLabel(order)}</p>
                  <OrderEditButton id={order.id} layout="mobile" />
                  <p className="text-sm text-black/55">{order.customer?.phone}</p>
                  <p className="mt-2 text-sm text-black/70">{order.customer?.address}</p>

                  <OrderedItems items={order.items} />
                  <dl className="mt-4 space-y-1.5 border-t border-champagne/25 pt-4 text-sm">
                    <div className="flex justify-between">
                      <dt className="text-black/55">Subtotal</dt>
                      <dd>{rs(order.subtotal)}</dd>
                    </div>
                    <div className="flex justify-between">
                      <dt className="text-black/55">Delivery</dt>
                      <dd>{order.deliveryFee === 0 ? "Free" : rs(order.deliveryFee)}</dd>
                    </div>
                    <div className="flex justify-between pt-1 font-semibold">
                      <dt>Total</dt>
                      <dd className="text-brand">{rs(order.total)}</dd>
                    </div>
                  </dl>

                  <p className="mt-3 text-xs text-black/45">{formatDate(order.createdAt)}</p>
                  <OrderControls layout="mobile" id={order.id} status={order.status || 'pending'} courier={order.courier || ''} trackingNumber={order.trackingNumber || ''} trackingUrl={order.trackingUrl || ''} cod={!order.paymentMethod || order.paymentMethod === 'cod'} collected={Boolean(order.codCollection?.at && order.codCollection?.by)} />
                </article></OrderSearchRow>
              ))}
            </div>
          </OrderEditorProvider>
          </OrderSearch>
        )}
      </div>
    </div>
  );
}
