import "server-only";
import { parseProductDetails } from "@/lib/shop/product-details";
import { STOREFRONT_ENDPOINT } from "./config";
import { catalogQuery } from "./queries";
import type { LiveProduct, ShopifyImage, ShopifyMoney } from "./types";

// Opcional. Com o canal Headless instalado, o token libera as tags dos produtos.
const STOREFRONT_TOKEN = process.env.SHOPIFY_STOREFRONT_TOKEN;
const TIMEOUT_MS = 8_000;
// Sem token a Shopify limita cada consulta a 1.000 pontos de custo; 50 por página fica bem abaixo.
const PAGE_SIZE = 50;
const MAX_PAGES = 20;

type Edges<T> = { edges: Array<{ node: T }> };

interface RawProduct {
  handle: string;
  title: string;
  productType: string;
  tags?: string[];
  availableForSale: boolean;
  descriptionHtml: string;
  priceRange: { minVariantPrice: ShopifyMoney };
  compareAtPriceRange: { minVariantPrice: ShopifyMoney } | null;
  images: Edges<ShopifyImage>;
  variants: Edges<{ id: string; title: string; availableForSale: boolean; price: ShopifyMoney }>;
}

interface CatalogPage {
  products: Edges<RawProduct> & { pageInfo: { hasNextPage: boolean; endCursor: string | null } };
}

async function storefront<T>(query: string, variables: Record<string, unknown>): Promise<T> {
  const res = await fetch(STOREFRONT_ENDPOINT, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      ...(STOREFRONT_TOKEN ? { "X-Shopify-Storefront-Access-Token": STOREFRONT_TOKEN } : {}),
    },
    body: JSON.stringify({ query, variables }),
    // Quem guarda em cache é o unstable_cache de lib/cms/products.ts.
    cache: "no-store",
    signal: AbortSignal.timeout(TIMEOUT_MS),
  });
  if (!res.ok) throw new Error(`shopify respondeu ${res.status}`);
  const json = (await res.json()) as { data?: T; errors?: Array<{ message: string }> };
  if (json.errors?.length || !json.data) {
    throw new Error(`shopify: ${json.errors?.map((e) => e.message).join("; ") ?? "resposta vazia"}`);
  }
  return json.data;
}

function toLiveProduct(raw: RawProduct): LiveProduct {
  // A Shopify devolve 0.0 quando não há preço "de".
  const compareAt = Number(raw.compareAtPriceRange?.minVariantPrice.amount ?? 0);
  return {
    handle: raw.handle,
    title: raw.title,
    productType: raw.productType,
    tags: raw.tags ?? [],
    available: raw.availableForSale,
    priceBRL: Number(raw.priceRange.minVariantPrice.amount),
    compareAtPriceBRL: compareAt > 0 ? compareAt : null,
    images: raw.images.edges.map((e) => e.node.url),
    variants: raw.variants.edges.map(({ node }) => ({
      id: node.id,
      title: node.title,
      available: node.availableForSale,
      priceBRL: Number(node.price.amount),
    })),
    details: parseProductDetails(raw.descriptionHtml),
  };
}

// Catálogo inteiro da loja. Lança erro se a Shopify falhar: quem chama decide o plano B.
export async function fetchLiveCatalog(): Promise<LiveProduct[]> {
  const query = catalogQuery({ withTags: Boolean(STOREFRONT_TOKEN) });
  const out: LiveProduct[] = [];
  let after: string | null = null;
  for (let page = 0; page < MAX_PAGES; page++) {
    const data: CatalogPage = await storefront<CatalogPage>(query, { first: PAGE_SIZE, after });
    out.push(...data.products.edges.map((e) => toLiveProduct(e.node)));
    if (!data.products.pageInfo.hasNextPage) break;
    after = data.products.pageInfo.endCursor;
  }
  // Loja vazia é sinal de erro (canal despublicado, por exemplo), não de catálogo zerado.
  if (!out.length) throw new Error("shopify: catálogo vazio");
  return out;
}
