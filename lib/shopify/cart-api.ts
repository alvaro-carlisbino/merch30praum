// Sacola falando direto do navegador com a loja oficial. Nenhum pedido passa pelo
// nosso servidor: em dia de drop, cada comprador usa a própria conexão e a Shopify
// não limita tráfego de comprador.
import { STOREFRONT_ENDPOINT } from "./config";
import { CART_CREATE, CART_GET, CART_LINES_ADD, CART_LINES_REMOVE, CART_LINES_UPDATE, PRODUCT_STOCK } from "./queries";
import type { Cart, ShopifyMoney } from "./types";

const TIMEOUT_MS = 10_000;

type Edges<T> = { edges: Array<{ node: T }> };

interface RawCart {
  id: string;
  checkoutUrl: string;
  totalQuantity: number;
  cost: { subtotalAmount: ShopifyMoney };
  lines: Edges<{
    id: string;
    quantity: number;
    cost: { totalAmount: ShopifyMoney; amountPerQuantity: ShopifyMoney };
    merchandise: {
      id: string;
      title: string;
      availableForSale: boolean;
      image: { url: string } | null;
      product: { handle: string; title: string; featuredImage: { url: string } | null };
    };
  }>;
}

interface CartResult {
  cart: RawCart | null;
  userErrors: Array<{ message: string }>;
  warnings: Array<{ code: string; message: string }>;
}

// Erro com texto da própria loja, que pode ser mostrado para quem está comprando.
export class CartError extends Error {}

async function storefront<T>(query: string, variables: Record<string, unknown>): Promise<T> {
  const res = await fetch(STOREFRONT_ENDPOINT, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ query, variables }),
    credentials: "omit",
    signal: AbortSignal.timeout(TIMEOUT_MS),
  });
  if (!res.ok) throw new Error(`loja respondeu ${res.status}`);
  const json = (await res.json()) as { data?: T; errors?: Array<{ message: string }> };
  if (json.errors?.length || !json.data) throw new Error(json.errors?.[0]?.message ?? "resposta vazia");
  return json.data;
}

function toCart(raw: RawCart): Cart {
  return {
    id: raw.id,
    checkoutUrl: raw.checkoutUrl,
    totalQuantity: raw.totalQuantity,
    subtotal: raw.cost.subtotalAmount,
    lines: raw.lines.edges.filter(({ node }) => node.quantity > 0).map(({ node }) => ({
      id: node.id,
      quantity: node.quantity,
      variantId: node.merchandise.id,
      size: node.merchandise.title,
      handle: node.merchandise.product.handle,
      title: node.merchandise.product.title,
      image: node.merchandise.image?.url ?? node.merchandise.product.featuredImage?.url ?? null,
      available: node.merchandise.availableForSale,
      unitPrice: node.cost.amountPerQuantity,
      total: node.cost.totalAmount,
    })),
  };
}

export interface CartChange {
  cart: Cart | null;
  // Aviso da loja sobre a mudança, como quantidade reduzida por falta de estoque.
  warning: string | null;
}

// Peça esgotada fica no carrinho da Shopify com quantidade zero, e a loja repete o
// aviso dela a cada mudança. Tirando a linha, o aviso aparece uma vez só.
async function dropSoldOut(raw: RawCart): Promise<RawCart> {
  const lineIds = raw.lines.edges.filter(({ node }) => node.quantity < 1).map(({ node }) => node.id);
  if (!lineIds.length) return raw;
  try {
    const { result } = await storefront<{ result: CartResult }>(CART_LINES_REMOVE, { cartId: raw.id, lineIds });
    return result.cart ?? raw;
  } catch {
    return raw;
  }
}

async function change(query: string, variables: Record<string, unknown>): Promise<CartChange> {
  const { result } = await storefront<{ result: CartResult }>(query, variables);
  if (result.userErrors.length) throw new CartError(result.userErrors[0].message);
  return {
    cart: result.cart ? toCart(await dropSoldOut(result.cart)) : null,
    warning: result.warnings[0]?.message ?? null,
  };
}

export async function fetchCart(cartId: string): Promise<Cart | null> {
  const data = await storefront<{ cart: RawCart | null }>(CART_GET, { cartId });
  return data.cart ? toCart(data.cart) : null;
}

export function createCart(variantId: string, quantity: number): Promise<CartChange> {
  return change(CART_CREATE, {
    input: { lines: [{ merchandiseId: variantId, quantity }], buyerIdentity: { countryCode: "BR" } },
  });
}

export function addLine(cartId: string, variantId: string, quantity: number): Promise<CartChange> {
  return change(CART_LINES_ADD, { cartId, lines: [{ merchandiseId: variantId, quantity }] });
}

export function updateLine(cartId: string, lineId: string, quantity: number): Promise<CartChange> {
  return change(CART_LINES_UPDATE, { cartId, lines: [{ id: lineId, quantity }] });
}

export function removeLine(cartId: string, lineId: string): Promise<CartChange> {
  return change(CART_LINES_REMOVE, { cartId, lineIds: [lineId] });
}

// Estoque da peça agora, por variante. Null se a peça saiu da loja.
export async function fetchStock(handle: string): Promise<Record<string, boolean> | null> {
  const data = await storefront<{
    product: { variants: Edges<{ id: string; availableForSale: boolean }> } | null;
  }>(PRODUCT_STOCK, { handle });
  if (!data.product) return null;
  return Object.fromEntries(data.product.variants.edges.map(({ node }) => [node.id, node.availableForSale]));
}
