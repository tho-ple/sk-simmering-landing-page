import { WEEKDAYS, formatShort, weekdayOf, type ClubEveningRule, type Relocation } from "@/lib/dates";

const INPUT = "w-full px-3 py-2.5 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500";

/** Returns a message for the first problem, or null. The site ignores dates that fail these checks. */
export function validateRelocations(list: Relocation[], rule: ClubEveningRule | null, cancelled: string[]): string | null {
  const seen = new Set<string>();
  for (const r of list) {
    if (!r.date) return "Bitte bei jedem Eintrag ein Datum wählen.";
    const day = formatShort(r.date);
    if (!r.place.trim()) return `${day}: Bitte den Ort angeben.`;
    if (!rule) return "Beim Vereinsabend fehlen Wochentag oder Uhrzeit (z.B. Dienstag ab 17:00).";
    if (weekdayOf(r.date) !== rule.weekday) return `${day}: Der Vereinsabend ist am ${WEEKDAYS[rule.weekday]}. Bitte das Datum prüfen.`;
    if (cancelled.includes(r.date)) return `${day}: Dieser Tag steht auch bei „Kein Vereinsabend an“.`;
    if (seen.has(r.date)) return `${day}: Dieses Datum ist doppelt eingetragen.`;
    seen.add(r.date);
  }
  return null;
}

type Props = { value: Relocation[]; onChange: (list: Relocation[]) => void; error?: string };

/** Club evenings that take place somewhere else, one card per date. */
export function RelocationEditor({ value, onChange, error }: Props) {
  const change = (index: number, patch: Partial<Relocation>) =>
    onChange(value.map((r, i) => (i === index ? { ...r, ...patch } : r)));

  return (
    <fieldset>
      <legend className="block text-sm font-medium text-gray-700 mb-1">Vereinsabend an einem anderen Ort</legend>
      <p className="mb-3 text-sm text-gray-500">
        Zum Beispiel, wenn das Lokal geschlossen ist. Der Hinweis erscheint auf der Startseite und im Kalender und verschwindet nach dem Termin von selbst.
      </p>
      <div className="space-y-3">
        {value.map((r, i) => (
          <div key={i} className="border border-gray-200 rounded-md p-4 space-y-3">
            <label className="block text-sm text-gray-700">
              Datum
              <input type="date" value={r.date} onChange={(e) => change(i, { date: e.target.value })} className={INPUT} />
            </label>
            <label className="block text-sm text-gray-700">
              Ort (Name, Straße, PLZ, Ort)
              <input type="text" value={r.place} onChange={(e) => change(i, { place: e.target.value })} placeholder="Gasthaus Beispiel, Straße 1, 1110 Wien" className={INPUT} />
            </label>
            <label className="block text-sm text-gray-700">
              Hinweis (optional)
              <input type="text" value={r.note} onChange={(e) => change(i, { note: e.target.value })} placeholder="Stammlokal geschlossen" className={INPUT} />
            </label>
            <button type="button" onClick={() => onChange(value.filter((_, j) => j !== i))} className="text-sm text-red-600 hover:underline">
              Eintrag entfernen
            </button>
          </div>
        ))}
      </div>
      {error && <p role="alert" className="mt-2 text-sm text-red-600">{error}</p>}
      <button
        type="button"
        onClick={() => onChange([...value, { date: "", place: "", note: "" }])}
        className="mt-3 px-4 py-2 text-sm border border-gray-300 rounded-md text-gray-700 hover:bg-gray-50"
      >
        + Termin hinzufügen
      </button>
    </fieldset>
  );
}
