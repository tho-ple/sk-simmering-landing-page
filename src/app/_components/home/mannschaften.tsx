import type { TeamSummary, TeamRound } from "@/lib/chess-results";
import { formatShort } from "@/lib/dates";

const RESULT: Record<NonNullable<TeamRound["result"]>, { label: string; className: string }> = {
  S: { label: "Sieg", className: "bg-navy text-card" },
  R: { label: "Remis", className: "bg-orange-light text-ink" },
  N: { label: "Niederl.", className: "border border-ink text-ink" },
};

function shortDate(iso: string | null) {
  if (!iso) return "";
  const [, m, d] = iso.split("-");
  return `${Number(d)}. ${Number(m)}.`;
}

/** "5½ : 2½" as three cells, so the colons line up down the column. */
function Score({ score }: { score: string | null }) {
  const [home, away] = (score ?? "").split(/s*:s*/);
  const cell = "text-lg font-bold tabular-nums whitespace-nowrap";
  if (away === undefined) return <span className={`${cell} col-span-3 text-center`}>{score}</span>;
  return (
    <>
      <span className={`${cell} text-right`}>{home}</span>
      <span className={cell} aria-hidden="true">:</span>
      <span className={cell}>
        <span className="sr-only"> zu </span>
        {away}
      </span>
    </>
  );
}

export function Mannschaften({ teams }: { teams: TeamSummary[] }) {
  if (teams.length === 0) return null;
  const competition = teams[0].competition;
  const lastPlayed = Math.max(0, ...teams.flatMap((t) => t.rounds.filter((r) => r.score).map((r) => r.round)));

  return (
    <section id="mannschaften" className="max-w-[1240px] mx-auto px-5 md:px-7 pt-20 pb-6">
      <div className="flex flex-wrap items-baseline justify-between gap-3 border-b-[3px] border-double border-ink pb-3.5 mb-9">
        <div className="flex items-baseline gap-4 flex-wrap">
          <h2 className="font-serif font-bold text-[clamp(38px,4.4vw,60px)] leading-none">Mannschaften</h2>
          <span className="move">2. Sc3</span>
        </div>
        <span className="text-muted text-[15px]">
          {competition}
          {lastPlayed > 0 && ` · Stand nach Runde ${lastPlayed}`}
        </span>
      </div>

      <div className="grid gap-x-12 gap-y-8 grid-cols-1 lg:grid-cols-2">
        {teams.map((t) => {
          const played = t.rounds.filter((r) => r.score);
          const next = t.rounds.find((r) => !r.score);
          return (
            <article key={t.url} className="bg-card border border-ink flex flex-col">
              <div className="flex items-end justify-between gap-4 px-6 py-5 border-b border-ink">
                <div>
                  <h3 className="font-serif opsz-sm text-[30px] leading-tight font-bold">{t.className}</h3>
                  <p className="mt-1 text-muted text-[15px]">
                    {t.matchPoints} {t.matchPoints === "1" ? "Mannschaftspunkt" : "Mannschaftspunkte"} · {t.boardPoints} Brettpunkte
                  </p>
                </div>
                <p className="text-right leading-none">
                  <span className="font-serif text-[64px] font-bold">{t.place}.</span>
                  <span className="block label mt-1.5">Platz von {t.teamsCount}</span>
                </p>
              </div>

              <div className="px-6 pt-1.5 pb-2 grid grid-cols-[auto_auto_auto_auto_1fr] sm:grid-cols-[auto_1fr_auto_auto_auto_auto] gap-x-2 sm:gap-x-3.5">
                {played.map((r) => (
                  <div key={r.round} className="col-span-full grid grid-cols-subgrid gap-y-0.5 items-center py-3 border-b border-line-soft">
                    <span className="text-[15px] text-muted col-span-full sm:col-span-1">{shortDate(r.date)}</span>
                    <span className="col-span-full sm:col-span-1 pb-1 sm:pb-0">
                      {r.home ? "Heim gegen" : "Auswärts bei"} {r.opponent}
                    </span>
                    <Score score={r.score} />
                    {r.result && (
                      <span className={`text-sm font-bold tracking-[0.06em] uppercase px-2 py-1 w-[92px] ml-2 sm:ml-0 text-center ${RESULT[r.result].className}`}>
                        {RESULT[r.result].label}
                      </span>
                    )}
                  </div>
                ))}
                {next && (
                  <p className="col-span-full py-3.5 font-semibold">
                    <span className="text-rust">{next.date ? formatShort(next.date) : `Runde ${next.round}`}:</span>{" "}
                    {next.home ? "Heimspiel gegen" : "auswärts bei"} {next.opponent}
                  </p>
                )}
              </div>

              <a href={t.url} className="mt-auto flex justify-between items-center min-h-[52px] px-6 border-t border-ink font-semibold text-navy hover:text-rust">
                Tabelle auf chess-results <span aria-hidden="true">→</span>
              </a>
            </article>
          );
        })}
      </div>
    </section>
  );
}
