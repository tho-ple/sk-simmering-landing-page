// Calendar feed (webcal://…/kalender.ics): weekly club evening, league matches and the
// club's tournament. Built from the same data as the homepage, so it updates itself.

import { getClubData } from "@/lib/schedule";
import { addDays, parseClubEvening, parseDateList, upcomingRelocations, viennaNow, weekdayOf } from "@/lib/dates";

export const revalidate = 3600;

const VTIMEZONE = [
  "BEGIN:VTIMEZONE", "TZID:Europe/Vienna",
  "BEGIN:DAYLIGHT", "TZOFFSETFROM:+0100", "TZOFFSETTO:+0200", "TZNAME:CEST", "DTSTART:19700329T020000", "RRULE:FREQ=YEARLY;BYMONTH=3;BYDAY=-1SU", "END:DAYLIGHT",
  "BEGIN:STANDARD", "TZOFFSETFROM:+0200", "TZOFFSETTO:+0100", "TZNAME:CET", "DTSTART:19701025T030000", "RRULE:FREQ=YEARLY;BYMONTH=10;BYDAY=-1SU", "END:STANDARD",
  "END:VTIMEZONE",
];
const BYDAY = ["SU", "MO", "TU", "WE", "TH", "FR", "SA"];

function escape(text: string) {
  return text.replace(/\\/g, "\\\\").replace(/;/g, "\\;").replace(/,/g, "\\,").replace(/\n/g, "\\n");
}
function local(iso: string, time: string) {
  return `${iso.replace(/-/g, "")}T${time.replace(":", "")}00`;
}
function plusHours(time: string, hours: number) {
  const [h, m] = time.split(":").map(Number);
  return `${String(Math.min(h + hours, 23)).padStart(2, "0")}:${String(m).padStart(2, "0")}`;
}
/** Lines longer than 75 octets must be folded (RFC 5545); umlauts take two bytes. */
const encoder = new TextEncoder();
function fold(line: string) {
  const out: string[] = [];
  let current = "";
  for (const ch of line) {
    if (encoder.encode(current + ch).length > 74) {
      out.push(current);
      current = " ";
    }
    current += ch;
  }
  out.push(current);
  return out.join("\r\n");
}

export async function GET() {
  const { settings, events } = await getClubData();
  const stamp = new Date().toISOString().replace(/[-:]/g, "").slice(0, 15) + "Z";
  const lines = [
    "BEGIN:VCALENDAR", "VERSION:2.0", "PRODID:-//1. Simmeringer Schachklub//Termine//DE", "CALSCALE:GREGORIAN", "METHOD:PUBLISH",
    "X-WR-CALNAME:1. Simmeringer Schachklub", "X-WR-TIMEZONE:Europe/Vienna", "REFRESH-INTERVAL;VALUE=DURATION:PT12H",
    ...VTIMEZONE,
  ];

  const rule = parseClubEvening(settings.vereinsabend_tag);
  if (rule) {
    const today = viennaNow().iso;
    const cancelled = parseDateList(settings.vereinsabend_ausfall);
    const first = addDays(today, (rule.weekday - weekdayOf(today) + 7) % 7);
    lines.push(
      "BEGIN:VEVENT", `UID:vereinsabend@schachklub-simmering`, `DTSTAMP:${stamp}`,
      `DTSTART;TZID=Europe/Vienna:${local(first, rule.start)}`,
      `DTEND;TZID=Europe/Vienna:${local(first, plusHours(rule.start, 4))}`,
      `RRULE:FREQ=WEEKLY;BYDAY=${BYDAY[rule.weekday]}`,
      ...cancelled.map((d) => `EXDATE;TZID=Europe/Vienna:${local(d, rule.start)}`),
      `SUMMARY:${escape("Vereinsabend")}`, `LOCATION:${escape(settings.vereinsabend_ort)}`, "END:VEVENT"
    );
    // One evening at another venue: replaces that single occurrence of the series.
    for (const r of upcomingRelocations(settings.vereinsabend_ortswechsel, rule, cancelled)) {
      lines.push(
        "BEGIN:VEVENT", `UID:vereinsabend@schachklub-simmering`, `DTSTAMP:${stamp}`,
        `RECURRENCE-ID;TZID=Europe/Vienna:${local(r.date, rule.start)}`,
        `DTSTART;TZID=Europe/Vienna:${local(r.date, rule.start)}`,
        `DTEND;TZID=Europe/Vienna:${local(r.date, plusHours(rule.start, 4))}`,
        `SUMMARY:${escape("Vereinsabend (anderer Ort)")}`, `LOCATION:${escape(r.place)}`,
        ...(r.note ? [`DESCRIPTION:${escape(r.note)}`] : []), "END:VEVENT"
      );
    }
  }

  for (const e of events) {
    const uid = `${e.date}-${e.title.replace(/[^a-z0-9]/gi, "").slice(0, 40)}@schachklub-simmering`;
    const when = e.time
      ? [`DTSTART;TZID=Europe/Vienna:${local(e.date, e.time)}`, `DTEND;TZID=Europe/Vienna:${local(e.date, plusHours(e.time, 5))}`]
      : [`DTSTART;VALUE=DATE:${e.date.replace(/-/g, "")}`, `DTEND;VALUE=DATE:${addDays(e.date, 1).replace(/-/g, "")}`];
    lines.push(
      "BEGIN:VEVENT", `UID:${uid}`, `DTSTAMP:${stamp}`, ...when,
      `SUMMARY:${escape(e.title)}`, `LOCATION:${escape(e.place)}`,
      ...(e.url ? [`URL:${e.url}`] : []), "END:VEVENT"
    );
  }
  lines.push("END:VCALENDAR");

  return new Response(lines.map(fold).join("\r\n") + "\r\n", {
    headers: {
      "Content-Type": "text/calendar; charset=utf-8",
      "Content-Disposition": 'inline; filename="kalender.ics"',
    },
  });
}
