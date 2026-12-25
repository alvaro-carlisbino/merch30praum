import { notFound } from "next/navigation";
import Link from "next/link";
import { ProductGallery } from "@/components/produto/ProductGallery";
import { ProductPurchasePanel, type SiblingColor } from "@/components/produto/ProductPurchasePanel";
import { ProductRow } from "@/components/loja/ProductRow";
import { ProductSheet } from "@/components/produto/ProductSheet";
import { getAllProducts, getProduct, getProductDetails } from "@/lib/cms/products";
import { OFFICIAL_STORE } from "@/lib/shop/official-store";
import { formatBRL } from "@/lib/shop/static-products";
import {
  ARTIST_LABEL,
  buildCatalogHref,
  colorSiblings,
  isSoldOut,
  productColor,
  productLine,
} from "@/lib/shop/catalog";
import { ARTISTS, isArtistSlug } from "@/lib/artists/registry";

const SITE_URL = process.env.NEXT_PUBLIC_SITE_URL ?? "https://merch30praum.vercel.app";

interface Params {
  id: string;
}


export async function generateStaticParams() {
  const all = await getAllProducts();
  return all.map((p) => ({ id: p.handle }));
}

export async function generateMetadata({ params }: { params: Promise<Params> }) {
  const { id } = await params;
  const product = await getProduct(id);
  if (!product) return {};
  const status = isSoldOut(product) ? "Esgotado" : formatBRL(product.priceBRL);
  return {
    title: product.title,
    description: `${product.title} · ${status} · Merch oficial ${ARTIST_LABEL[product.artistSlug]} · Enviado em security bag lacrada.`,
    alternates: { canonical: `/produto/${product.handle}` },
  };
}

export default async function ProductPage({ params }: { params: Promise<Params> }) {
  const { id } = await params;
  const [product, details, all] = await Promise.all([getProduct(id), getProductDetails(id), getAllProducts()]);
  if (!product) notFound();

  const images = [product.image, ...(product.galleryImages ?? [])].filter(Boolean);
  const uniqueImages = images.filter((src, i) => images.indexOf(src) === i);
  const soldOut = isSoldOut(product);
  const artist = isArtistSlug(product.artistSlug) ? ARTISTS[product.artistSlug] : null;
  const artistLabel = artist ? `${ARTIST_LABEL[product.artistSlug]} · ${productLine(product)}` : "30praum";

  const siblings: SiblingColor[] = colorSiblings(product, all)
    .map((s) => ({ handle: s.handle, color: productColor(s) }))
    .filter((s): s is SiblingColor => Boolean(s.color));

  const related = all
    .filter((p) => p.handle !== product.handle && p.artistSlug === product.artistSlug)
    .sort((a, b) => Number(isSoldOut(a)) - Number(isSoldOut(b)))
    .slice(0, 4);
  const relatedPool = related.length >= 2 ? related : all.filter((p) => p.handle !== product.handle).slice(0, 4);

  const catalogHref = buildCatalogHref({ artista: product.artistSlug, ordem: "drop" });
  const storeUrl = `${OFFICIAL_STORE}/products/${product.handle}`;

  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "Product",
    name: product.title,
    image: uniqueImages.map((src) => new URL(src, SITE_URL).toString()),
    description: details?.about.join(". ") || undefined,
    brand: { "@type": "Brand", name: "30praum" },
    offers: {
      "@type": "Offer",
      price: product.priceBRL.toFixed(2),
      priceCurrency: "BRL",
      availability: `https://schema.org/${soldOut ? "OutOfStock" : "InStock"}`,
      url: `${SITE_URL}/produto/${product.handle}`,
    },
  };

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd).replace(/</g, "\\u003c") }}
      />
      <section className="mx-auto max-w-screen-2xl px-4 pb-10 pt-6 sm:px-8 sm:pt-10">
        <nav aria-label="Caminho" className="mb-6 text-[10px] uppercase tracking-[0.25em] text-muted">
          <Link href="/loja" className="transition-colors hover:text-fg">Loja</Link>
          <span className="mx-2">/</span>
          <Link href={catalogHref} className="transition-colors hover:text-fg">
            {ARTIST_LABEL[product.artistSlug]}
          </Link>
          <span className="mx-2">/</span>
          <span className="text-fg">{product.title}</span>
        </nav>
        <div className="grid gap-6 lg:grid-cols-[1.4fr_1fr] lg:gap-10">
          <ProductGallery images={uniqueImages} alt={product.title} />
          <ProductPurchasePanel
            key={product.handle}
            handle={product.handle}
            title={product.title}
            priceLabel={formatBRL(product.priceBRL)}
            compareAtLabel={
              product.compareAtPriceBRL && product.compareAtPriceBRL > product.priceBRL
                ? formatBRL(product.compareAtPriceBRL)
                : undefined
            }
            variants={product.variants ?? []}
            soldOut={soldOut}
            stockNote={product.stockNote}
            artistLabel={artistLabel}
            currentColor={productColor(product)}
            siblings={siblings}
            externalUrl={storeUrl}
            sizeTable={details?.sizeTable ?? null}
            inStockHref={buildCatalogHref({ artista: product.artistSlug, disponivel: true })}
          >
            {details && <ProductSheet details={details} />}
          </ProductPurchasePanel>
        </div>
      </section>
      <ProductRow
        title={artist ? `Mais de ${artist.displayName}` : "Mais da casa"}
        products={relatedPool}
        href={catalogHref}
        hrefLabel={`Tudo de ${ARTIST_LABEL[product.artistSlug]}`}
      />
    </>
  );
}
