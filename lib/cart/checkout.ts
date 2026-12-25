import type { Cart } from "@/lib/shopify/types";
import { STORE_DOMAIN } from "@/lib/shopify/config";

export const MAX_PER_ITEM = 5;

// Leva a sacola para o checkout oficial e marca a origem, para a venda aparecer
// na Shopify como vinda do site. Só aceita endereço da própria loja.
export function checkoutHref(cart: Cart): string | null {
  try {
    const url = new URL(cart.checkoutUrl);
    const isStore = url.hostname === STORE_DOMAIN || url.hostname.endsWith(".myshopify.com");
    if (url.protocol !== "https:" || !isStore) return null;
    url.searchParams.set("utm_source", "30praum-site");
    url.searchParams.set("utm_medium", "sacola");
    return url.toString();
  } catch {
    return null;
  }
}
