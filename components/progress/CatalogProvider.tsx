"use client";
import { createContext, useContext, type ReactNode } from "react";
import type { Catalog } from "@/lib/learning";

const CatalogContext = createContext<Catalog | null>(null);

/** Makes the slim content catalog (built at build time) available to client components. */
export function CatalogProvider({ catalog, children }: { catalog: Catalog; children: ReactNode }) {
  return <CatalogContext value={catalog}>{children}</CatalogContext>;
}

export function useCatalog(): Catalog {
  const catalog = useContext(CatalogContext);
  if (!catalog) throw new Error("useCatalog must be used inside <CatalogProvider>");
  return catalog;
}
