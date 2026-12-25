import "server-only";
import { cache } from "react";
import { unstable_cache } from "next/cache";
import { getContentClient } from "@/lib/payload/client";
import { STATIC_PRODUCTS, type CMSProduct } from "@/lib/shop/static-products";
import type { CategorySlug } from "@/lib/shop/categories";
import { mergeWithStore } from "@/lib/shop/shopify-catalog";
import { fetchLiveCatalog } from "@/lib/shopify/client";
import type { LiveProduct, ProductDetails } from "@/lib/shopify/types";
// Uma consulta à loja a cada 5 minutos serve o site inteiro, com qualquer número de
// visitas. O webhook (/api/shopify/webhook) derruba a tag "products" na hora, e a
// página da peça ainda confere o estoque no navegador antes da compra.
const STORE_TTL = 60 * 5;
const EDITORIAL_TTL = 60 * 10;
function adapt(doc: Record<string, unknown>): CMSProduct {
  return {
    id: doc.id as string,
    handle: doc.handle as string,
    title: doc.title as string,
    shortDescription: (doc.shortDescription as string) || undefined,
    priceBRL: doc.priceBRL as number,
    compareAtPriceBRL: typeof doc.compareAtPriceBRL === "number" ? doc.compareAtPriceBRL : undefined,
    image: doc.image as string,
    galleryImages: ((doc.galleryImages as Array<Record<string, unknown>>) ?? []).map(
      (g) => g.url as string
    ),
    artistSlug: doc.artistSlug as CMSProduct["artistSlug"],
    category: doc.category as CategorySlug,
    tags: ((doc.tags as Array<Record<string, unknown>>) ?? []).map((t) => t.value as string),
    isDropLive: Boolean(doc.isDropLive),
    isSoldOut: Boolean(doc.isSoldOut),
    isPreOrder: Boolean(doc.isPreOrder),
    sizes: ((doc.sizes as Array<Record<string, unknown>>) ?? []).map((s) => ({
      label: s.label as string,
      available: Boolean(s.available),
    })),
    stockNote: (doc.stockNote as string) || undefined,
  };
}
async function readEditorial(): Promise<CMSProduct[]> {
  try {
    const payload = await getContentClient();
    const res = await payload.find({
      collection: "products",
      limit: 500,
      depth: 1,
      pagination: false,
      sort: "-isDropLive",
    });
    if (!res.docs.length) return STATIC_PRODUCTS;
    return res.docs.map((d) => adapt(d as unknown as Record<string, unknown>));
  } catch {
    return STATIC_PRODUCTS;
  }
}
const getEditorialProducts = unstable_cache(readEditorial, ["products:editorial"], {
  tags: ["products"],
  revalidate: EDITORIAL_TTL,
});
// Se a loja falhar durante a renovação, o Next continua servindo a última resposta boa.
const getCachedLiveCatalog = unstable_cache(fetchLiveCatalog, ["products:live"], {
  tags: ["products"],
  revalidate: STORE_TTL,
});
const getLiveCatalog = cache(async (): Promise<LiveProduct[] | null> => {
  try {
    return await getCachedLiveCatalog();
  } catch (e) {
    console.error("[loja] catálogo ao vivo indisponível, usando o editorial", e instanceof Error ? e.message : e);
    return null;
  }
});

export const getAllProducts = cache(async (): Promise<CMSProduct[]> => {
  const [editorial, live] = await Promise.all([getEditorialProducts(), getLiveCatalog()]);
  return mergeWithStore(editorial, live);
});

export async function getProduct(handle: string): Promise<CMSProduct | null> {
  return (await getAllProducts()).find((p) => p.handle === handle) ?? null;
}

// Ficha da peça (material, lavagem, medidas) como a loja publica.
export async function getProductDetails(handle: string): Promise<ProductDetails | null> {
  return (await getLiveCatalog())?.find((p) => p.handle === handle)?.details ?? null;
}
