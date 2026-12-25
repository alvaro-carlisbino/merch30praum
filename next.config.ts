import { withPayload } from "@payloadcms/next/withPayload";
import type { NextConfig } from "next";
import path from "path";
import { fileURLToPath } from "url";
const __filename = fileURLToPath(import.meta.url);
const dirname = path.dirname(__filename);
const isProd = process.env.NODE_ENV === "production";
const storeDomain = process.env.SHOPIFY_STORE_DOMAIN || "30praum.store";

// O que o navegador pode carregar e para onde pode mandar dados. As páginas são
// estáticas, então não há nonce por visita e o script embutido do Next precisa de
// 'unsafe-inline'. Mesmo assim, script de outro domínio não roda e nada sai do
// site além da loja.
const sitePolicy = [
  "default-src 'self'",
  `script-src 'self' 'unsafe-inline'${isProd ? "" : " 'unsafe-eval'"}`,
  "style-src 'self' 'unsafe-inline'",
  // billboard.com.br: foto da Clara Mendes no /about.
  "img-src 'self' data: blob: https://cdn.shopify.com https://*.mzstatic.com https://billboard.com.br/wp-content/uploads/2023/11/",
  "font-src 'self' data:",
  "media-src 'self'",
  `connect-src 'self' https://${storeDomain}${isProd ? "" : " ws: http://localhost:*"}`,
  // Aftermovie do Plantão.
  "frame-src https://www.youtube.com https://www.youtube-nocookie.com https://player.vimeo.com",
  "worker-src 'self'",
  "manifest-src 'self'",
  // O login do fã sai daqui por redirecionamento de formulário.
  "form-action 'self' https://shopify.com https://*.shopify.com https://*.30praum.store",
  "object-src 'none'",
  "base-uri 'self'",
  "frame-ancestors 'none'",
].join("; ");
// O painel do Payload monta editor e prévias em tempo de execução; fica só com o essencial.
const adminPolicy = "frame-ancestors 'none'; object-src 'none'; base-uri 'self'; form-action 'self'";

const securityHeaders = [
  { key: "X-Content-Type-Options", value: "nosniff" },
  { key: "X-Frame-Options", value: "DENY" },
  { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
  {
    key: "Permissions-Policy",
    value: "camera=(), microphone=(), geolocation=(), interest-cohort=()",
  },
  { key: "Cross-Origin-Opener-Policy", value: "same-origin" },
  {
    key: "Content-Security-Policy",
    value: sitePolicy,
  },
  ...(isProd
    ? [
        {
          key: "Strict-Transport-Security",
          value: "max-age=63072000; includeSubDomains; preload",
        },
      ]
    : []),
];
const noIndexHeaders = [{ key: "X-Robots-Tag", value: "noindex, nofollow" }];
const nextConfig: NextConfig = {
  poweredByHeader: false,
  reactStrictMode: true,
  experimental: { globalNotFound: true },
  // Mesma loja para o servidor (catálogo) e o navegador (sacola).
  env: { NEXT_PUBLIC_SHOPIFY_DOMAIN: storeDomain },
  images: {
    // Caminho fechado na pasta da 30praum: aberto, qualquer um usaria o nosso
    // otimizador de imagem (que é pago) para fotos de outras lojas.
    remotePatterns: [
      { protocol: "https", hostname: "billboard.com.br", pathname: "/wp-content/uploads/2023/11/**" },
      { protocol: "https", hostname: "30praum.store", pathname: "/cdn/shop/**" },
      { protocol: "https", hostname: "cdn.shopify.com", pathname: "/s/files/1/0445/4980/0093/**" },
      // Capas de lançamentos novos, lidas do catálogo do Apple Music.
      { protocol: "https", hostname: "*.mzstatic.com", pathname: "/image/thumb/**" },
    ],
  },
  async headers() {
    return [
      { source: "/(.*)", headers: securityHeaders },
      {
        source: "/sw.js",
        headers: [
          ...securityHeaders,
          { key: "Cache-Control", value: "no-cache, no-store, must-revalidate" },
          { key: "Service-Worker-Allowed", value: "/" },
        ],
      },
      {
        source: "/admin/:path*",
        headers: [
          ...securityHeaders,
          ...noIndexHeaders,
          { key: "Content-Security-Policy", value: adminPolicy },
        ],
      },
      { source: "/api/:path*", headers: [...securityHeaders, ...noIndexHeaders] },
    ];
  },
  webpack: (webpackConfig) => {
    webpackConfig.resolve.extensionAlias = {
      ".cjs": [".cts", ".cjs"],
      ".js": [".ts", ".tsx", ".js", ".jsx"],
      ".mjs": [".mts", ".mjs"],
    };
    return webpackConfig;
  },
  turbopack: {
    root: path.resolve(dirname),
  },
};
export default withPayload(nextConfig, { devBundleServerPackages: false });
