import type { ArtistSlug } from "@/lib/artists/types";
import type { LiveProduct } from "@/lib/shopify/types";
import { CATEGORIES, type CategorySlug } from "./categories";
import type { CMSProduct } from "./static-products";

// Junta o catálogo editorial (Payload ou estático) com o estado real da loja.
// Do editorial vem o que é curadoria: título, fotos tratadas, artista, drop.
// Da loja vem o que muda sozinho: preço, preço "de", tamanhos e estoque.

const ARTIST_HINTS: Array<{ re: RegExp; slug: ArtistSlug }> = [
  { re: /matu[eê]/i, slug: "matue" },
  { re: /brand[aã]o/i, slug: "brandao" },
  { re: /\bteto\b/i, slug: "teto" },
  { re: /\bwiu\b/i, slug: "teto" },
];

function inferArtist(p: LiveProduct): ArtistSlug | "house" {
  const haystack = `${p.handle} ${p.title} ${p.tags.join(" ")}`;
  return ARTIST_HINTS.find((h) => h.re.test(haystack))?.slug ?? "house";
}

const CATEGORY_HINTS: Array<{ re: RegExp; slug: CategorySlug }> = [
  { re: /moletom|hoodie|blusa/i, slug: "moletons" },
  { re: /jaqueta|corta[\s-]?vento/i, slug: "jaquetas" },
  { re: /cal[cç]a|bermuda|short/i, slug: "calcas" },
  { re: /camiseta|regata|t-?shirt|camisa|\btee\b/i, slug: "camisetas" },
];

function inferCategory(p: LiveProduct): CategorySlug {
  const tags = p.tags.map((t) => t.toLowerCase());
  const byTag = CATEGORIES.find((c) => c.matchTags.some((t) => tags.includes(t)));
  if (byTag) return byTag.slug;
  const haystack = `${p.productType} ${p.title}`;
  return CATEGORY_HINTS.find((h) => h.re.test(haystack))?.slug ?? "acessorios";
}

function liveFields(p: LiveProduct): Partial<CMSProduct> {
  return {
    priceBRL: p.priceBRL,
    compareAtPriceBRL: p.compareAtPriceBRL && p.compareAtPriceBRL > p.priceBRL ? p.compareAtPriceBRL : undefined,
    // Peça de variante única (boné, bandana) não tem o que escolher.
    sizes: p.variants.length > 1 ? p.variants.map((v) => ({ label: v.title, available: v.available })) : undefined,
    isSoldOut: !p.available,
    variants: p.variants.map((v) => ({ id: v.id, label: v.title, available: v.available })),
  };
}

function fromStoreOnly(p: LiveProduct): CMSProduct {
  const [image, ...galleryImages] = p.images;
  return {
    handle: p.handle,
    title: p.title,
    image,
    galleryImages,
    artistSlug: inferArtist(p),
    category: inferCategory(p),
    // Peça que acabou de entrar na loja conta como drop até alguém curar no painel.
    isDropLive: true,
    ...liveFields(p),
  } as CMSProduct;
}

export function mergeWithStore(editorial: CMSProduct[], live: LiveProduct[] | null): CMSProduct[] {
  // Loja fora do ar: mostra o editorial, sem variantes. A página da peça manda para a loja oficial.
  if (!live) return editorial;
  const byHandle = new Map(live.map((p) => [p.handle, p]));
  const merged = editorial.map((item) => {
    const p = byHandle.get(item.handle);
    // Saiu da loja: continua no site como registro, mas não dá para comprar.
    return p ? { ...item, ...liveFields(p) } : { ...item, isSoldOut: true };
  });
  const known = new Set(editorial.map((p) => p.handle));
  const fresh = live.filter((p) => !known.has(p.handle) && p.images.length).map(fromStoreOnly);
  return [...fresh, ...merged];
}
