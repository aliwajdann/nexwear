'use client';

import { createContext, useContext, useEffect, useState, type ReactNode } from 'react';
import { usePathname } from 'next/navigation';
import type { PublicCatalog } from '@/lib/storefrontCatalog';

type CatalogState = PublicCatalog & { loading: boolean; error: boolean };
const empty = { products: [], collections: [], loading: true, error: false };
const CatalogContext = createContext<CatalogState>(empty);

export function StorefrontCatalogProvider({ children }: { children: ReactNode }) {
  const [catalog, setCatalog] = useState<CatalogState>(empty);
  const pathname = usePathname();
  useEffect(() => {
    if (pathname.startsWith('/admin')) return;
    const controller = new AbortController();
    fetch('/api/catalog', { signal: controller.signal, cache: 'no-store' }).then(response => {
      if (!response.ok) throw new Error('Catalog could not be loaded.');
      return response.json() as Promise<PublicCatalog>;
    }).then(result => {
      if (!controller.signal.aborted) setCatalog({ ...result, loading: false, error: false });
    }).catch(() => {
      if (!controller.signal.aborted) setCatalog({ ...empty, loading: false, error: true });
    });
    return () => controller.abort();
  }, [pathname]);
  return <CatalogContext.Provider value={catalog}>{children}</CatalogContext.Provider>;
}

export default function useProducts() {
  return useContext(CatalogContext);
}
