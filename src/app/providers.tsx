// app/providers.tsx
"use client";

import { Provider } from "react-redux";
import { store } from "@/lib/store";
import { StorefrontCatalogProvider } from "@/hooks/useProducts";

export function Providers({ children }: { children: React.ReactNode }) {
  return <Provider store={store}><StorefrontCatalogProvider>{children}</StorefrontCatalogProvider></Provider>;
}
