"use client";
import { useSearchParams } from "next/navigation";
import {
  ARTIST_DROP,
  ARTIST_LABEL,
  NO_FILTERS,
  allSizes,
  applyCatalogFilters,
  parseCatalogFilters,
  type CatalogFilters as Filters,
} from "@/lib/shop/catalog";
import { CATEGORIES } from "@/lib/shop/categories";
import type { CMSProduct } from "@/lib/shop/static-products";
import { CatalogFilters } from "./CatalogFilters";
import { CatalogGrid } from "./CatalogGrid";
import { CatalogSort } from "./CatalogSort";

// A página é estática e sai pronta da CDN com o catálogo inteiro. O filtro roda
// no navegador, sem ida ao servidor a cada toque.
export function CatalogFromUrl({ products }: { products: CMSProduct[] }) {
  return <CatalogView products={products} filters={parseCatalogFilters(useSearchParams())} />;
}

export function CatalogView({ products, filters = NO_FILTERS }: { products: CMSProduct[]; filters?: Filters }) {
  const items = applyCatalogFilters(products, filters);
  const heading = filters.artista
    ? ARTIST_LABEL[filters.artista]
    : (CATEGORIES.find((c) => c.slug === filters.categoria)?.label ?? "Catálogo");
  const sub = filters.artista ? ARTIST_DROP[filters.artista] : "Loja oficial · tudo que está no ar";
  return (
    <>
      <header className="mb-8 flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1
            className="font-display uppercase leading-[0.92]"
            style={{ fontSize: "clamp(2rem, 4.6vw, 3.6rem)", letterSpacing: "-0.02em" }}
          >
            {heading}
          </h1>
          <p className="mt-2 text-sm text-muted">{sub}</p>
        </div>
        <CatalogSort filters={filters} />
      </header>
      <div className="grid gap-8 lg:grid-cols-[240px_1fr] lg:gap-12">
        <div className="min-w-0 lg:sticky lg:top-20 lg:self-start">
          <CatalogFilters
            filters={filters}
            sizes={allSizes(products)}
            categories={products.map((p) => p.category)}
            total={items.length}
          />
        </div>
        <CatalogGrid items={items} />
      </div>
    </>
  );
}
