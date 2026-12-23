"use client";

import { useEffect, useState } from "react";
import { formatShort, movedEvening, type ClubEveningRule, type MovedEvening, type Relocation } from "@/lib/dates";

type Props = {
  when: string; // "Dienstag ab 16:00 (Dezember bis Februar)"
  place: string; // regular venue
  rule: ClubEveningRule | null;
  cancelled: string[];
  relocations: Relocation[];
  initial: MovedEvening | null;
};

// Info box and route button. If the next evening is somewhere else, both show that one.
// Like the calendar sheet, the browser recomputes it so a cached page is never out of date.
export function EveningInfo({ when, place, rule, cancelled, relocations, initial }: Props) {
  const [moved, setMoved] = useState(initial);
  useEffect(() => {
    setMoved(movedEvening(rule, cancelled, relocations));
  }, [rule, cancelled, relocations]);

  const [regularWhen, whenNote] = when.split(/\s*\(/);
  const currentPlace = moved?.place ?? place;
  const [venue, ...address] = currentPlace.split(",").map((p) => p.trim());
  const route = `https://www.google.com/maps/dir/?api=1&destination=${encodeURIComponent(currentPlace)}`;

  return (
    <>
      <div className="bg-card border border-ink shadow-hard max-w-[520px]">
        <dl className="p-6 md:px-7 grid grid-cols-[auto_1fr] items-baseline gap-x-5 gap-y-3">
          <dt className="label">Wann</dt>
          <dd className="text-xl font-semibold">
            {moved && rule ? `${formatShort(moved.date)} ab ${rule.start}` : regularWhen}
            {!moved && whenNote && <span className="font-normal text-muted text-base"> ({whenNote}</span>}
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
        {moved && (
          <p className="px-6 md:px-7 py-3 bg-orange border-t border-ink text-[17px]">
            Ab {moved.backOn} wieder im <strong className="font-semibold">{place.split(",")[0].trim()}</strong>
          </p>
        )}
      </div>

      <div className="flex flex-wrap gap-3.5">
        <a href={route} className="btn-navy">
          Route planen
          <svg aria-hidden="true" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
            <path d="M5 12h14M13 6l6 6-6 6" />
          </svg>
        </a>
      </div>
    </>
  );
}
