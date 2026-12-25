"use client";
import { create } from "zustand";
import type { Cart } from "@/lib/shopify/types";
import { CartError, addLine, createCart, fetchCart, removeLine, updateLine, type CartChange } from "@/lib/shopify/cart-api";
import { MAX_PER_ITEM } from "./checkout";
import { readSavedCart, writeSavedCart } from "./storage";

export type CartStatus = "idle" | "loading" | "ready" | "error";

interface CartState {
  cart: Cart | null;
  count: number;
  status: CartStatus;
  busy: boolean;
  // Aviso para quem está comprando: falta de estoque, limite, falha de conexão.
  notice: string | null;
  isDrawerOpen: boolean;
  openDrawer: () => void;
  closeDrawer: () => void;
  restore: () => void;
  refresh: () => Promise<void>;
  add: (variantId: string, quantity: number) => Promise<boolean>;
  setQuantity: (lineId: string, quantity: number) => Promise<void>;
}

const OFFLINE = "Não deu para falar com a loja agora. Tenta de novo em instantes.";

function quantityOf(cart: Cart | null, variantId: string): number {
  return cart?.lines.filter((l) => l.variantId === variantId).reduce((n, l) => n + l.quantity, 0) ?? 0;
}

export const useCart = create<CartState>((set, get) => {
  // Uma mudança por vez: dois toques rápidos no "+" não se atropelam.
  let queue: Promise<unknown> = Promise.resolve();
  function enqueue<T>(job: () => Promise<T>): Promise<T> {
    const run = queue.then(job, job);
    queue = run.catch(() => {});
    return run;
  }

  function accept(cart: Cart | null) {
    writeSavedCart(cart ? { id: cart.id, quantity: cart.totalQuantity } : null);
    set({ cart, count: cart?.totalQuantity ?? 0, status: "ready" });
  }

  async function load(): Promise<Cart | null> {
    const saved = readSavedCart();
    // A loja devolve null quando o carrinho venceu ou já virou pedido.
    const cart = saved ? await fetchCart(saved.id) : null;
    accept(cart);
    return cart;
  }

  function apply({ cart, warning }: CartChange) {
    accept(cart);
    set({ notice: warning });
  }

  function fail(err: unknown) {
    set({ notice: err instanceof CartError ? err.message : OFFLINE });
  }

  return {
    cart: null,
    count: 0,
    status: "idle",
    busy: false,
    notice: null,
    isDrawerOpen: false,

    openDrawer: () => {
      set({ isDrawerOpen: true });
      void get().refresh();
    },
    closeDrawer: () => set({ isDrawerOpen: false, notice: null }),

    restore: () => {
      const saved = readSavedCart();
      // Outra aba esvaziou ou trocou a sacola: o que está na memória não vale mais.
      if (get().cart && get().cart?.id !== saved?.id) set({ cart: null, status: "idle" });
      set({ count: saved?.quantity ?? 0 });
    },

    refresh: () =>
      enqueue(async () => {
        if (!get().cart) set({ status: "loading" });
        try {
          await load();
        } catch {
          set({ status: get().cart ? "ready" : "error" });
        }
      }),

    add: (variantId, quantity) =>
      enqueue(async () => {
        set({ busy: true, notice: null });
        try {
          const current = await load();
          const before = quantityOf(current, variantId);
          const room = MAX_PER_ITEM - before;
          if (room <= 0) {
            set({ notice: `O limite é de ${MAX_PER_ITEM} por peça, e elas já estão na sacola.` });
            return false;
          }
          const amount = Math.min(quantity, room);
          apply(current ? await addLine(current.id, variantId, amount) : await createCart(variantId, amount));
          const added = quantityOf(get().cart, variantId) - before;
          if (added > 0 && amount < quantity && !get().notice) {
            set({ notice: `${added === 1 ? "Entrou só 1" : `Entraram só ${added}`}: o limite é de ${MAX_PER_ITEM} por peça.` });
          }
          return added > 0;
        } catch (err) {
          fail(err);
          return false;
        } finally {
          set({ busy: false });
        }
      }),

    setQuantity: (lineId, quantity) =>
      enqueue(async () => {
        const { cart } = get();
        if (!cart) return;
        set({ busy: true, notice: null });
        try {
          apply(
            quantity < 1
              ? await removeLine(cart.id, lineId)
              : await updateLine(cart.id, lineId, Math.min(quantity, MAX_PER_ITEM)),
          );
        } catch (err) {
          fail(err);
        } finally {
          set({ busy: false });
        }
      }),
  };
});
