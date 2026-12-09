import type { ArtistSlug } from "@/lib/artists/types";

export type ShowStatus = "upcoming" | "soldout" | "past" | "tba";
export type Show = {
  id: string;
  artistSlug: ArtistSlug;
  date: string;
  city: string;
  state: string;
  venue: string;
  event?: string;
  ticketsUrl?: string;
  status: ShowStatus;
  note?: string;
  /** Horário ainda sem fonte pública: a página mostra só a data. */
  hideTime?: boolean;
};
// Agenda revisada em 03/12/2026 a partir de anúncios públicos (Billboard Brasil, Eventim, ST Ingressos).
// Datas sem link têm ingresso vendido pela produção local.
export const SHOWS: Show[] = [
  // Passados
  { id: "plantao-2026-matue", artistSlug: "matue", date: "2026-04-25T20:00:00-03:00", city: "Fortaleza", state: "CE", venue: "Marina Park", event: "Plantão 2026", status: "past" },
  { id: "plantao-2026-teto", artistSlug: "teto", date: "2026-04-25T20:00:00-03:00", city: "Fortaleza", state: "CE", venue: "Marina Park", event: "Plantão 2026", note: "Colapso Global ao vivo, com Wiu", status: "past" },
  { id: "plantao-2026-brandao", artistSlug: "brandao", date: "2026-04-25T20:00:00-03:00", city: "Fortaleza", state: "CE", venue: "Marina Park", event: "Plantão 2026", status: "past" },
  { id: "rock-in-rio-lisboa-2026", artistSlug: "matue", date: "2026-06-28T21:00:00+01:00", city: "Lisboa", state: "PT", venue: "Parque Tejo", event: "Rock in Rio Lisboa", note: "Palco Mundo", status: "past" },
  { id: "village-rio-2026", artistSlug: "teto", date: "2026-06-26T22:00:00-03:00", city: "Rio de Janeiro", state: "RJ", venue: "Jockey Club", note: "Com Wiu", status: "past" },
  { id: "omni-2026-brandao", artistSlug: "brandao", date: "2026-04-04T21:20:00-03:00", city: "Rio de Janeiro", state: "RJ", venue: "Farmasi Arena", event: "Omni Festival", status: "past" },
  { id: "matue-2026-10-02-rio-de-janeiro", artistSlug: "matue", date: "2026-10-02T22:00:00-03:00", city: "Rio de Janeiro", state: "RJ", venue: "Arena Bangu", status: "past" },
  { id: "matue-2026-10-03-campos-dos-goytacazes", artistSlug: "matue", date: "2026-10-03T22:00:00-03:00", city: "Campos dos Goytacazes", state: "RJ", venue: "Clube de Regatas Saldanha da Gama", status: "past" },
  { id: "matue-2026-10-09-lages", artistSlug: "matue", date: "2026-10-09T22:00:00-03:00", city: "Lages", state: "SC", venue: "Arena Ziriguidum", status: "past" },
  { id: "matue-2026-10-10-bauru", artistSlug: "matue", date: "2026-10-10T22:00:00-03:00", city: "Bauru", state: "SP", venue: "Cali Club", status: "past" },
  { id: "matue-2026-10-16-sao-caetano-do-sul", artistSlug: "matue", date: "2026-10-16T22:00:00-03:00", city: "São Caetano do Sul", state: "SP", venue: "Espaço Liv", status: "past" },
  { id: "matue-2026-10-17-lorena", artistSlug: "matue", date: "2026-10-17T22:00:00-03:00", city: "Lorena", state: "SP", venue: "CDG Beer Garden", status: "past" },
  { id: "matue-2026-10-23-francisco-beltrao", artistSlug: "matue", date: "2026-10-23T22:00:00-03:00", city: "Francisco Beltrão", state: "PR", venue: "Marabá Centro de Eventos", status: "past" },
  { id: "matue-2026-10-24-cascavel", artistSlug: "matue", date: "2026-10-24T22:00:00-03:00", city: "Cascavel", state: "PR", venue: "Tuiuti", status: "past" },
  { id: "matue-2026-10-30-sao-jose", artistSlug: "matue", date: "2026-10-30T22:00:00-03:00", city: "São José", state: "SC", venue: "Arena Opus", status: "past" },
  { id: "matue-2026-10-31-tubarao", artistSlug: "matue", date: "2026-10-31T22:00:00-03:00", city: "Tubarão", state: "SC", venue: "Hangar 737", status: "past" },
  { id: "colapso-global-contagem", artistSlug: "teto", date: "2026-10-17T20:00:00-03:00", city: "Contagem", state: "MG", venue: "Rooftop Shopping do Avião", event: "Colapso Global BH", note: "Com Wiu e Brandão85", status: "past" },
  { id: "matue-2026-11-19-foz", artistSlug: "matue", date: "2026-11-19T21:00:00-03:00", city: "Foz do Iguaçu", state: "PR", venue: "Centro de Convenções", status: "past" },
  // Próximos
  { id: "matue-2026-11-27-sao-paulo", artistSlug: "matue", date: "2026-11-27T12:00:00-03:00", hideTime: true, city: "São Paulo", state: "SP", venue: "Arena+", ticketsUrl: "https://feverup.com/m/720202/en", status: "upcoming" },
  { id: "matue-2026-12-04-rio", artistSlug: "matue", date: "2026-12-04T12:00:00-03:00", hideTime: true, city: "Rio de Janeiro", state: "RJ", venue: "Espaço Hall", ticketsUrl: "https://uhuu.com/evento/rj/rio-de-janeiro/matue-e-brandao-16799", status: "upcoming" },
  { id: "brandao-2026-12-04-rio", artistSlug: "brandao", date: "2026-12-04T12:00:00-03:00", hideTime: true, city: "Rio de Janeiro", state: "RJ", venue: "Espaço Hall", ticketsUrl: "https://uhuu.com/evento/rj/rio-de-janeiro/matue-e-brandao-16799", status: "upcoming" },
  { id: "hit-2026-matue", artistSlug: "matue", date: "2026-12-05T12:00:00-03:00", hideTime: true, city: "Salvador", state: "BA", venue: "Wet Salvador", event: "Festival HIT", ticketsUrl: "https://www.meubilhete.com.br/festival-hit-2026", status: "upcoming" },
  { id: "hit-2026-wiu", artistSlug: "wiu", date: "2026-12-05T12:00:00-03:00", hideTime: true, city: "Salvador", state: "BA", venue: "Wet Salvador", event: "Festival HIT", ticketsUrl: "https://www.meubilhete.com.br/festival-hit-2026", status: "upcoming" },
  { id: "hit-2026-brandao", artistSlug: "brandao", date: "2026-12-05T12:00:00-03:00", hideTime: true, city: "Salvador", state: "BA", venue: "Wet Salvador", event: "Festival HIT", ticketsUrl: "https://www.meubilhete.com.br/festival-hit-2026", status: "upcoming" },
  { id: "beat-fest-goiania-matue", artistSlug: "matue", date: "2026-12-18T20:00:00-03:00", city: "Goiânia", state: "GO", venue: "Arena Multiplace", event: "Beat Fest Goiânia", ticketsUrl: "https://www.stingressos.com.br/", status: "upcoming" },
  { id: "beat-fest-goiania-wiu", artistSlug: "wiu", date: "2026-12-18T20:00:00-03:00", city: "Goiânia", state: "GO", venue: "Arena Multiplace", event: "Beat Fest Goiânia", ticketsUrl: "https://www.stingressos.com.br/", status: "upcoming" },
  { id: "beat-fest-goiania-teto", artistSlug: "teto", date: "2026-12-18T20:00:00-03:00", city: "Goiânia", state: "GO", venue: "Arena Multiplace", event: "Beat Fest Goiânia", ticketsUrl: "https://www.stingressos.com.br/", status: "upcoming" },
  { id: "beat-fest-goiania-brandao", artistSlug: "brandao", date: "2026-12-18T20:00:00-03:00", city: "Goiânia", state: "GO", venue: "Arena Multiplace", event: "Beat Fest Goiânia", ticketsUrl: "https://www.stingressos.com.br/", status: "upcoming" },
  { id: "estacao-verao-2027-matue", artistSlug: "matue", date: "2027-01-15T12:00:00-03:00", hideTime: true, city: "Praia Grande", state: "SP", venue: "Kartódromo Municipal", event: "Estação Verão", ticketsUrl: "https://guicheweb.com.br/estacaoveraopg", status: "upcoming" },
  { id: "sfx-2027-matue", artistSlug: "matue", date: "2027-01-24T12:00:00-03:00", hideTime: true, city: "São Paulo", state: "SP", venue: "Distrito Anhembi", event: "SFX", ticketsUrl: "https://mundo-ticket.com/events/sfx", status: "upcoming" },
  { id: "camarote-aura-2027-matue", artistSlug: "matue", date: "2027-02-08T12:00:00-03:00", hideTime: true, city: "Rio de Janeiro", state: "RJ", venue: "Sapucaí, Camarote Aura", event: "Carnaval 2027", ticketsUrl: "https://www.ticketmaster.com.br/event/rio-carnaval-2027-camarote-aura-afiliados-5", status: "upcoming" },
  { id: "carnarildy-2027-matue", artistSlug: "matue", date: "2027-02-13T12:00:00-03:00", hideTime: true, city: "Rio de Janeiro", state: "RJ", venue: "Axia Marina da Glória", event: "CarnaRildy", ticketsUrl: "https://www.sympla.com.br/evento/carnarildy-2027/3616687", status: "upcoming" },
  // Anunciados entre o fim de novembro e 03/12/2026
  { id: "matue-2026-12-11-nova-iguacu", artistSlug: "matue", date: "2026-12-11T21:00:00-03:00", city: "Nova Iguaçu", state: "RJ", venue: "Lalu Music", ticketsUrl: "https://www.guicheweb.com.br/matue_55016", status: "upcoming" },
  { id: "boomrap-2026-matue", artistSlug: "matue", date: "2026-12-12T12:00:00-03:00", hideTime: true, city: "Cariacica", state: "ES", venue: "Estádio Kleber Andrade", event: "BoomRAP Festival", ticketsUrl: "https://zig.tickets/evento/boomrap-festival-2026", status: "upcoming" },
  { id: "rap-in-cena-2026-wiu", artistSlug: "wiu", date: "2026-12-12T12:00:00-03:00", hideTime: true, city: "Porto Alegre", state: "RS", venue: "Parque Harmonia", event: "Rap In Cena", note: "Com Teto", status: "upcoming" },
  { id: "rap-in-cena-2026-teto", artistSlug: "teto", date: "2026-12-12T12:00:00-03:00", hideTime: true, city: "Porto Alegre", state: "RS", venue: "Parque Harmonia", event: "Rap In Cena", note: "Com Wiu", status: "upcoming" },
  { id: "rap-in-cena-2026-matue", artistSlug: "matue", date: "2026-12-13T12:00:00-03:00", hideTime: true, city: "Porto Alegre", state: "RS", venue: "Parque Harmonia", event: "Rap In Cena", note: "Com Brandão85", status: "upcoming" },
  { id: "rap-in-cena-2026-brandao", artistSlug: "brandao", date: "2026-12-13T12:00:00-03:00", hideTime: true, city: "Porto Alegre", state: "RS", venue: "Parque Harmonia", event: "Rap In Cena", note: "Com Matuê", status: "upcoming" },
  { id: "modo-aviao-2026-wiu", artistSlug: "wiu", date: "2026-12-19T12:00:00-03:00", hideTime: true, city: "Brasília", state: "DF", venue: "Orla do Clube de Engenharia", event: "Modo Avião", ticketsUrl: "https://www.clubedoingresso.com/evento/modoaviaowiu", status: "upcoming" },
  { id: "subsolo-2026-brandao", artistSlug: "brandao", date: "2026-12-19T21:00:00-03:00", city: "Fortaleza", state: "CE", venue: "Dragão Hall", event: "Subsolo", ticketsUrl: "https://stingressos.com.br/evento/subsolo-brandao", status: "upcoming" },
  { id: "cafe-curacao-2026-matue", artistSlug: "matue", date: "2026-12-27T12:00:00-03:00", hideTime: true, city: "Guaratuba", state: "PR", venue: "Café Curaçao", event: "Abertura do Verão 2027", note: "Com Teto", status: "upcoming" },
  { id: "cafe-curacao-2026-teto", artistSlug: "teto", date: "2026-12-27T12:00:00-03:00", hideTime: true, city: "Guaratuba", state: "PR", venue: "Café Curaçao", event: "Abertura do Verão 2027", note: "Com Matuê", status: "upcoming" },
  { id: "mam-2026-12-28-matue", artistSlug: "matue", date: "2026-12-28T22:00:00-03:00", city: "Rio de Janeiro", state: "RJ", venue: "Jardins do MAM", event: "Matuê + LeaLL", ticketsUrl: "https://www.sympla.com.br/evento/matue-leall-rio-de-janeiro-mam-prereveillon/3663684", status: "upcoming" },
  { id: "a-villa-buzios-2026-matue", artistSlug: "matue", date: "2026-12-29T12:00:00-03:00", hideTime: true, city: "Armação dos Búzios", state: "RJ", venue: "A Villa Búzios", event: "Réveillon A Villa", note: "Com Brandão85", ticketsUrl: "https://www.ingresse.com/reveillon-a-villa-buzios-2027", status: "upcoming" },
  { id: "a-villa-buzios-2026-brandao", artistSlug: "brandao", date: "2026-12-29T12:00:00-03:00", hideTime: true, city: "Armação dos Búzios", state: "RJ", venue: "A Villa Búzios", event: "Réveillon A Villa", note: "Com Matuê", ticketsUrl: "https://www.ingresse.com/reveillon-a-villa-buzios-2027", status: "upcoming" },
  { id: "araxas-2026-matue", artistSlug: "matue", date: "2026-12-30T12:00:00-03:00", hideTime: true, city: "São Sebastião", state: "SP", venue: "Arena Araxás, Juquehy", event: "Réveillon Araxás", note: "Vendido no pacote de seis noites", status: "upcoming" },
  { id: "a-villa-buzios-2027-wiu", artistSlug: "wiu", date: "2027-01-02T12:00:00-03:00", hideTime: true, city: "Armação dos Búzios", state: "RJ", venue: "A Villa Búzios", event: "Réveillon A Villa", note: "Com Teto", ticketsUrl: "https://www.ingresse.com/reveillon-a-villa-buzios-2027", status: "upcoming" },
  { id: "a-villa-buzios-2027-teto", artistSlug: "teto", date: "2027-01-02T12:00:00-03:00", hideTime: true, city: "Armação dos Búzios", state: "RJ", venue: "A Villa Búzios", event: "Réveillon A Villa", note: "Com Wiu", ticketsUrl: "https://www.ingresse.com/reveillon-a-villa-buzios-2027", status: "upcoming" },
  { id: "p12-2027-teto", artistSlug: "teto", date: "2027-01-16T12:00:00-03:00", hideTime: true, city: "Florianópolis", state: "SC", venue: "P12 Jurerê", note: "Com Wiu", ticketsUrl: "https://www.ingresse.com/teto-wiu-p12-jurere/", status: "upcoming" },
  { id: "p12-2027-wiu", artistSlug: "wiu", date: "2027-01-16T12:00:00-03:00", hideTime: true, city: "Florianópolis", state: "SC", venue: "P12 Jurerê", note: "Com Teto", ticketsUrl: "https://www.ingresse.com/teto-wiu-p12-jurere/", status: "upcoming" },
];

function isPast(show: Show) {
  return new Date(show.date).getTime() < Date.now() - 6 * 60 * 60 * 1000;
}

export function getUpcomingShows(): Show[] {
  return SHOWS.filter((s) => !isPast(s)).sort(
    (a, b) => new Date(a.date).getTime() - new Date(b.date).getTime(),
  );
}
export function getPastShows(): Show[] {
  return SHOWS.filter(isPast).sort(
    (a, b) => new Date(b.date).getTime() - new Date(a.date).getTime(),
  );
}
export function getShowsByArtist(slug: ArtistSlug): Show[] {
  return SHOWS.filter((s) => s.artistSlug === slug).sort(
    (a, b) => new Date(b.date).getTime() - new Date(a.date).getTime(),
  );
}
