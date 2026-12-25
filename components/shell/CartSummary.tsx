"use client";
import { useCart } from "@/lib/cart/store";
import { checkoutHref } from "@/lib/cart/checkout";
import { OFFICIAL_STORE, STORE_POLICY } from "@/lib/shop/official-store";
import { formatMoney } from "@/lib/utils/format-money";
import type { Cart } from "@/lib/shopify/types";

export function CartNotice() {
  const notice = useCart((s) => s.notice);
  return (
    <div role="status" aria-live="polite">
      {notice && (
        <p className="text-xs leading-relaxed" style={{ color: "var(--accent)" }}>
          {notice}
        </p>
      )}
    </div>
  );
}

export function CartSummary({ cart, large }: { cart: Cart; large?: boolean }) {
  const busy = useCart((s) => s.busy);
  // Com peça esgotada no meio, o checkout da loja recusaria a sacola inteira.
  const blocked = busy || cart.lines.some((l) => !l.available);
  return (
    <div className="space-y-4">
      <CartNotice />
      <div className="flex items-baseline justify-between">
        <span className="text-xs uppercase tracking-widest text-muted">Subtotal</span>
        <span className={`font-display tabular-nums ${large ? "text-2xl" : "text-lg"}`}>{formatMoney(cart.subtotal)}</span>
      </div>
      <p className="text-xs leading-relaxed text-muted">
        Frete e pagamento no checkout da 30praum.store. {STORE_POLICY.shipping}.
      </p>
      <a
        href={blocked ? undefined : (checkoutHref(cart) ?? OFFICIAL_STORE)}
        aria-disabled={blocked || undefined}
        className="block w-full py-4 text-center text-xs font-medium uppercase tracking-[0.3em] transition-opacity hover:opacity-90 aria-disabled:cursor-not-allowed aria-disabled:opacity-50"
        style={{ background: "var(--accent)", color: "var(--bg)" }}
      >
        Finalizar compra
      </a>
    </div>
  );
}
