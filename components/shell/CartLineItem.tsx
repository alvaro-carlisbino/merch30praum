"use client";
import Image from "next/image";
import Link from "next/link";
import { useCart } from "@/lib/cart/store";
import { MAX_PER_ITEM } from "@/lib/cart/checkout";
import { formatMoney } from "@/lib/utils/format-money";
import type { CartLine } from "@/lib/shopify/types";

const SIZES = {
  drawer: { row: "gap-4 px-6 py-4", image: "h-24 w-20", px: "80px", title: "text-sm font-medium", step: "h-8 w-8 text-xs", qty: "px-2 text-xs" },
  page: { row: "gap-4 py-6 sm:gap-6", image: "h-32 w-24 sm:h-40 sm:w-32", px: "128px", title: "font-display text-lg", step: "h-10 w-10 text-sm", qty: "px-3 text-sm" },
};

export function CartLineItem({ line, variant, onNavigate }: { line: CartLine; variant: keyof typeof SIZES; onNavigate?: () => void }) {
  const busy = useCart((s) => s.busy);
  const setQuantity = useCart((s) => s.setQuantity);
  const size = SIZES[variant];
  const step = `${size.step} inline-flex items-center justify-center hover:bg-border disabled:cursor-not-allowed disabled:opacity-40`;
  const showSize = !/^(default title|tamanho [uú]nico)$/i.test(line.size);
  return (
    <li className={`flex ${size.row}`}>
      <div className={`relative shrink-0 overflow-hidden rounded-lg bg-white ${size.image}`}>
        {line.image && (
          <Image src={line.image} alt="" fill sizes={size.px} className="object-cover" unoptimized />
        )}
      </div>
      <div className="flex min-w-0 flex-1 flex-col">
        <div className="flex items-start justify-between gap-3">
          <Link href={`/produto/${line.handle}`} onClick={onNavigate} className={`min-w-0 ${size.title} hover:text-accent`}>
            {line.title}
          </Link>
          <span className="shrink-0 text-sm tabular-nums">{formatMoney(line.total)}</span>
        </div>
        <p className="mt-0.5 text-xs text-muted">{showSize ? `Tamanho ${line.size}` : "Tamanho único"}</p>
        {!line.available && (
          <p className="mt-1 text-xs" style={{ color: "var(--accent)" }}>
            Esgotou. Tira da sacola para continuar.
          </p>
        )}
        <div className="mt-auto flex items-center gap-3 pt-3">
          <div className="inline-flex items-center border border-border">
            <button
              type="button"
              onClick={() => setQuantity(line.id, line.quantity - 1)}
              disabled={busy}
              className={step}
              aria-label={`Diminuir ${line.title}`}
            >
              −
            </button>
            <span className={`${size.qty} text-center tabular-nums`} aria-live="polite">
              {line.quantity}
            </span>
            <button
              type="button"
              onClick={() => setQuantity(line.id, line.quantity + 1)}
              disabled={busy || line.quantity >= MAX_PER_ITEM}
              className={step}
              aria-label={`Aumentar ${line.title}`}
            >
              +
            </button>
          </div>
          <button
            type="button"
            onClick={() => setQuantity(line.id, 0)}
            disabled={busy}
            aria-label={`Remover ${line.title}`}
            className="py-2 text-[10px] uppercase tracking-widest text-muted hover:text-accent disabled:opacity-40"
          >
            Remover
          </button>
        </div>
      </div>
    </li>
  );
}
