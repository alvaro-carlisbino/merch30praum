// O que a sacola guarda no aparelho: o id do carrinho na loja e a quantidade,
// para o contador do header aparecer sem nenhuma requisição.
const KEY = "30praum:sacola";

export interface SavedCart {
  id: string;
  quantity: number;
}

// Só aceita id de carrinho da Shopify: o valor vem do aparelho e pode ter sido mexido.
const CART_ID = /^gid:\/\/shopify\/Cart\/[\w-]+(\?key=[\w-]+)?$/;

export function parseSavedCart(raw: string | null): SavedCart | null {
  if (!raw) return null;
  try {
    const { id, quantity } = JSON.parse(raw) as Partial<SavedCart>;
    if (typeof id !== "string" || !CART_ID.test(id)) return null;
    return { id, quantity: Number.isInteger(quantity) && quantity! > 0 ? quantity! : 0 };
  } catch {
    return null;
  }
}

// Navegação privada e armazenamento cheio lançam erro; a sacola segue só na memória.
export function readSavedCart(): SavedCart | null {
  try {
    return parseSavedCart(window.localStorage.getItem(KEY));
  } catch {
    return null;
  }
}

export function writeSavedCart(cart: SavedCart | null): void {
  try {
    if (cart) window.localStorage.setItem(KEY, JSON.stringify(cart));
    else window.localStorage.removeItem(KEY);
  } catch {}
}

export function isCartStorageEvent(e: StorageEvent): boolean {
  return e.key === KEY || e.key === null;
}
