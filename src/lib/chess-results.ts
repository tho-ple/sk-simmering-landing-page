// Reads the club's data from chess-results.com (no official API, so we parse the HTML).
// Every function returns null instead of throwing: the homepage then hides the part
// or shows a plain link, so a layout change at chess-results never breaks the site.

const REVALIDATE_SECONDS = 6 * 60 * 60;
const CLUB_PATTERN = /simmering/i;

// ---------- fetching & HTML helpers ----------

/** "https://s3.chess-results.com/tnr1453870.aspx?lan=0&SNode=S0" -> "1453870" */
export function tournamentId(url: string): string | null {
  return url.match(/tnr(\d+)\.aspx/i)?.[1] ?? null;
}

export function tournamentUrl(id: string, query = ""): string {
  return `https://s3.chess-results.com/tnr${id}.aspx?lan=0${query}`;
}

async function fetchHtml(url: string): Promise<string | null> {
  try {
    const res = await fetch(url, {
      headers: { "User-Agent": "Mozilla/5.0 (compatible; club-website)" },
      next: { revalidate: REVALIDATE_SECONDS },
    });
    if (!res.ok) return null;
    const buf = await res.arrayBuffer();
    // The pages claim UTF-8 but some fields contain Latin-1 bytes.
    try {
      return new TextDecoder("utf-8", { fatal: true }).decode(buf);
    } catch {
      return new TextDecoder("windows-1252").decode(buf);
    }
  } catch {
    return null;
  }
}

const NAMED_ENTITIES: Record<string, string> = {
  amp: "&", lt: "<", gt: ">", quot: '"', apos: "'", nbsp: " ",
  auml: "ä", ouml: "ö", uuml: "ü", Auml: "Ä", Ouml: "Ö", Uuml: "Ü", szlig: "ß",
  frac12: "½", eacute: "é", egrave: "è", aacute: "á", ccedil: "ç",
};

export function decodeEntities(text: string): string {
  return text.replace(/&(#x[0-9a-f]+|#\d+|[a-z]+\d*);/gi, (m, code: string) => {
    if (code[0] === "#") {
      const n = code[1].toLowerCase() === "x" ? parseInt(code.slice(2), 16) : parseInt(code.slice(1), 10);
      return Number.isFinite(n) ? String.fromCodePoint(n) : m;
    }
    return NAMED_ENTITIES[code] ?? m;
  });
}

function cellText(html: string): string {
  return decodeEntities(html.replace(/<[^>]+>/g, "")).replace(/\s+/g, " ").trim();
}

/** Rows of the first table with the given class, as lists of cell texts. */
function tableRows(html: string, className = "CRs1"): string[][] {
  const start = html.search(new RegExp(`<table[^>]*class="${className}"`, "i"));
  if (start < 0) return [];
  const end = html.indexOf("</table>", start);
  const table = html.slice(start, end < 0 ? undefined : end);
  return [...table.matchAll(/<tr[^>]*>([\s\S]*?)<\/tr>/gi)].map((row) =>
    [...row[1].matchAll(/<t[dh][^>]*>([\s\S]*?)<\/t[dh]>/gi)].map((c) => cellText(c[1]))
  );
}

function firstH2(html: string): string | null {
  const m = html.match(/<h2[^>]*>([\s\S]*?)<\/h2>/i);
  return m ? cellText(m[1]) : null;
}

/** "30.01.2027" -> "2027-01-30" */
function toIsoDate(text: string): string | null {
  const m = text.match(/(\d{1,2})\.(\d{1,2})\.(\d{4})/);
  return m ? `${m[3]}-${m[2].padStart(2, "0")}-${m[1].padStart(2, "0")}` : null;
}

/** "5½" -> 5.5 */
function parseScore(text: string): number | null {
  const t = text.trim();
  if (!t) return null;
  const half = t.includes("½") ? 0.5 : 0;
  const whole = parseFloat(t.replace("½", "").replace(",", ".")) || 0;
  return whole + half;
}

// ---------- team in a league ----------

export interface TeamRound {
  round: number;
  date: string | null; // ISO
  time: string | null; // "15:00"
  home: boolean; // inferred: the team listed first plays at home
  opponent: string;
  score: string | null; // from our view, e.g. "5½ : 2½"
  result: "S" | "R" | "N" | null; // Sieg / Remis / Niederlage
}

export interface TeamSummary {
  url: string;
  competition: string; // "Wiener Vereinsmeisterschaft 2026/2027"
  className: string; // "1. Klasse B"
  teamName: string;
  place: number;
  teamsCount: number;
  matchPoints: string;
  boardPoints: string;
  rounds: TeamRound[];
}

export async function getTeamSummary(settingUrl: string): Promise<TeamSummary | null> {
  const id = tournamentId(settingUrl);
  if (!id) return null;
  const [standingsHtml, pairingsHtml] = await Promise.all([
    fetchHtml(tournamentUrl(id, "&art=46")),
    fetchHtml(tournamentUrl(id, "&art=2")),
  ]);
  if (!standingsHtml || !pairingsHtml) return null;

  // Standings: Rg. | Snr | Team | Spiele | + | = | - | Wtg1 | Wtg2 | Wtg3
  const standings = tableRows(standingsHtml).filter((r) => r.length >= 9 && /^\d+$/.test(r[0]));
  const own = standings.find((r) => CLUB_PATTERN.test(r[2]));
  if (!own) return null;

  const title = firstH2(standingsHtml) ?? "";
  const split = title.match(/^(.*?\d{4}\/\d{4})\s+(.+)$/);

  // Pairings: a "1. Runde am 10.10.2026 um 15:00" row, then Nr. | Team | Team | Erg. | : | Erg.
  const rounds: TeamRound[] = [];
  let current: { round: number; date: string | null; time: string | null } | null = null;
  for (const row of tableRows(pairingsHtml)) {
    const header = row.length === 1 ? row[0].match(/^(\d+)\.\s*Runde(?:\s+am\s+([\d.]+))?(?:\s+um\s+(\d{1,2}:\d{2}))?/) : null;
    if (header) {
      current = { round: Number(header[1]), date: header[2] ? toIsoDate(header[2]) : null, time: header[3] ?? null };
      continue;
    }
    if (!current || row.length < 6 || !/^\d+$/.test(row[0])) continue;
    const [, teamA, teamB, ergA, , ergB] = row;
    const home = CLUB_PATTERN.test(teamA);
    if (!home && !CLUB_PATTERN.test(teamB)) continue;
    const ours = parseScore(home ? ergA : ergB);
    const theirs = parseScore(home ? ergB : ergA);
    const played = ours !== null && theirs !== null;
    rounds.push({
      ...current,
      home,
      opponent: home ? teamB : teamA,
      score: played ? `${(home ? ergA : ergB).trim()} : ${(home ? ergB : ergA).trim()}` : null,
      result: !played ? null : ours! > theirs! ? "S" : ours === theirs ? "R" : "N",
    });
  }

  return {
    url: tournamentUrl(id),
    competition: split?.[1] ?? title,
    className: split?.[2] ?? title,
    teamName: own[2],
    place: Number(own[0]),
    teamsCount: standings.length,
    matchPoints: own[7],
    boardPoints: own[8],
    rounds,
  };
}

// ---------- a single tournament (the club's own open) ----------

export interface TournamentInfo {
  url: string;
  name: string;
  date: string | null; // ISO, first day
  venue: string | null;
  timeControl: string | null;
  rounds: string | null;
  mode: string | null;
  rating: string | null;
  players: number;
  announcementUrl: string | null; // the "Ausschreibung" PDF
}

export async function getTournament(settingUrl: string): Promise<TournamentInfo | null> {
  const id = tournamentId(settingUrl);
  if (!id) return null;
  const html = await fetchHtml(tournamentUrl(id, "&turdet=YES"));
  if (!html) return null;

  const fields: Record<string, string> = {};
  for (const m of html.matchAll(/<tr[^>]*>\s*<td class="CR">([^<]+)<\/td>\s*<td class="CR">([\s\S]*?)<\/td>\s*<\/tr>/gi)) {
    fields[cellText(m[1])] = cellText(m[2]);
  }
  const field = (prefix: string) =>
    Object.entries(fields).find(([k]) => k.startsWith(prefix))?.[1] ?? null;

  const players = tableRows(html).filter((r) => /^\d+$/.test(r[0] ?? "") && r.length > 4).length;
  const pdf = html.match(/href="([^"]*Download[^"]*\.pdf)"/i)?.[1]?.replace(/\\/g, "/") ?? null;
  const name = firstH2(html);
  if (!name) return null;

  return {
    url: tournamentUrl(id),
    name,
    date: toIsoDate(field("Datum") ?? ""),
    venue: field("Ort")?.replace(/^Restaurant\s+/i, "").replace(":", ",") ?? null,
    timeControl: field("Bedenkzeit"),
    rounds: field("Rundenanzahl"),
    mode: field("Turniermodus"),
    rating: field("Elorechnung")?.replace("intnational", "international") ?? null,
    players,
    announcementUrl: pdf,
  };
}
