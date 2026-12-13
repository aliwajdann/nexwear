"use client";

import { usePathname } from "next/navigation";
import { useLayoutEffect, useRef } from "react";

const ENTRY_KEY = "zellmScrollEntry";
let nextEntry = 0;

type HistoryNavigation = {
  href: string;
  entryKey: string | undefined;
};

function browserEntryKey() {
  const browser = window as Window & {
    navigation?: { currentEntry?: { key: string } | null };
  };
  return browser.navigation?.currentEntry?.key;
}

function rememberEntry(preferredKey?: string) {
  const nativeKey = browserEntryKey();
  if (nativeKey) return nativeKey;

  const state = window.history.state;
  const key = preferredKey ?? state?.[ENTRY_KEY] ?? `${performance.timeOrigin}:${++nextEntry}`;
  if (state?.[ENTRY_KEY] !== key) {
    window.history.replaceState({ ...state, [ENTRY_KEY]: key }, "");
  }
  return key;
}

function isStorefront(path: string) {
  return path !== "/admin" && !path.startsWith("/admin/");
}

function restoreWhenReachable(top: number, href: string, controller: AbortController) {
  const restore = () => {
    if (window.location.href !== href) {
      controller.abort();
      return;
    }

    const scroller = document.scrollingElement;
    if (!scroller || top > scroller.scrollHeight - scroller.clientHeight + 1) return;
    if (top > 0 && document.querySelector('.storefront-page [aria-busy="true"], .product-slider-row[aria-busy="true"]')) return;

    controller.abort();
    if (Math.abs(window.scrollY - top) > 1) {
      window.scrollTo({ top, behavior: "instant" });
    }
  };

  restore();
  if (controller.signal.aborted) return;

  // Wait for the loaded layout so scroll anchoring cannot move the saved offset
  // when a skeleton or the product gallery is replaced.
  const resize = new ResizeObserver(restore);
  const loading = new MutationObserver(restore);
  resize.observe(document.body);
  loading.observe(document.body, {
    subtree: true, childList: true, attributeFilter: ["aria-busy"],
  });
  controller.signal.addEventListener("abort", () => {
    resize.disconnect();
    loading.disconnect();
  }, { once: true });

  const cancel = () => controller.abort();
  for (const event of ["wheel", "pointerdown", "keydown"]) {
    window.addEventListener(event, cancel, { passive: true, signal: controller.signal });
  }
}

export default function StorefrontScroll() {
  const pathname = usePathname();
  const currentPath = useRef<string | null>(null);
  const positions = useRef(new Map<string, number>());
  const historyNavigation = useRef<HistoryNavigation | null>(null);
  const restoration = useRef<AbortController | null>(null);

  useLayoutEffect(() => {
    const savePosition = () => {
      const path = window.location.pathname;
      if (path !== currentPath.current || !isStorefront(path)) return;
      if (restoration.current?.signal.aborted === false || document.body.style.position === "fixed") return;

      positions.current.set(rememberEntry(), window.scrollY);
    };

    const onPopState = (event: PopStateEvent) => {
      restoration.current?.abort();
      historyNavigation.current = {
        href: window.location.href,
        entryKey: browserEntryKey() ?? event.state?.[ENTRY_KEY],
      };
    };

    window.addEventListener("scroll", savePosition, { passive: true });
    window.addEventListener("click", savePosition, { capture: true, passive: true });
    window.addEventListener("popstate", onPopState, true);
    return () => {
      restoration.current?.abort();
      window.removeEventListener("scroll", savePosition);
      window.removeEventListener("click", savePosition, true);
      window.removeEventListener("popstate", onPopState, true);
    };
  }, []);

  useLayoutEffect(() => {
    const path = window.location.pathname;
    const previousPath = currentPath.current;
    currentPath.current = path;
    if (previousPath === path) return;

    restoration.current?.abort();
    const traversal = historyNavigation.current;
    historyNavigation.current = null;

    // Initial loads and fragment targets use the browser's normal behavior.
    if (previousPath === null || !isStorefront(path) || window.location.hash) return;

    if (traversal?.href === window.location.href) {
      if (traversal.entryKey === undefined) return;
      const top = positions.current.get(traversal.entryKey);
      rememberEntry(traversal.entryKey);
      if (top === undefined) return;

      const controller = new AbortController();
      restoration.current = controller;
      restoreWhenReachable(top, traversal.href, controller);
      return;
    }

    window.scrollTo({ top: 0, behavior: "instant" });
    positions.current.set(rememberEntry(), 0);
  }, [pathname]);

  return null;
}
