// A 30praum.store aceita leitura de catálogo e carrinho pela Storefront API sem
// credencial ("tokenless access", documentado pela Shopify). Por isso o site
// funciona ligado na loja sem nenhuma variável de ambiente.
//
// SHOPIFY_STORE_DOMAIN troca a loja (loja de teste, por exemplo). O next.config
// repassa o mesmo valor ao navegador, para catálogo e sacola nunca apontarem
// para lojas diferentes.
export const STORE_DOMAIN = process.env.NEXT_PUBLIC_SHOPIFY_DOMAIN || "30praum.store";

// A Shopify lança uma versão por trimestre e mantém cada uma por 12 meses.
// Trocar até out/2027.
export const API_VERSION = "2026-10";

export const STOREFRONT_ENDPOINT = `https://${STORE_DOMAIN}/api/${API_VERSION}/graphql.json`;
