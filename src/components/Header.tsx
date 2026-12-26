"use client";

import { ShoppingBag, User, AlignJustify, X } from "lucide-react";
import { useState, useEffect, useRef } from "react";
import { usePathname } from "next/navigation";
import { selectCartCount } from "@/redux/cartSelectors";
import { useSelector, useDispatch } from "react-redux";
import { toggle } from "@/redux/drawerSlice";
import { UserButton, Show, useUser } from "@clerk/nextjs";
import HeaderBar from "./HeaderBar";
import { motion, AnimatePresence } from "framer-motion";
import logo from "@/zellm-logo.png";
import Image from "next/image";
import Link from "next/link";
import dynamic from "next/dynamic";
import { adminEmails } from "@/lib/adminEmails";
import useProducts from "@/hooks/useProducts";
import { collectionUrl } from "@/lib/collections";
import styles from "./Header.module.css";
const CartDrawer = dynamic(() => import("./CartDrawer"), { ssr: false });

export default function FixedHeader() {
  const [isPastHero, setIsPastHero] = useState(false);
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const [hasMounted, setHasMounted] = useState(false);
  const headerRef = useRef<HTMLDivElement>(null);

  const dispatch = useDispatch();
  const cartCount = useSelector(selectCartCount);
  const { isLoaded: isAccountLoaded, user } = useUser();
  const pathname = usePathname();
  const { collections } = useProducts();

  const isHome = pathname === "/";
  const isOverHero = isHome && !isPastHero;

  useEffect(() => setHasMounted(true), []);

  // admin check
  const userEmail = user?.primaryEmailAddress?.emailAddress?.toLowerCase();
  const isAdmin = !!userEmail && adminEmails.includes(userEmail);

  useEffect(() => {
    const header = headerRef.current;
    const hero = document.getElementById("home-hero");
    if (!isHome || !header || !hero) return;

    let observer: IntersectionObserver;
    const observeHero = () => {
      observer?.disconnect();
      observer = new IntersectionObserver(([entry]) => {
        setIsPastHero(!entry.isIntersecting && entry.boundingClientRect.bottom <= header.offsetHeight);
      }, { rootMargin: `-${header.offsetHeight}px 0px 0px` });
      observer.observe(hero);
    };

    const resizeObserver = new ResizeObserver(observeHero);
    resizeObserver.observe(header);

    return () => {
      resizeObserver.disconnect();
      observer?.disconnect();
    };
  }, [isHome]);

  const handleCartClick = () => dispatch(toggle());
  const toggleMenu = () => setIsMenuOpen((s) => !s);
  const closeMenu = () => setIsMenuOpen(false);
  const signInLink = (
    <a href="/sign-in" aria-label="Sign in" className="p-1 rounded flex items-center">
      <User className="size-5" />
    </a>
  );

  const menuItems = [{ name: "All jewelry", href: "/products" }, { name: "Collections", href: "/collections" },
    ...collections.flatMap(entry => [
      { href: collectionUrl(entry.slug), name: entry.title },
      ...entry.subCollections.map(sub => ({ href: collectionUrl(entry.slug, sub.slug), name: sub.name })),
    ])];

  const adminLinks = [
    { name: "Dashboard", href: "/admin" },
    { name: "All products", href: "/admin/products" },
    { name: "Collections", href: "/admin/collections" },
    { name: "Orders", href: "/admin/orders" },
    { name: "Cart Activity", href: "/admin/cartactivity" },
  ];

  return (
    <>
      <div ref={headerRef} className="fixed top-0 left-0 w-full z-50" data-home={isHome || undefined}>
        <div className="relative z-50 bg-brand">
          <HeaderBar isHome={isHome} />
        </div>

        <header
          className={`${styles.header} relative py-(--storefront-nav-padding-block)`}
          data-over-hero={isOverHero || undefined}
        >
          <div
            className="relative flex items-center justify-between h-(--storefront-nav-height) px-gutter"
            role="navigation"
            aria-label="Main"
          >
            {/* Left: Hamburger */}
            <div className="flex items-center">
              <button
                onClick={toggleMenu}
                aria-label="Open menu"
                className="flex gap-2 items-center justify-center rounded hover:opacity-90 transition"
              >
                <AlignJustify className="size-5" />
                <span className="hidden md:inline">Menu</span>
              </button>
            </div>

            {/* Center: Logo */}
            <div className={`${styles.logo} w-[120px] md:w-[140px] absolute left-1/2 -translate-x-1/2`}>
              <a href="/" className="inline-block">
                <Image
                  src={logo}
                  height={100}
                  className="w-[90%] md:w-full mt-3"
                  alt="Zellm"
                />
              </a>
            </div>

            {/* Right: Account + Cart */}
            <div className="flex items-center md:gap-2 gap-1">
              <Show when="signed-in">
                <div className="flex items-center gap-2">
                  <span className="text-caption">
                    Hi, {user?.firstName || "User"}!
                  </span>
                  <UserButton appearance={{ elements: { avatarBox: "w-7 h-7" } }} />
                </div>
              </Show>

              {isHome && !isAccountLoaded ? signInLink : <Show when="signed-out">{signInLink}</Show>}

              <button
                onClick={handleCartClick}
                className="relative p-1 rounded"
                aria-label="Open cart"
              >
                <ShoppingBag className="size-5" />
                {hasMounted && cartCount > 0 && (
                  <span className="absolute -top-1 -right-2 bg-brand text-inverse text-caption font-semibold rounded-full w-5 h-5 flex items-center justify-center">
                    {cartCount}
                  </span>
                )}
              </button>
            </div>
          </div>
        </header>
      </div>

      {/* Slide menu */}
      <div
        className={`fixed top-0 left-0 h-full z-[9999] bg-surface transform transition-transform duration-400 ${isMenuOpen ? "translate-x-0" : "-translate-x-full"
          } w-full md:w-[30%] shadow-lg`}
      >
        <div className="flex flex-col h-full">
          <div className="flex items-center justify-between px-gutter py-4 border-b border-border">
            <span className="font-heading text-h6 uppercase tracking-widest">Menu</span>
            <button onClick={closeMenu} aria-label="Close menu" className="p-2 rounded-full">
              <X className="w-4 h-4" />
            </button>
          </div>

          <nav className="flex-1 overflow-y-auto py-6">
            {/* Admin links (admins only) */}
            {isAdmin && (
              <div className="px-gutter mb-6">
                <p className="mb-1 text-caption font-semibold uppercase tracking-widest text-brand">
                  Admin
                </p>
                <ul>
                  {adminLinks.map((l) => (
                    <li key={l.href}>
                      <Link
                        href={l.href}
                        onClick={closeMenu}
                        className="block w-full text-small py-3 border-b border-border hover:bg-background"
                      >
                        {l.name}
                      </Link>
                    </li>
                  ))}
                </ul>
              </div>
            )}

            <ul className="px-gutter space-y-1">
              {menuItems.map((m, i) => (
                <li key={i}>
                  <a
                    onClick={closeMenu}
                    href={m.href}
                    className="block w-full text-small py-3 border-b border-border hover:bg-background"
                  >
                    {m.name}
                  </a>
                </li>
              ))}
            </ul>

            <div className="mt-6 px-gutter border-t border-border pt-4 space-y-2">
              <a onClick={closeMenu} href="/about" className="block text-small py-3 border-b border-border">About Us</a>
              <a onClick={closeMenu} href="/contact" className="block text-small py-3 border-b border-border">Help</a>
              <a onClick={closeMenu} href="/policies/shipping-policy" className="block text-small py-3 border-b border-border">Shipping</a>
              <a onClick={closeMenu} href="/policies/return-policy" className="block text-small py-3 border-b border-border">Returns</a>
            </div>
          </nav>
        </div>
      </div>

      {/* Overlay */}
      <AnimatePresence>
        {isMenuOpen && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.25 }}
            className="fixed inset-0 bg-foreground/50 z-[888]"
            onClick={closeMenu}
          />
        )}
      </AnimatePresence>

      <CartDrawer />
    </>
  );
}
