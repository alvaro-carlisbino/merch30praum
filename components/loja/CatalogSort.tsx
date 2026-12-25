"use client";
import { SORT_OPTIONS, buildCatalogHref, type CatalogFilters, type SortKey } from "@/lib/shop/catalog";

export function CatalogSort({ filters }: { filters: CatalogFilters }) {
  return (
    <label className="inline-flex items-center gap-3 text-[11px] uppercase tracking-[0.2em] text-muted">
      Ordenar
      <select
        value={filters.ordem}
        onChange={(e) =>
          window.history.replaceState(null, "", buildCatalogHref({ ...filters, ordem: e.target.value as SortKey }))
        }
        className="rounded-full border bg-transparent px-4 py-2 text-[11px] uppercase tracking-[0.18em] outline-none focus-visible:border-accent"
        style={{ borderColor: "var(--border)", color: "var(--fg)" }}
      >
        {SORT_OPTIONS.map((o) => (
          <option key={o.value} value={o.value} style={{ color: "#0a0a0a" }}>
            {o.label}
          </option>
        ))}
      </select>
    </label>
  );
}
