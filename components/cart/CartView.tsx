"use client";
import Link from "next/link";
import { useEffect } from "react";
import { CartLineItem } from "@/components/shell/CartLineItem";
import { CartNotice, CartSummary } from "@/components/shell/CartSummary";
import { useCart } from "@/lib/cart/store";
import { ARTIST_FILTERS, buildCatalogHref } from "@/lib/shop/catalog";

const ACTION = "border border-border px-4 py-3 text-xs uppercase tracking-widest hover:border-accent";

export function CartView() {
  const { cart, status, refresh } = useCart();
  useEffect(() => {
    void refresh();
  }, [refresh]);

  if (cart?.lines.length) {
    return (
      <section className="mx-auto max-w-screen-2xl px-4 py-12 sm:px-8">
        <h1 className="mb-10 font-display text-4xl sm:text-5xl">
          Sacola · {cart.totalQuantity} {cart.totalQuantity === 1 ? "peça" : "peças"}
        </h1>
        <div className="grid grid-cols-1 gap-12 lg:grid-cols-[minmax(0,1fr)_360px]">
          <ul className="divide-y divide-border">
            {cart.lines.map((line) => (
              <CartLineItem key={line.id} line={line} variant="page" />
            ))}
          </ul>
          <aside className="h-fit border border-border p-6 lg:sticky lg:top-20">
            <CartSummary cart={cart} large />
          </aside>
        </div>
      </section>
    );
  }

  const failed = status === "error";
  const waiting = status === "idle" || status === "loading";
  return (
    <section className="mx-auto max-w-screen-md px-4 py-32 text-center sm:px-8" aria-busy={waiting}>
      <h1 className="font-display text-4xl leading-tight sm:text-6xl">
        {waiting ? "Abrindo a sacola" : failed ? "A sacola não abriu" : "Sacola vazia por enquanto"}
      </h1>
      {failed && (
        <div className="mt-8 flex flex-col items-center gap-4">
          <p className="text-muted">Não deu para falar com a loja agora.</p>
          <button type="button" onClick={() => void refresh()} className={ACTION}>
            Tentar de novo
          </button>
        </div>
      )}
      {!waiting && !failed && (
        <>
          <div className="mt-4">
            <CartNotice />
          </div>
          <div className="mt-8 flex flex-wrap justify-center gap-2">
            {ARTIST_FILTERS.map((a) => (
              <Link key={a.slug} href={buildCatalogHref({ artista: a.slug, disponivel: true })} className={ACTION}>
                {a.label}
              </Link>
            ))}
          </div>
        </>
      )}
    </section>
  );
}
