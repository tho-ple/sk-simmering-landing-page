import type { ClubSettings } from "@/lib/api";
import { formatShort, nextClubEvening, parseClubEvening, parseDateList, upcomingRelocations } from "@/lib/dates";
import { ClubCalendar } from "./club-calendar";

export function Hero({ settings }: { settings: ClubSettings }) {
  const [venue, ...address] = settings.vereinsabend_ort.split(",").map((p) => p.trim());
  const [when, whenNote] = settings.vereinsabend_tag.split(/\s*\(/);
  const rule = parseClubEvening(settings.vereinsabend_tag);
  const cancelled = parseDateList(settings.vereinsabend_ausfall);
  const relocations = rule ? upcomingRelocations(settings.vereinsabend_ortswechsel, rule, cancelled) : [];
  const next = rule && nextClubEvening(rule, cancelled);
  const moved = relocations.find((r) => r.date === next?.iso); // the next evening is somewhere else
  const [movedVenue, ...movedAddress] = moved?.place.split(",").map((p) => p.trim()) ?? [];
  const route = `https://www.google.com/maps/dir/?api=1&destination=${encodeURIComponent(moved?.place ?? settings.vereinsabend_ort)}`;

  return (
    <section id="top" className="max-w-[1240px] mx-auto px-5 md:px-7 pt-14 pb-[72px] grid gap-x-12 gap-y-12 items-start grid-cols-1 lg:grid-cols-2">
      <div className="flex flex-col gap-7">
        <p className="move">1. e4</p>
        <h1 className="font-serif font-bold text-[clamp(44px,6.4vw,92px)] leading-[0.98] tracking-[-0.02em] [text-wrap:balance]">
          {rule ? `${weekdayPlural(rule.weekday)} wird in Simmering ` : "In Simmering wird "}
          <em className="font-medium text-navy">Schach</em> gespielt.
        </h1>

        {moved && (
          <div role="note" className="bg-orange border-2 border-ink shadow-hard p-6 md:px-7 max-w-[520px]">
            <p className="label !text-ink">Anderer Ort am {formatShort(moved.date)}</p>
            <p className="mt-1 text-xl font-semibold">
              {movedVenue}
              {movedAddress.length > 0 && <span className="block font-normal text-[17px]">{movedAddress.join(", ")}</span>}
            </p>
            {moved.note && <p className="mt-2 text-[17px]">{moved.note}</p>}
          </div>
        )}

        <dl className="bg-card border border-ink shadow-hard p-6 md:px-7 grid grid-cols-[auto_1fr] items-baseline gap-x-5 gap-y-3 max-w-[520px]">
          <dt className="label">Wann</dt>
          <dd className="text-xl font-semibold">
            {when}
            {whenNote && <span className="font-normal text-muted text-base"> ({whenNote}</span>}
          </dd>
          <dt className="label">Wo</dt>
          <dd className="text-xl font-semibold">
            {venue}
            {address.length > 0 && <span className="block font-normal text-[17px]">{address.join(", ")}</span>}
          </dd>
          <dt className="label">Wer</dt>
          <dd className="text-xl font-semibold">
            Alle, die gern Schach spielen.
            <span className="block font-normal text-[17px]">Komm vorbei und spiel mit!</span>
          </dd>
        </dl>

        <div className="flex flex-wrap gap-3.5">
          <a href={route} className="btn-navy">
            Route planen{moved && ` (${movedVenue})`}
            <svg aria-hidden="true" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
              <path d="M5 12h14M13 6l6 6-6 6" />
            </svg>
          </a>
        </div>
      </div>

      {rule && next && <ClubCalendar rule={rule} cancelled={cancelled} relocations={relocations} initial={next} />}
    </section>
  );
}

function weekdayPlural(weekday: number): string {
  return ["Sonntags", "Montags", "Dienstags", "Mittwochs", "Donnerstags", "Freitags", "Samstags"][weekday];
}
