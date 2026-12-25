import type { ProductDetails, SizeTable } from "@/lib/shopify/types";

// Transforma a descrição em HTML da loja numa ficha de texto puro: o que é a
// peça, como lavar e a tabela de medidas daquela peça.

const ENTITIES: Record<string, string> = { amp: "&", lt: "<", gt: ">", quot: '"', apos: "'", nbsp: " " };

function decode(text: string): string {
  return text.replace(/&(#x?[0-9a-f]+|[a-z]+);/gi, (whole, code: string) => {
    if (code[0] !== "#") return ENTITIES[code.toLowerCase()] ?? whole;
    const n = /^#x/i.test(code) ? parseInt(code.slice(2), 16) : parseInt(code.slice(1), 10);
    return n > 0 && n <= 0x10ffff ? String.fromCodePoint(n) : "";
  });
}

function plain(html: string): string {
  return decode(html.replace(/<[^>]*>/g, " ")).replace(/\s+/g, " ").trim();
}

function parseTable(html: string): SizeTable | null {
  const table = /<table[\s\S]*?<\/table>/i.exec(html)?.[0];
  if (!table) return null;
  const grid = [...table.matchAll(/<tr[\s\S]*?<\/tr>/gi)]
    .map((row) => [...row[0].matchAll(/<t[dh][^>]*>([\s\S]*?)<\/t[dh]>/gi)].map((cell) => plain(cell[1])))
    .filter((row) => row.some(Boolean));
  if (grid.length < 2) return null;
  const [head, ...body] = grid;
  // A loja publica os tamanhos no cabeçalho e uma medida por linha. Só aceita
  // tabela completa: medida faltando é pior do que não ter tabela.
  if (!/^tamanhos?$/i.test(head[0]) || head.length < 2) return null;
  if (body.some((row) => row.length !== head.length || row.some((cell) => !cell))) return null;
  return {
    measures: body.map((row) => row[0]),
    rows: head.slice(1).map((size, i) => ({ size, values: body.map((row) => row[i + 1]) })),
  };
}

// Linhas de rótulo que não informam nada fora do contexto original.
const NOISE = [
  /^30praum\s*®?\.?$/i,
  /^(30praum\s*®?\s*)?official release\.?$/i,
  /^(xtranho|333)\.?$/i,
  /^(tabela de )?medidas\s*:?$/i,
  /^confira a tabela de medidas/i,
  /^observa[cç][aã]o\s*:/i,
];

export function parseProductDetails(html: string): ProductDetails {
  const sizeTable = parseTable(html);
  const lines = html
    .replace(/<(style|script|table)[\s\S]*?<\/\1>/gi, "\n")
    .replace(/<br\s*\/?>|<\/(p|div|li|h[1-6])>/gi, "\n")
    .replace(/•/g, "\n")
    .split("\n")
    .map(plain)
    .filter((line) => line && !NOISE.some((re) => re.test(line)));

  const care = lines.find((l) => /^modo de lavagem\s*:/i.test(l));
  return {
    about: lines.filter((l) => l !== care).slice(0, 12),
    care: care ? care.replace(/^modo de lavagem\s*:\s*/i, "") || null : null,
    sizeTable,
  };
}
