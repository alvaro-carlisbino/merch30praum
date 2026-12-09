import { NextResponse, type NextRequest } from "next/server";
import { cartGet, isShopifyLive } from "@/lib/shopify/client";
import { readCartId } from "@/lib/cart/persistence";
import { officialCartUrl } from "@/lib/shop/official-store";
export async function GET(req: NextRequest) {
  // Só o carrinho do próprio visitante: um link com ?cartId= não leva ninguém pro carrinho de outra pessoa.
  const cartId = await readCartId();
  if (!cartId) {
    return NextResponse.redirect(new URL("/cart", req.url), 302);
  }
  const cart = await cartGet(cartId);
  if (!cart) {
    return NextResponse.redirect(new URL("/cart", req.url), 302);
  }
  if (!isShopifyLive) {
    const url = officialCartUrl(
      cart.lines.map((line) => ({
        handle: line.merchandise.product.handle,
        size: line.merchandise.title,
        quantity: line.quantity,
      })),
    );
    return NextResponse.redirect(url ?? new URL("/cart", req.url), 302);
  }
  return NextResponse.redirect(cart.checkoutUrl, 302);
}
