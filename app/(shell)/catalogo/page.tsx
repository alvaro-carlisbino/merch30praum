import { Suspense } from "react";
import { PromoBanner } from "@/components/loja/PromoBanner";
import { CatalogFromUrl, CatalogView } from "@/components/loja/CatalogView";
import { getAllProducts } from "@/lib/cms/products";
import { toCardProduct } from "@/lib/shop/catalog";

export const metadata = {
  title: "Catálogo",
  description:
    "Catálogo completo da loja oficial 30praum. Filtra por artista, categoria, tamanho e estoque.",
  alternates: { canonical: "/catalogo" },
};

export default async function CatalogoPage() {
  const products = (await getAllProducts()).map(toCardProduct);
  return (
    <>
      <PromoBanner />
      <section className="mx-auto max-w-screen-2xl px-4 pt-10 pb-12 sm:px-8">
        <Suspense fallback={<CatalogView products={products} />}>
          <CatalogFromUrl products={products} />
        </Suspense>
      </section>
    </>
  );
}
