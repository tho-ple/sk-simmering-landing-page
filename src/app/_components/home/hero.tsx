import type { ClubSettings } from "@/lib/api";
import { movedEvening, nextClubEvening, parseClubEvening, parseDateList, upcomingRelocations } from "@/lib/dates";
import { ClubCalendar } from "./club-calendar";
import { EveningInfo } from "./evening-info";

export function Hero({ settings }: { settings: ClubSettings }) {
  const rule = parseClubEvening(settings.vereinsabend_tag);
  const cancelled = parseDateList(settings.vereinsabend_ausfall);
  const relocations = rule ? upcomingRelocations(settings.vereinsabend_ortswechsel, rule, cancelled) : [];

  return (
    <section id="top" className="max-w-[1240px] mx-auto px-5 md:px-7 pt-14 pb-[72px] grid gap-x-12 gap-y-12 items-start grid-cols-1 lg:grid-cols-2">
      <div className="flex flex-col gap-7">
        <p className="move">1. e4</p>
        <h1 className="font-serif font-bold text-[clamp(44px,6.4vw,92px)] leading-[0.98] tracking-[-0.02em] [text-wrap:balance]">
          {rule ? `${weekdayPlural(rule.weekday)} wird in Simmering ` : "In Simmering wird "}
          <em className="font-medium text-navy">Schach</em> gespielt.
        </h1>

        <EveningInfo
          when={settings.vereinsabend_tag}
          place={settings.vereinsabend_ort}
          rule={rule}
          cancelled={cancelled}
          relocations={relocations}
          initial={movedEvening(rule, cancelled, relocations)}
        />
      </div>

      {rule && <ClubCalendar rule={rule} cancelled={cancelled} initial={nextClubEvening(rule, cancelled)} />}
    </section>
  );
}

function weekdayPlural(weekday: number): string {
  return ["Sonntags", "Montags", "Dienstags", "Mittwochs", "Donnerstags", "Freitags", "Samstags"][weekday];
}
