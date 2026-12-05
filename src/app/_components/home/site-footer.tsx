import Link from "next/link";
import { getClubSettings } from "@/lib/api";

export async function SiteFooter() {
  const s = await getClubSettings();
  const [venue, ...addressParts] = s.vereinsabend_ort.split(",").map((p) => p.trim());

  return (
    <footer id="kontakt" className="bg-ink text-paper">
      <div aria-hidden="true" className="chessboard-strip" style={{ "--a": "#e8892a", "--b": "#1d1a16" } as React.CSSProperties} />
      <div className="max-w-[1240px] mx-auto px-5 md:px-7 pt-16 pb-10 grid gap-x-12 gap-y-8 items-baseline grid-cols-1 lg:grid-cols-3">
        <div className="flex flex-col gap-2.5">
          <p className="font-serif opsz-sm text-[34px] font-bold leading-tight">
            {s.kontakt_mobil ? "Fragen? Ruf einfach an." : "Fragen? Schreib uns."}
          </p>
          {s.kontakt_name && <p className="text-line">Ansprechpartner: {s.kontakt_name}</p>}
        </div>
        <div className="flex flex-col gap-1.5 text-[19px]">
          {s.kontakt_mobil && (
            <a href={`tel:${s.kontakt_mobil.replace(/[^\d+]/g, "")}`} className="text-paper underline min-h-[44px] inline-flex items-center">
              {s.kontakt_mobil}
            </a>
          )}
          {(s.kontakt_email || s.impressum_email) && (
            <a href={`mailto:${s.kontakt_email || s.impressum_email}`} className="text-paper underline min-h-[44px] inline-flex items-center break-all">
              {s.kontakt_email || s.impressum_email}
            </a>
          )}
        </div>
        <address className="not-italic flex flex-col gap-1.5 text-line">
          <span>{venue}</span>
          {addressParts.map((p) => (
            <span key={p}>{p}</span>
          ))}
        </address>
      </div>
      <div className="max-w-[1240px] mx-auto px-5 md:px-7">
        <div className="pt-5 pb-8 border-t border-[#4a433b] flex flex-wrap justify-between gap-3 text-[15px] text-line">
        <span>© {new Date().getFullYear()} 1. Simmeringer Schachklub</span>
        <Link href="/imprint" className="text-line underline">
          Impressum &amp; Datenschutz
        </Link>
        </div>
      </div>
    </footer>
  );
}
