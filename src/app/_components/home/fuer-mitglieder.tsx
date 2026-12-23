import Link from "next/link";
import { GALLERY_ENABLED } from "@/lib/features";

const links: { href: string; label: string; internal?: boolean }[] = [
  ...(GALLERY_ENABLED ? [{ href: "/gallery", label: "Alle Fotos in der Galerie", internal: true }] : []),
  { href: "https://lichess.org/team/1-simmeringer-schachklub", label: "Online-Klub auf Lichess" },
  { href: "https://www.chess.com/club/1-simmeringer-schachklub/join", label: "Online-Klub auf Chess.com" },
];

export function FuerMitglieder() {
  const row = "flex justify-between items-center min-h-[56px] border-b border-ink font-semibold text-ink hover:text-rust";
  return (
    <section className="max-w-[1240px] mx-auto px-5 md:px-7 pt-[88px] pb-[72px] grid gap-x-12 gap-y-10 grid-cols-1 lg:grid-cols-12">
      <div className="lg:col-span-4 flex flex-col gap-4">
        <p className="move">4. fxe5</p>
        <h2 className="font-serif font-bold text-[clamp(36px,4vw,54px)] leading-none">Für Mitglieder</h2>
        <p className="text-[#3b352e]">Alles, was zwischen den Vereinsabenden passiert.</p>
      </div>
      <nav aria-label="Links für Mitglieder" className="lg:col-span-8 flex flex-col border-t border-ink">
        {links.map((l) =>
          l.internal ? (
            <Link key={l.href} href={l.href} className={row}>
              {l.label} <span aria-hidden="true">→</span>
            </Link>
          ) : (
            <a key={l.href} href={l.href} className={row}>
              {l.label} <span aria-hidden="true">→</span>
            </a>
          )
        )}
      </nav>
    </section>
  );
}
