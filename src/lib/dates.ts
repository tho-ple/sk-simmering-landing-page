// Date helpers that work the same on the server and in the browser.
// All "civil" dates are ISO strings (YYYY-MM-DD) in Vienna time.

export const MONTHS = ["Jänner", "Februar", "März", "April", "Mai", "Juni", "Juli", "August", "September", "Oktober", "November", "Dezember"];
export const WEEKDAYS = ["Sonntag", "Montag", "Dienstag", "Mittwoch", "Donnerstag", "Freitag", "Samstag"];
const WEEKDAYS_SHORT = ["So", "Mo", "Di", "Mi", "Do", "Fr", "Sa"];

/** Today's date and hour in Vienna. */
export function viennaNow(now = new Date()): { iso: string; hour: number } {
  const parts = Object.fromEntries(
    new Intl.DateTimeFormat("en-CA", {
      timeZone: "Europe/Vienna", year: "numeric", month: "2-digit", day: "2-digit", hour: "2-digit", hourCycle: "h23",
    }).formatToParts(now).map((p) => [p.type, p.value])
  );
  return { iso: `${parts.year}-${parts.month}-${parts.day}`, hour: Number(parts.hour) };
}

function toUtc(iso: string): Date {
  return new Date(`${iso}T00:00:00Z`);
}
function fromUtc(d: Date): string {
  return d.toISOString().slice(0, 10);
}
export function addDays(iso: string, days: number): string {
  const d = toUtc(iso);
  d.setUTCDate(d.getUTCDate() + days);
  return fromUtc(d);
}
export function weekdayOf(iso: string): number {
  return toUtc(iso).getUTCDay();
}
export function daysBetween(a: string, b: string): number {
  return Math.round((toUtc(b).getTime() - toUtc(a).getTime()) / 864e5);
}

/** "2027-01-09" -> "Sa, 9. Jänner" */
export function formatShort(iso: string): string {
  const d = toUtc(iso);
  return `${WEEKDAYS_SHORT[d.getUTCDay()]}, ${d.getUTCDate()}. ${MONTHS[d.getUTCMonth()]}`;
}
/** "2027-01-09" -> "9. Jänner 2027" */
export function formatLong(iso: string): string {
  const d = toUtc(iso);
  return `${d.getUTCDate()}. ${MONTHS[d.getUTCMonth()]} ${d.getUTCFullYear()}`;
}

// ---------- the weekly club evening ----------

export interface ClubEveningRule {
  weekday: number; // 0 = Sonntag
  start: string; // "16:00"
}

/** Reads "Dienstag ab 16:00 (Dezember bis Februar)" -> { weekday: 2, start: "16:00" }. */
export function parseClubEvening(text: string): ClubEveningRule | null {
  const lower = text.toLowerCase();
  const weekday = WEEKDAYS.findIndex((w) => lower.includes(w.toLowerCase()));
  const time = text.match(/(\d{1,2})[:.](\d{2})/);
  if (weekday < 0 || !time) return null;
  return { weekday, start: `${time[1].padStart(2, "0")}:${time[2]}` };
}

/** "22.12.2026, 29.12.2026" -> ["2026-12-22", "2026-12-29"] */
export function parseDateList(text: string): string[] {
  return [...text.matchAll(/(\d{1,2})\.(\d{1,2})\.(\d{4})/g)].map(
    (m) => `${m[3]}-${m[2].padStart(2, "0")}-${m[1].padStart(2, "0")}`
  );
}

/** A single club evening that takes place somewhere else. */
export interface Relocation {
  date: string; // ISO
  place: string; // "Gasthaus Markovic, Felsgasse 7, 1110 Wien"
  note: string; // optional, e.g. the reason
}

/** Reads the stored JSON list. Keeps unfinished rows, so the admin form can use it too. */
export function parseRelocations(json: string): Relocation[] {
  try {
    const list: unknown = JSON.parse(json || "[]");
    if (!Array.isArray(list)) return [];
    return list
      .filter((r) => r && typeof r === "object")
      .map((r) => ({ date: String(r.date ?? ""), place: String(r.place ?? ""), note: String(r.note ?? "") }));
  } catch {
    return [];
  }
}

/** Relocations that apply: from today on, on a club evening that is not cancelled, sorted. */
export function upcomingRelocations(json: string, rule: ClubEveningRule, cancelled: string[], now = new Date()): Relocation[] {
  const today = viennaNow(now).iso;
  return parseRelocations(json)
    .filter((r) => /^\d{4}-\d{2}-\d{2}$/.test(r.date) && r.place.trim())
    .filter((r) => r.date >= today && weekdayOf(r.date) === rule.weekday && !cancelled.includes(r.date))
    .sort((a, b) => a.date.localeCompare(b.date));
}

export interface NextEvening {
  iso: string;
  isToday: boolean;
  daysAway: number;
  weekdayName: string;
  day: number;
  monthName: string;
}

/** The next club evening, skipping cancelled dates. "Today" lasts until 22:00. */
export function nextClubEvening(rule: ClubEveningRule, cancelled: string[], now = new Date()): NextEvening {
  const { iso: today, hour } = viennaNow(now);
  let candidate = today;
  if (weekdayOf(today) !== rule.weekday || hour >= 22) {
    candidate = addDays(today, ((rule.weekday - weekdayOf(today) + 7) % 7) || 7);
  }
  for (let i = 0; i < 60 && cancelled.includes(candidate); i++) candidate = addDays(candidate, 7);
  const d = toUtc(candidate);
  return {
    iso: candidate,
    isToday: candidate === today,
    daysAway: daysBetween(today, candidate),
    weekdayName: WEEKDAYS[rule.weekday],
    day: d.getUTCDate(),
    monthName: MONTHS[d.getUTCMonth()],
  };
}

export interface MovedEvening {
  date: string;
  place: string;
  /** First evening back at the regular venue, "5. Jänner" */
  backOn: string;
}

/** Set if the next club evening is at another venue. */
export function movedEvening(rule: ClubEveningRule | null, cancelled: string[], relocations: Relocation[]): MovedEvening | null {
  if (!rule) return null;
  const next = nextClubEvening(rule, cancelled);
  const moved = relocations.find((r) => r.date === next.iso);
  if (!moved) return null;
  const back = nextClubEvening(rule, [...cancelled, ...relocations.map((r) => r.date)]);
  return { date: moved.date, place: moved.place, backOn: `${back.day}. ${back.monthName}` };
}
