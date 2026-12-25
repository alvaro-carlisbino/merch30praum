"use client";
import Link from "next/link";
import { AnimatePresence, motion } from "motion/react";
import { useCart } from "@/lib/cart/store";
import { useDialog } from "@/lib/utils/use-dialog";
import { CartLineItem } from "./CartLineItem";
import { CartNotice, CartSummary } from "./CartSummary";

export function CartDrawer() {
  const isOpen = useCart((s) => s.isDrawerOpen);
  return <AnimatePresence>{isOpen && <DrawerPanel key="sacola" />}</AnimatePresence>;
}

function DrawerPanel() {
  const { cart, status, closeDrawer, refresh } = useCart();
  const panel = useDialog<HTMLElement>(true, closeDrawer);
  const hasLines = Boolean(cart?.lines.length);
  return (
    <motion.div className="fixed inset-0 z-[70]" initial="hidden" animate="visible" exit="hidden">
      <motion.div
        aria-hidden
        className="absolute inset-0"
        style={{ background: "var(--overlay)" }}
        variants={{ hidden: { opacity: 0 }, visible: { opacity: 1 } }}
        transition={{ duration: 0.25 }}
        onClick={closeDrawer}
      />
      <motion.aside
        ref={panel}
        role="dialog"
        aria-modal="true"
        aria-label="Sacola"
        tabIndex={-1}
        className="absolute right-0 top-0 flex h-full w-full max-w-md flex-col outline-none"
        style={{ background: "var(--bg)", color: "var(--fg)", borderLeft: "1px solid var(--border)" }}
        variants={{ hidden: { x: "100%" }, visible: { x: 0 } }}
        transition={{ type: "tween", duration: 0.4, ease: [0.7, 0, 0.3, 1] }}
      >
        <header className="flex items-center justify-between border-b border-border px-6 py-5">
          <h2 className="font-display text-sm uppercase tracking-[0.25em]">Sua sacola</h2>
          <button
            type="button"
            onClick={closeDrawer}
            className="-mr-2 px-2 py-2 text-xs uppercase tracking-widest opacity-70 hover:opacity-100"
          >
            Fechar
          </button>
        </header>
        <div className="flex-1 overflow-y-auto overscroll-contain">
          {hasLines ? (
            <ul className="divide-y divide-border">
              {cart!.lines.map((line) => (
                <CartLineItem key={line.id} line={line} variant="drawer" onNavigate={closeDrawer} />
              ))}
            </ul>
          ) : status === "loading" ? (
            <p className="px-6 py-8 text-sm text-muted">Carregando...</p>
          ) : status === "error" ? (
            <div className="px-6 py-12 text-center">
              <p className="mb-6 text-sm text-muted">Não deu para abrir a sacola agora.</p>
              <button
                type="button"
                onClick={() => void refresh()}
                className="border border-border px-4 py-3 text-xs uppercase tracking-widest hover:border-accent"
              >
                Tentar de novo
              </button>
            </div>
          ) : (
            <div className="px-6 py-12 text-center">
              <p className="mb-2 font-display text-2xl">Vazia por enquanto</p>
              <div className="mb-6">
                <CartNotice />
              </div>
              <Link
                href="/catalogo?disponivel=1"
                onClick={closeDrawer}
                className="inline-block border border-border px-4 py-3 text-xs uppercase tracking-widest hover:border-accent"
              >
                Ver o que tem em estoque
              </Link>
            </div>
          )}
        </div>
        {hasLines && (
          <footer className="space-y-3 border-t border-border px-6 py-5">
            <CartSummary cart={cart!} />
            <Link
              href="/cart"
              onClick={closeDrawer}
              className="block py-1 text-center text-[10px] uppercase tracking-widest text-muted hover:text-fg"
            >
              Ver sacola completa
            </Link>
          </footer>
        )}
      </motion.aside>
    </motion.div>
  );
}
