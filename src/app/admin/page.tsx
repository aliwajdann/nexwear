import { currentUser } from "@clerk/nextjs/server";
import Link from "next/link";
import {
  ArrowUpRight,
  Package,
  Layers3,
  ShoppingBag,
  ShoppingCart,
  Store,
} from "lucide-react";

const sections = [
  {
    title: "All products",
    description: "Add, edit and organise your catalogue, pricing and stock.",
    href: "/admin/products",
    icon: Package,
  },
  {
    title: "Collections",
    description: "Curate products into collections for the storefront.",
    href: "/admin/collections",
    icon: Layers3,
  },
  {
    title: "Orders",
    description: "Review incoming orders and keep track of their status.",
    href: "/admin/orders",
    icon: ShoppingBag,
  },
  {
    title: "Cart Tracking",
    description: "See what customers add to their bags in real time.",
    href: "/admin/cartactivity",
    icon: ShoppingCart,
  },
];

export default async function Page() {
  // Access is already enforced by app/admin/layout.tsx
  const user = await currentUser();
  const userEmail = user?.emailAddresses[0]?.emailAddress;

  return (
    <div className="mt-24 md:mt-30 px-4 pb-16 md:px-8">
      <div className="mx-auto max-w-6xl">
        {/* Welcome banner */}
        <section className="relative overflow-hidden rounded-3xl bg-brand px-6 py-10 text-white md:px-12 md:py-14">
          <div className="pointer-events-none absolute -right-16 -top-16 h-64 w-64 rounded-full border border-champagne/40" />
          <div className="pointer-events-none absolute -bottom-24 right-24 h-72 w-72 rounded-full border border-champagne/20" />

          <p className="mb-3 text-xs font-medium uppercase tracking-[0.25em] text-champagne">
            Zellm Admin
          </p>
          <h1 className="mb-3 text-3xl text-white md:text-4xl">
            Welcome back{user?.firstName ? `, ${user.firstName}` : ""}
          </h1>
          <p className="max-w-xl text-sm text-white/75 md:text-base">
            Manage your products, follow orders and see what shoppers are
            adding to their bags, all in one place.
          </p>

          <Link
            href="/"
            className="mt-7 inline-flex items-center gap-2 rounded-full border border-champagne/60 px-6 py-2.5 text-sm font-medium text-white transition-colors hover:bg-white hover:text-brand"
          >
            <Store size={16} />
            View live store
          </Link>
        </section>

        {/* Section cards */}
        <section className="mt-8 grid gap-5 md:mt-10 sm:grid-cols-2 xl:grid-cols-4">
          {sections.map(({ title, description, href, icon: Icon }) => (
            <Link
              key={href}
              href={href}
              className="group relative rounded-2xl border border-champagne/30 bg-white p-6 shadow-sm transition-all duration-300 hover:-translate-y-1 hover:border-champagne hover:shadow-lg md:p-7"
            >
              <div className="mb-6 flex items-start justify-between">
                <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-brand/10 text-brand transition-colors duration-300 group-hover:bg-brand group-hover:text-white">
                  <Icon size={22} />
                </div>
                <ArrowUpRight
                  size={20}
                  className="text-champagne transition-transform duration-300 group-hover:-translate-y-0.5 group-hover:translate-x-0.5"
                />
              </div>

              <h3 className="mb-2 text-lg">{title}</h3>
              <p className="text-sm text-black/60">{description}</p>
            </Link>
          ))}
        </section>

        {userEmail && (
          <p className="mt-10 text-center text-xs text-black/40">
            Signed in as {userEmail}
          </p>
        )}
      </div>
    </div>
  );
}