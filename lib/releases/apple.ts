import "server-only";
import { ARTISTS, ARTIST_SLUGS } from "@/lib/artists/registry";
import type { ArtistSlug } from "@/lib/artists/types";
import { SINGLES as STATIC_SINGLES, type Single } from "@/lib/releases/singles";

// IDs de artista no catálogo da Apple (mesmos dos links do Apple Music no registry).
const APPLE_ARTIST_IDS: Record<ArtistSlug, string> = {
  matue: "1173165419",
  wiu: "1469172996",
  teto: "1561735451",
  brandao: "1455903130",
};

// Quanto tempo um single fica em "Acabou de sair".
const WINDOW_DAYS = 120;
// A Apple é consultada de novo a cada hora; lançamento novo aparece sozinho.
const REVALIDATE_SECONDS = 60 * 60;

type AppleCollection = {
  wrapperType: string;
  collectionType?: string;
  collectionId: number;
  collectionName: string;
  artistName: string;
  artworkUrl100?: string;
  collectionViewUrl?: string;
  releaseDate: string;
};

function cleanTitle(name: string) {
  return name.replace(/\s+-\s+(Single|EP)$/i, "").trim();
}

const ROSTER_NAMES = new Map(
  ARTIST_SLUGS.map((slug) => [ARTISTS[slug].displayName.toLowerCase(), ARTISTS[slug].displayName]),
);

function joinArtists(name: string) {
  // "A, B & C" vira "A, B e C"; nomes do roster seguem a grafia do site (WIU vira Wiu).
  return name
    .split(/\s*,\s*|\s*&\s*/)
    .map((n) => ROSTER_NAMES.get(n.toLowerCase()) ?? n)
    .join(", ")
    .replace(/, ([^,]+)$/, " e $1");
}

function slugify(text: string) {
  return text
    .normalize("NFD")
    .replace(/[̀-ͯ]/g, "")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "");
}

async function fetchArtist(slug: ArtistSlug): Promise<Array<AppleCollection & { artistSlug: ArtistSlug }>> {
  const url = `https://itunes.apple.com/lookup?id=${APPLE_ARTIST_IDS[slug]}&entity=album&country=br&limit=50&sort=recent`;
  const res = await fetch(url, { next: { revalidate: REVALIDATE_SECONDS, tags: ["apple-singles"] } });
  if (!res.ok) throw new Error(`Apple lookup ${res.status}`);
  const data = (await res.json()) as { results: AppleCollection[] };
  return data.results
    .filter((r) => r.wrapperType === "collection" && /\s-\s(Single|EP)$/i.test(r.collectionName))
    .map((r) => ({ ...r, artistSlug: slug }));
}

function hrefFor(c: AppleCollection) {
  if (!c.collectionViewUrl) return `https://music.apple.com/br/album/${c.collectionId}`;
  const u = new URL(c.collectionViewUrl);
  u.search = "";
  return u.toString();
}

/**
 * Singles recentes do roster, lidos do catálogo oficial do Apple Music.
 * A lista estática em singles.ts serve de reserva e tem prioridade para capa e grafia
 * (quando o mesmo lançamento existe nas duas, vale a versão curada).
 */
export async function getRecentSingles(): Promise<Single[]> {
  const cutoff = Date.now() - WINDOW_DAYS * 86_400_000;
  const settled = await Promise.allSettled(ARTIST_SLUGS.map(fetchArtist));
  const live = settled.flatMap((s) => (s.status === "fulfilled" ? s.value : []));
  if (!live.length) return STATIC_SINGLES;

  const curatedById = new Map<string, Single>();
  for (const s of STATIC_SINGLES) {
    const id = s.href.match(/\/(\d+)(?:\?|$)/)?.[1];
    if (id) curatedById.set(id, s);
  }

  const seen = new Set<string>();
  const merged: Single[] = [];
  for (const c of live) {
    const id = String(c.collectionId);
    if (seen.has(id)) continue;
    seen.add(id);
    if (new Date(c.releaseDate).getTime() < cutoff) continue;
    const curated = curatedById.get(id);
    if (curated) {
      merged.push(curated);
      continue;
    }
    const raw = cleanTitle(c.collectionName);
    // "Bateu (Corazón) [feat. EMRIA]": o feat sai do título e entra na linha de artistas.
    const feat = raw.match(/\s*[([](?:feat\.?|ft\.?|part\.?)\s+([^)\]]+)[)\]]/i);
    const title = feat ? raw.replace(feat[0], "").trim() : raw;
    const credit = feat ? `${c.artistName}, ${feat[1].replace(/\s*&\s*/g, ", ")}` : c.artistName;
    merged.push({
      slug: `${slugify(title)}-${id}`,
      title,
      artists: joinArtists(credit),
      artistSlug: c.artistSlug,
      releaseDate: c.releaseDate.slice(0, 10),
      cover: (c.artworkUrl100 ?? "").replace(/\/\d+x\d+bb\.(jpg|png|webp)$/, "/1000x1000bb.jpg"),
      href: hrefFor(c),
    });
  }
  // Curados que a Apple não devolveu (ex.: fora do limite da consulta) continuam valendo.
  for (const s of STATIC_SINGLES) {
    const id = s.href.match(/\/(\d+)(?:\?|$)/)?.[1];
    if (id && !seen.has(id) && new Date(s.releaseDate).getTime() >= cutoff) merged.push(s);
  }

  return merged
    .filter((s) => s.cover)
    .sort((a, b) => b.releaseDate.localeCompare(a.releaseDate) || a.title.localeCompare(b.title));
}

/** Último single de cada artista, para o campo "Último lançamento". */
export async function getLatestSingleByArtist(): Promise<Partial<Record<ArtistSlug, Single>>> {
  const singles = await getRecentSingles();
  const out: Partial<Record<ArtistSlug, Single>> = {};
  for (const s of singles) if (!out[s.artistSlug]) out[s.artistSlug] = s;
  return out;
}

const MONTHS = ["jan", "fev", "mar", "abr", "mai", "jun", "jul", "ago", "set", "out", "nov", "dez"];

/** "2XDOSES (dez/2026)" ou "1 BILHÃO, com Desiree (nov/2026)". */
export function describeLatest(single: Single, artistDisplayName: string) {
  const [y, m] = single.releaseDate.split("-");
  const others = single.artists
    .split(/,\s*|\s+e\s+/)
    .filter((n) => n.trim() && n.trim().toLowerCase() !== artistDisplayName.toLowerCase());
  const withPart = others.length ? `, com ${others.join(" e ")}` : "";
  return `${single.title}${withPart} (${MONTHS[Number(m) - 1]}/${y})`;
}

type WithFacts = { slug: ArtistSlug; displayName: string; facts: { label: string; value: string }[] };

/** Troca o "Último lançamento" do painel pelo single mais novo do catálogo, quando ele for mais recente. */
export async function withLiveLatest<T extends WithFacts>(artists: T[]): Promise<T[]> {
  const latest = await getLatestSingleByArtist().catch(() => ({}) as Partial<Record<ArtistSlug, Single>>);
  return artists.map((a) => {
    const single = latest[a.slug];
    if (!single) return a;
    const value = describeLatest(single, a.displayName);
    const has = a.facts.some((f) => f.label === "Último lançamento");
    const facts = has
      ? a.facts.map((f) => (f.label === "Último lançamento" ? { ...f, value } : f))
      : [...a.facts, { label: "Último lançamento", value }];
    return { ...a, facts };
  });
}
