import type { ClubSettings } from "@/lib/api";
import type { TournamentInfo } from "@/lib/chess-results";
import { formatShort, formatLong, parseClubEvening, parseDateList, upcomingRelocations } from "@/lib/dates";
import type { ScheduleEvent } from "@/lib/schedule";

const SITE_HOST = "schachklub-simmering.vercel.app";

type Props = { settings: ClubSettings; events: ScheduleEvent[]; tournament: TournamentInfo | null };

export function Termine({ settings, events, tournament }: Props) {
  const venue = settings.vereinsabend_ort.split(",")[0].trim();
  const rule = parseClubEvening(settings.vereinsabend_tag);
  const relocations = rule
    ? upcomingRelocations(settings.vereinsabend_ortswechsel, rule, parseDateList(settings.vereinsabend_ausfall))
    : [];
  const rows = [
    ...relocations.map((r) => ({
      date: `${formatShort(r.date)}, ${rule!.start}`,
      what: `Vereinsabend an einem anderen Ort${r.note ? ` – ${r.note}` : ""}`,
      where: r.place,
    })),
    { date: settings.vereinsabend_tag.replace(/^(\w+)/, "Jeden $1"), what: "Vereinsabend – freies Spiel", where: venue },
    ...events.slice(0, 5).map((e) => ({
      date: `${formatShort(e.date)}${e.time ? `, ${e.time}` : ""}`,
      what: e.title,
      where: e.place,
    })),
  ];

  return (
    <section id="termine" className="bg-navy text-card">
      <div className="max-w-[1240px] mx-auto px-5 md:px-7 py-[72px] grid gap-x-12 gap-y-10 grid-cols-1 lg:grid-cols-12">
        <div className="lg:col-span-4 flex flex-col gap-4">
          <p className="move !text-orange-light">1… e5</p>
          <h2 className="font-serif font-bold text-[clamp(38px,4.4vw,60px)] leading-none">Termine</h2>
          <p className="text-mist max-w-[340px]">Vereinsabende, Mannschaftskämpfe und Turniere – notiert wie auf einem Partieformular.</p>
          <a href={`webcal://${SITE_HOST}/kalender.ics`} className="text-card underline inline-flex items-center gap-2.5 min-h-[44px] font-semibold">
            <svg aria-hidden="true" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
              <rect x="3" y="5" width="18" height="16" />
              <path d="M3 10h18M8 3v4M16 3v4" />
            </svg>
            Kalender abonnieren
          </a>
        </div>

        <div className="lg:col-span-8 min-w-0">
          {/* phone: stacked rows, same scoresheet lines */}
          <ol className="md:hidden bg-card text-ink border-2 border-card">
            {rows.map((r, i) => (
              <li key={i} className="grid grid-cols-[40px_1fr] border-b border-line last:border-b-0">
                <span className="py-3.5 px-2.5 border-r border-ink text-lg font-bold tabular-nums">{i + 1}.</span>
                <span className="py-3.5 px-3.5 flex flex-col gap-0.5">
                  <span className="font-semibold">{r.date}</span>
                  <span>{r.what}</span>
                  <span className="text-muted text-[15px]">{r.where}</span>
                </span>
              </li>
            ))}
          </ol>
          <table className="hidden md:table bg-card text-ink w-full border-2 border-card border-collapse text-left">
            <thead>
              <tr className="label border-b-2 border-ink">
                <th scope="col" className="py-3 px-3.5 border-r border-ink w-14">Nr.</th>
                <th scope="col" className="py-3 px-3.5 border-r border-ink w-[200px]">Datum</th>
                <th scope="col" className="py-3 px-3.5 border-r border-ink">Was</th>
                <th scope="col" className="py-3 px-3.5">Wo</th>
              </tr>
            </thead>
            <tbody>
              {rows.map((r, i) => (
                <tr key={i} className="border-b border-line align-top">
                  <td className="py-4 px-3.5 border-r border-ink text-lg font-bold tabular-nums">{i + 1}.</td>
                  <td className="py-4 px-3.5 border-r border-ink font-semibold">{r.date}</td>
                  <td className="py-4 px-3.5 border-r border-ink">{r.what}</td>
                  <td className="py-4 px-3.5 text-muted">{r.where}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        {tournament && <TournamentNotice t={tournament} />}
      </div>
    </section>
  );
}

function TournamentNotice({ t }: { t: TournamentInfo }) {
  const mode = t.mode && /schweizer/i.test(t.mode) ? "Schweizer System" : t.mode;
  const facts = [
    ["Ort", t.venue],
    ["Modus", [t.rounds && `${t.rounds} Runden`, mode].filter(Boolean).join(", ")],
    ["Bedenkzeit", t.timeControl],
    ["Wertung", t.rating],
    ["Gemeldet", t.players > 0 ? `${t.players} Spieler:innen` : null],
  ].filter(([, v]) => v) as [string, string][];

  return (
    <article className="lg:col-span-12 grid gap-x-12 gap-y-7 border-2 border-orange-light p-[clamp(22px,3vw,36px)] grid-cols-1 lg:grid-cols-2">
      <div className="flex flex-col gap-3">
        <p className="text-sm font-semibold uppercase tracking-label text-orange-light font-semibold">
          Unser Turnier{t.date ? ` · ${formatLong(t.date)}` : ""}
        </p>
        <h3 className="font-serif font-bold text-[clamp(32px,3.6vw,50px)] leading-none">{t.name}</h3>
        <div className="grid gap-3 mt-2 w-max max-w-full">
          {t.announcementUrl && (
            <a href={t.announcementUrl} className="btn bg-orange-light text-ink hover:bg-card">
              Ausschreibung &amp; Anmeldung
            </a>
          )}
          <a href={t.url} className="btn border border-card text-card hover:bg-card hover:text-ink">
            Startliste auf chess-results
          </a>
        </div>
      </div>
      <dl className="grid grid-cols-[auto_1fr] items-baseline gap-x-5 gap-y-2.5 content-start">
        {facts.map(([k, v]) => (
          <div key={k} className="contents">
            <dt className="text-sm font-semibold uppercase tracking-label text-mist">{k}</dt>
            <dd>{v}</dd>
          </div>
        ))}
      </dl>
    </article>
  );
}
