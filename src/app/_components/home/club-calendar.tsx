"use client";

import { useEffect, useState } from "react";
import { nextClubEvening, type ClubEveningRule, type NextEvening, type Relocation } from "@/lib/dates";

type Props = {
  rule: ClubEveningRule;
  cancelled: string[];
  relocations: Relocation[];
  initial: NextEvening;
};

// Tear-off calendar sheet. The server renders it; the browser recomputes it so a
// cached page never shows yesterday's date.
export function ClubCalendar({ rule, cancelled, relocations, initial }: Props) {
  const [next, setNext] = useState(initial);
  useEffect(() => {
    setNext(nextClubEvening(rule, cancelled));
  }, [rule, cancelled]);

  const today = next.isToday;
  const moved = relocations.find((r) => r.date === next.iso);
  const when = today
    ? `ab ${rule.start} – komm vorbei!`
    : `${next.daysAway === 1 ? "morgen" : `in ${next.daysAway} Tagen`} · ab ${rule.start}`;

  return (
    <div className="justify-self-start w-full max-w-[420px] relative pr-3 pb-3">
      <div aria-hidden="true" className="absolute top-[34px] left-2.5 right-0 bottom-0 bg-[#e9dfcc] border-2 border-ink" />
      <div className="relative">
        <div aria-hidden="true" className="h-[26px] bg-ink flex items-center justify-around px-9">
          {Array.from({ length: 5 }, (_, i) => (
            <span key={i} className="w-2.5 h-2.5 rounded-full bg-paper" />
          ))}
        </div>
        <div
          className={`${today ? "bg-orange" : "bg-card"} border-2 border-t-0 border-ink shadow-hard-lg pt-6 px-7 flex flex-col items-center text-center`}
          role="group"
          aria-label={today ? "Heute ist Vereinsabend" : `Nächster Vereinsabend: ${next.weekdayName}, ${next.day}. ${next.monthName}`}
        >
          <p className="text-sm tracking-[0.12em] uppercase font-semibold">{today ? "Vereinsabend" : "Nächster Vereinsabend"}</p>
          <p className="mt-4 font-serif italic text-[30px] leading-none">{today ? "Heute" : next.weekdayName}</p>
          <p className="font-serif font-bold leading-[0.95] tracking-[-0.04em] text-[clamp(150px,17vw,230px)]">{next.day}</p>
          <p className="mb-5 text-[15px] tracking-[0.3em] uppercase font-semibold">{next.monthName}</p>
          <p className="-mx-7 self-stretch border-t-2 border-dashed border-ink py-4 px-5 text-lg font-semibold">
            {when}
            {moved && <span className="block">Ort: {moved.place.split(",")[0].trim()}</span>}
          </p>
        </div>
      </div>
    </div>
  );
}
