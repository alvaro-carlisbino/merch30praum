"use client";
import { useEffect } from "react";
import { useCart } from "@/lib/cart/store";
import { isCartStorageEvent } from "@/lib/cart/storage";

export function CartButton() {
  const count = useCart((s) => s.count);
  const openDrawer = useCart((s) => s.openDrawer);
  const restore = useCart((s) => s.restore);
  useEffect(() => {
    restore();
    const onStorage = (e: StorageEvent) => {
      if (isCartStorageEvent(e)) restore();
    };
    window.addEventListener("storage", onStorage);
    return () => window.removeEventListener("storage", onStorage);
  }, [restore]);
  if (count <= 0) return null;
  return (
    <button
      type="button"
      onClick={openDrawer}
      aria-haspopup="dialog"
      aria-label={`Abrir sacola, ${count} ${count === 1 ? "peça" : "peças"}`}
      className="relative flex items-center gap-2 px-1 py-2 text-[10px] uppercase tracking-widest transition-colors hover:text-accent sm:px-3 sm:text-xs"
    >
      <span>Sacola</span>
      <span
        className="inline-flex h-5 min-w-5 items-center justify-center rounded-full border border-border px-1.5 text-[10px] tabular-nums"
        style={{ background: "color-mix(in srgb, var(--fg) 8%, transparent)" }}
      >
        {count}
      </span>
    </button>
  );
}
