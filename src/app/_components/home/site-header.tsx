import Link from "next/link";
import { GALLERY_ENABLED } from "@/lib/features";

const links = [
  { href: "/#termine", label: "Termine" },
  { href: "/#mannschaften", label: "Mannschaften" },
  { href: "/#neuigkeiten", label: "Neuigkeiten" },
  { href: "/#mitglied", label: "Mitglied werden" },
  ...(GALLERY_ENABLED ? [{ href: "/gallery", label: "Galerie" }] : []),
  { href: "/#kontakt", label: "Kontakt" },
];

export function SiteHeader() {
  return (
    <header className="max-w-[1240px] mx-auto px-5 md:px-7">
      <div className="py-5 flex flex-wrap items-center justify-between gap-x-8 gap-y-3 border-b border-ink">
      <Link href="/" className="flex items-center gap-3.5 text-ink no-underline">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src="/vereinslogo_pferd.jpg" alt="" width={52} height={52} className="w-[52px] h-[52px] rounded-full" />
        <span className="flex flex-col leading-tight">
          <span className="font-serif opsz-sm text-[24px] font-bold leading-tight">1. Simmeringer Schachklub</span>
          <span className="label">Wien · 11. Bezirk</span>
        </span>
      </Link>
      <nav aria-label="Hauptnavigation">
        <ul className="flex flex-wrap gap-x-5 gap-y-0 text-[15px] font-medium">
          {links.map((l) => (
            <li key={l.href}>
              <Link href={l.href} className="inline-block py-2.5 text-navy hover:text-rust">
                {l.label}
              </Link>
            </li>
          ))}
        </ul>
      </nav>
      </div>
    </header>
  );
}
