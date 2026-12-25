"use client";
import Link from "next/link";
import { useEffect, useState, type ReactNode } from "react";
import { MAX_PER_ITEM } from "@/lib/cart/checkout";
import { useCart } from "@/lib/cart/store";
import type { ProductColor } from "@/lib/shop/catalog";
import { STORE_POLICY } from "@/lib/shop/official-store";
import type { ProductVariant } from "@/lib/shop/static-products";
import { fetchStock } from "@/lib/shopify/cart-api";
import type { SizeTable } from "@/lib/shopify/types";
import { SizeGuide } from "./SizeGuide";

export type SiblingColor = { handle: string; color: ProductColor };

interface Props {
  handle: string;
  title: string;
  priceLabel: string;
  compareAtLabel?: string;
  // Vazio quando a loja não respondeu ou a peça saiu de venda.
  variants: ProductVariant[];
  soldOut: boolean;
  stockNote?: string;
  artistLabel?: string;
  currentColor: ProductColor | null;
  siblings: SiblingColor[];
  externalUrl: string;
  sizeTable: SizeTable | null;
  // Para onde mandar quem chegou numa peça esgotada.
  inStockHref: string;
  children?: ReactNode;
}

export function ProductPurchasePanel({
  handle,
  title,
  priceLabel,
  compareAtLabel,
  variants: initialVariants,
  soldOut: initialSoldOut,
  stockNote,
  artistLabel,
  currentColor,
  siblings,
  externalUrl,
  sizeTable,
  inStockHref,
  children,
}: Props) {
  const [stock, setStock] = useState<Record<string, boolean> | null>(null);
  const [picked, setPicked] = useState<string | null>(null);
  const [qty, setQty] = useState(1);
  const [state, setState] = useState<"idle" | "adding" | "added">("idle");
  const add = useCart((s) => s.add);
  const openDrawer = useCart((s) => s.openDrawer);
  const notice = useCart((s) => s.notice);
  const isDrawerOpen = useCart((s) => s.isDrawerOpen);

  // A página vem pronta do cache; o estoque é conferido na loja quando ela abre.
  const hasVariants = initialVariants.length > 0;
  useEffect(() => {
    if (!hasVariants) return;
    let active = true;
    fetchStock(handle)
      .then((s) => active && s && setStock(s))
      .catch(() => {});
    return () => {
      active = false;
    };
  }, [handle, hasVariants]);

  // Aviso de uma peça não acompanha a visita para a próxima página.
  useEffect(() => () => useCart.setState({ notice: null }), [handle]);

  const variants = stock ? initialVariants.map((v) => ({ ...v, available: stock[v.id] ?? false })) : initialVariants;
  const soldOut = hasVariants ? variants.every((v) => !v.available) : initialSoldOut;
  const single = variants.length === 1 ? variants[0] : null;
  const selected = variants.find((v) => v.available && v.id === (single?.id ?? picked)) ?? null;
  const left = variants.filter((v) => v.available).map((v) => v.label);
  const lowStock = !single && left.length > 0 && left.length <= 2;

  async function handleAdd() {
    if (!selected || state === "adding") return;
    setState("adding");
    const added = await add(selected.id, qty);
    if (!added) {
      setState("idle");
      return;
    }
    setState("added");
    openDrawer();
    setTimeout(() => setState("idle"), 2500);
  }

  const ctaLabel = soldOut
    ? "Esgotado"
    : state === "adding"
      ? "Adicionando..."
      : state === "added"
        ? "Na sacola"
        : !selected
          ? "Selecione o tamanho"
          : "Adicionar na sacola";

  return (
    <div
      className="rounded-3xl border p-6 sm:p-8"
      style={{
        background: "color-mix(in srgb, var(--fg) 4%, var(--bg))",
        borderColor: "var(--border)",
      }}
    >
      {artistLabel && <p className="mb-3 text-[10px] uppercase tracking-[0.3em] text-muted">{artistLabel}</p>}
      <h1
        className="font-display uppercase leading-tight"
        style={{ fontSize: "clamp(1.6rem, 2.6vw, 2.2rem)", letterSpacing: "0.02em" }}
      >
        {title}
      </h1>
      <div className="mt-6 flex flex-wrap items-baseline gap-x-3 gap-y-1">
        {compareAtLabel && (
          <p className="font-display text-lg tabular-nums text-muted line-through">
            <span className="sr-only">De </span>
            {compareAtLabel}
          </p>
        )}
        <p className="font-display tabular-nums" style={{ fontSize: "clamp(1.5rem, 2vw, 2rem)" }}>
          {priceLabel}
        </p>
      </div>

      {(currentColor || siblings.length > 0) && (
        <fieldset className="mt-8">
          <legend className="mb-3 flex items-center justify-between gap-3 text-sm">
            <span>Cor</span>
            <span className="text-xs text-muted">{currentColor?.label ?? "Única"}</span>
          </legend>
          <div className="flex flex-wrap items-center gap-3">
            {currentColor && (
              <span
                role="img"
                aria-label={`${currentColor.label} (atual)`}
                className="h-9 w-9 rounded-full"
                style={{
                  background: currentColor.hex,
                  boxShadow: "0 0 0 2px var(--accent), 0 0 0 4px var(--bg)",
                }}
              />
            )}
            {siblings.map((s) => (
              <Link
                key={s.handle}
                href={`/produto/${s.handle}`}
                aria-label={`Ver em ${s.color.label}`}
                data-cursor={s.color.label}
                className="h-9 w-9 rounded-full transition-transform hover:scale-105"
                style={{ background: s.color.hex, boxShadow: "0 0 0 1px rgba(255,255,255,0.25)" }}
              />
            ))}
          </div>
        </fieldset>
      )}

      {variants.length > 1 && (
        <fieldset className="mt-7">
          <legend className="mb-3 flex w-full items-center justify-between gap-3 text-sm">
            <span>Tamanho</span>
            {sizeTable && <SizeGuide table={sizeTable} selected={selected?.label} />}
          </legend>
          <div className="flex flex-wrap items-center gap-2">
            {variants.map((v) => {
              const isActive = v.id === selected?.id;
              const off = !v.available;
              return (
                <button
                  key={v.id}
                  type="button"
                  onClick={() => setPicked(v.id)}
                  disabled={off}
                  aria-pressed={isActive}
                  aria-label={off ? `${v.label}, esgotado` : v.label}
                  data-cursor={off ? `${v.label} esgotado` : `Tamanho ${v.label}`}
                  className="flex h-11 min-w-[44px] items-center justify-center rounded-full px-3 text-xs uppercase transition-colors disabled:cursor-not-allowed"
                  style={{
                    background: isActive ? "#ffffff" : "rgba(255,255,255,0.08)",
                    color: isActive ? "#0a0a0a" : off ? "rgba(255,255,255,0.35)" : "var(--fg)",
                    border: "1px solid rgba(255,255,255,0.18)",
                    textDecoration: off ? "line-through" : "none",
                  }}
                >
                  {v.label}
                </button>
              );
            })}
          </div>
          {lowStock && (
            <p className="mt-3 text-xs" style={{ color: "var(--accent)" }}>
              Últimas unidades: só {left.join(" e ")} em estoque.
            </p>
          )}
        </fieldset>
      )}

      {single && (
        <div className="mt-7 flex items-center justify-between gap-3 text-sm text-muted">
          <span>Tamanho único</span>
          {sizeTable && <SizeGuide table={sizeTable} />}
        </div>
      )}

      {!soldOut && hasVariants && (
        <fieldset className="mt-7">
          <legend className="mb-3 text-sm">Quantidade</legend>
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={() => setQty((q) => Math.max(1, q - 1))}
              disabled={qty <= 1}
              className="inline-flex h-11 w-11 items-center justify-center rounded-full border transition-colors enabled:hover:bg-white enabled:hover:text-black disabled:opacity-40"
              style={{ borderColor: "var(--border)" }}
              aria-label="Diminuir quantidade"
            >
              −
            </button>
            <span className="w-8 text-center font-display text-lg tabular-nums" aria-live="polite">{qty}</span>
            <button
              type="button"
              onClick={() => setQty((q) => Math.min(MAX_PER_ITEM, q + 1))}
              disabled={qty >= MAX_PER_ITEM}
              className="inline-flex h-11 w-11 items-center justify-center rounded-full border transition-colors enabled:hover:bg-white enabled:hover:text-black disabled:opacity-40"
              style={{ borderColor: "var(--border)" }}
              aria-label="Aumentar quantidade"
            >
              +
            </button>
          </div>
        </fieldset>
      )}

      {!hasVariants && !soldOut ? (
        <a
          href={externalUrl}
          target="_blank"
          rel="noreferrer noopener"
          data-cursor="30praum.store"
          className="mt-8 inline-flex w-full items-center justify-center rounded-full px-6 py-4 text-sm font-medium transition-opacity hover:opacity-90"
          style={{ background: "#ffffff", color: "#0a0a0a" }}
        >
          Comprar na 30praum.store
        </a>
      ) : (
        <button
          type="button"
          onClick={handleAdd}
          disabled={!selected || state === "adding"}
          data-cursor={soldOut ? "Esgotado" : "Adicionar"}
          className="mt-8 inline-flex w-full items-center justify-center rounded-full px-6 py-4 text-sm font-medium transition-opacity hover:opacity-90 disabled:cursor-not-allowed disabled:opacity-50"
          style={{ background: state === "added" ? "#37d18a" : "#ffffff", color: "#0a0a0a" }}
        >
          {ctaLabel}
        </button>
      )}

      {soldOut && (
        <Link
          href={inStockHref}
          className="mt-3 inline-flex w-full items-center justify-center rounded-full border px-6 py-3 text-xs uppercase tracking-[0.22em] transition-colors hover:bg-white hover:text-black"
          style={{ borderColor: "var(--border)" }}
        >
          Ver o que tem em estoque
        </Link>
      )}

      <div role="status" aria-live="polite">
        {notice && !isDrawerOpen && (
          <p className="mt-3 text-xs leading-relaxed" style={{ color: "var(--accent)" }}>
            {notice}
          </p>
        )}
      </div>

      <ul className="mt-6 space-y-1.5 text-xs leading-relaxed text-muted">
        <li>{stockNote ?? "Enviado em security bag lacrada"}</li>
        <li>{STORE_POLICY.shipping}</li>
        <li>{STORE_POLICY.exchange}</li>
        <li>
          Dúvidas:{" "}
          <a href={`mailto:${STORE_POLICY.support}`} className="underline underline-offset-2 hover:text-fg">
            {STORE_POLICY.support}
          </a>
        </li>
      </ul>
      {children}
    </div>
  );
}
