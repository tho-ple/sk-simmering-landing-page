import type { ClubSettings } from "@/lib/api";
import { CopyButton } from "./copy-button";

export function Mitglied({ settings }: { settings: ClubSettings }) {
  const fee = settings.mitglied_beitrag.trim();
  const bank = [
    { label: "IBAN", value: settings.bank_iban.trim() },
    { label: "BIC", value: settings.bank_bic.trim() },
  ].filter((b) => b.value);

  return (
    <section id="mitglied" className="bg-orange">
      <div className="max-w-[1240px] mx-auto px-5 md:px-7 py-20 grid gap-x-12 gap-y-12 items-center grid-cols-1 lg:grid-cols-2">
        <div className="flex flex-col gap-4">
          <p className="move !text-ink">3… d5</p>
          <h2 className="font-serif font-bold text-[clamp(40px,5vw,68px)] leading-[0.98]">
            {fee ? <>Mitglied werden kostet {fee}&#8239;€ im Jahr.</> : "Mitglied werden"}
          </h2>
          <p className="max-w-[460px] text-lg">Der Mitgliedsbeitrag unterstützt Trainings, Turniere und Vereinsaktivitäten.</p>
        </div>

        {bank.length > 0 && (
          <div className="bg-card border border-ink shadow-hard-ink">
            <div className="flex flex-wrap justify-between items-center gap-x-4 gap-y-1 px-5 py-3 border-b border-dashed border-ink label">
              <span>Zahlungsanweisung</span>
              <span>Mitgliedsbeitrag</span>
            </div>
            <dl className="px-5 pt-2 pb-5 flex flex-col">
              <div className="py-3.5 border-b border-line">
                <dt className="label">Empfänger:in</dt>
                <dd className="text-xl font-semibold">{settings.bank_empfaenger}</dd>
              </div>
              {bank.map((b) => (
                <div key={b.label} className="py-3.5 border-b border-line flex items-center justify-between gap-3 flex-wrap">
                  <div>
                    <dt className="label">{b.label}</dt>
                    <dd className="font-mono text-[21px] font-bold tracking-[0.04em]">{b.value}</dd>
                  </div>
                  <CopyButton value={b.value.replace(/\s/g, "")} label={b.label} />
                </div>
              ))}
              <div className="pt-3.5 flex justify-between gap-3 flex-wrap">
                {fee && (
                  <div>
                    <dt className="label">Betrag</dt>
                    <dd className="text-xl font-semibold">{/^\d+$/.test(fee) ? `${fee},00` : fee} €</dd>
                  </div>
                )}
                <div>
                  <dt className="label">Verwendungszweck</dt>
                  <dd className="text-xl font-semibold">Mitgliedsbeitrag + dein Name</dd>
                </div>
              </div>
            </dl>
          </div>
        )}
      </div>
    </section>
  );
}
