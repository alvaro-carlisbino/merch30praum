import assert from "node:assert/strict";
import { test } from "node:test";
import descricoes from "./fixtures/descricoes.json";
import { checkoutHref } from "@/lib/cart/checkout";
import { parseSavedCart } from "@/lib/cart/storage";
import { allowRequest } from "@/lib/security/rate-limit";
import { allSizes, applyCatalogFilters, buildCatalogHref, parseCatalogFilters, productLine } from "@/lib/shop/catalog";
import { parseProductDetails } from "@/lib/shop/product-details";
import { mergeWithStore } from "@/lib/shop/shopify-catalog";
import { formatBRL, type CMSProduct } from "@/lib/shop/static-products";
import { addLine } from "@/lib/shopify/cart-api";
import type { Cart, LiveProduct } from "@/lib/shopify/types";

const peca = (over: Partial<CMSProduct> = {}): CMSProduct => ({
  handle: "camiseta-xtranho-preta",
  title: "Camiseta XTRANHO Preta",
  priceBRL: 149,
  image: "/products/x.webp",
  artistSlug: "matue",
  category: "camisetas",
  sizes: [
    { label: "P", available: true },
    { label: "EGG", available: true },
  ],
  ...over,
});

const naLoja = (over: Partial<LiveProduct> = {}): LiveProduct => ({
  handle: "camiseta-xtranho-preta",
  title: "Camiseta XTRANHO Preta Matuê Merch Oficial",
  productType: "Camiseta",
  tags: [],
  available: true,
  priceBRL: 139.9,
  compareAtPriceBRL: 149,
  images: ["https://cdn.shopify.com/a.jpg", "https://cdn.shopify.com/b.jpg"],
  variants: [
    { id: "v1", title: "P", available: true, priceBRL: 139.9 },
    { id: "v2", title: "EGG", available: false, priceBRL: 139.9 },
  ],
  details: { about: [], care: null, sizeTable: null },
  ...over,
});

test("preço e estoque da loja vencem os do painel; título e foto da curadoria ficam", () => {
  const [p] = mergeWithStore([peca()], [naLoja()]);
  assert.equal(p.priceBRL, 139.9);
  assert.equal(p.compareAtPriceBRL, 149);
  assert.equal(p.title, "Camiseta XTRANHO Preta");
  assert.equal(p.image, "/products/x.webp");
  assert.deepEqual(p.sizes, [
    { label: "P", available: true },
    { label: "EGG", available: false },
  ]);
});

test("peça que saiu da loja vira esgotada", () => {
  const [p] = mergeWithStore([peca({ handle: "bone-trucker-333" })], [naLoja({ images: [] })]);
  assert.equal(p.handle, "bone-trucker-333");
  assert.equal(p.isSoldOut, true);
});

test("peça nova da loja aparece sozinha, com artista e categoria certos", () => {
  const nova = naLoja({
    handle: "bermuda-preta-dragon-ed-hardy-x-matue",
    title: "Bermuda Dragon Preta Ed Hardy x Matuê",
    productType: "Bermuda",
  });
  const [p] = mergeWithStore([], [nova]);
  assert.equal(p.artistSlug, "matue");
  assert.equal(p.category, "calcas");
  assert.equal(p.image, "https://cdn.shopify.com/a.jpg");
  assert.equal(productLine(p), "Ed Hardy");
});

test("loja fora do ar mantém o editorial, sem variantes para comprar", () => {
  const [p] = mergeWithStore([peca()], null);
  assert.equal(p.priceBRL, 149);
  assert.equal(p.variants, undefined);
});

test("lê a tabela de medidas e a ficha da descrição oficial", () => {
  const d = parseProductDetails(descricoes["camiseta-xtranho-preta"]);
  assert.deepEqual(d.sizeTable?.measures, ["Mangas", "Circunferência", "Comprimento"]);
  assert.deepEqual(d.sizeTable?.rows[0], { size: "P", values: ["22", "102", "66"] });
  assert.equal(d.sizeTable?.rows.length, 6);
  assert.deepEqual(d.about, ["Malhão premium 100% algodão", "Estampa frontal em silk", "Gola canelada", "Produzido no Brasil"]);

  const regata = parseProductDetails(descricoes["regata-canelada-preta-merch-brandao-oficial"]);
  assert.match(regata.care ?? "", /^Para preservar/);
  assert.equal(parseProductDetails(descricoes["bone-xtranho-preto"]).sizeTable, null);
  assert.equal(parseProductDetails(descricoes["moletom-zip-up-preto-cruz-ed-hardy-x-matue"]).sizeTable?.rows[5].size, "3XL");
});

test("ficha nunca carrega HTML nem tabela pela metade", () => {
  const d = parseProductDetails(
    `<p>Algodão<img src=x onerror=alert(1)></p><script>alert(1)</script><table><tr><td>Tamanho</td><td>P</td></tr><tr><td>Manga</td><td></td></tr></table>`,
  );
  assert.deepEqual(d.about, ["Algodão"]);
  assert.equal(d.sizeTable, null);
});

test("filtro da URL ignora valor inventado e some com esgotado", () => {
  const f = parseCatalogFilters(new URLSearchParams("artista=constructor&categoria=xx&tamanho=egg&disponivel=1&ordem=zz"));
  assert.deepEqual(f, { artista: undefined, categoria: undefined, tamanho: "EGG", disponivel: true, ordem: "drop" });
  const lista = mergeWithStore([peca()], [naLoja()]);
  assert.equal(applyCatalogFilters(lista, f).length, 0);
  assert.equal(applyCatalogFilters(lista, { tamanho: "P", ordem: "drop" }).length, 1);
  assert.equal(buildCatalogHref({ artista: "matue", disponivel: true }), "/catalogo?artista=matue&disponivel=1");
});

test("tamanhos das duas grades saem do menor para o maior", () => {
  const sizes = ["3XL", "G", "S", "P", "XL"].map((label) => ({ label, available: true }));
  assert.deepEqual(allSizes([peca({ sizes })]), ["P", "S", "G", "XL", "3XL"]);
});

test("checkout só aceita endereço da loja e marca a origem", () => {
  const cart = (checkoutUrl: string) => ({ checkoutUrl }) as Cart;
  const ok = new URL(checkoutHref(cart("https://30praum.store/cart/c/abc?key=k1"))!);
  assert.equal(ok.searchParams.get("key"), "k1");
  assert.equal(ok.searchParams.get("utm_source"), "30praum-site");
  assert.equal(checkoutHref(cart("https://30praum.store.golpe.com/cart/c/abc")), null);
  assert.equal(checkoutHref(cart("javascript:alert(1)")), null);
});

test("sacola salva no aparelho só vale com id da Shopify", () => {
  const id = "gid://shopify/Cart/hWNKhPjM5j79?key=abc123";
  assert.deepEqual(parseSavedCart(JSON.stringify({ id, quantity: 2 })), { id, quantity: 2 });
  assert.equal(parseSavedCart(JSON.stringify({ id: "gid://mock/Cart/1", quantity: 2 })), null);
  assert.equal(parseSavedCart("{"), null);
  assert.equal(parseSavedCart(JSON.stringify({ id, quantity: -3 }))?.quantity, 0);
});

test("limite de envios por visitante", () => {
  for (let i = 0; i < 3; i++) assert.equal(allowRequest("a", 3, 1000, 0), true);
  assert.equal(allowRequest("a", 3, 1000, 500), false);
  assert.equal(allowRequest("b", 3, 1000, 500), true);
  assert.equal(allowRequest("a", 3, 1000, 1001), true);
});

test("preço quebrado sai com centavos", () => {
  assert.equal(formatBRL(499.99).replace(/\s/g, " "), "R$ 499,99");
  assert.equal(formatBRL(129).replace(/\s/g, " "), "R$ 129,00");
});

test("peça esgotada sai do carrinho da loja e o aviso não volta", async (t) => {
  const money = { amount: "129.0", currencyCode: "BRL" };
  const line = (id: string, quantity: number) => ({
    node: {
      id,
      quantity,
      cost: { totalAmount: money, amountPerQuantity: money },
      merchandise: { id: `v-${id}`, title: "P", availableForSale: quantity > 0, image: null, product: { handle: id, title: id, featuredImage: null } },
    },
  });
  const cart = (edges: unknown[]) => ({ id: "c1", checkoutUrl: "https://30praum.store/cart/c/1", totalQuantity: 1, cost: { subtotalAmount: money }, lines: { edges } });
  const pedidos: Array<Record<string, unknown>> = [];
  t.mock.method(globalThis, "fetch", async (_url: string, init: { body: string }) => {
    const { variables } = JSON.parse(init.body) as { variables: Record<string, unknown> };
    pedidos.push(variables);
    const result = variables.lineIds
      ? { cart: cart([line("boa", 1)]), userErrors: [], warnings: [] }
      : { cart: cart([line("boa", 1), line("esgotada", 0)]), userErrors: [], warnings: [{ code: "MERCHANDISE_OUT_OF_STOCK", message: "já esgotou" }] };
    return Response.json({ data: { result } });
  });
  const { cart: final, warning } = await addLine("c1", "v-esgotada", 1);
  assert.equal(warning, "já esgotou");
  assert.deepEqual(final?.lines.map((l) => l.id), ["boa"]);
  assert.deepEqual(pedidos[1], { cartId: "c1", lineIds: ["esgotada"] });
});
