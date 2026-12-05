import type { Metadata } from "next";
import { Bodoni_Moda, Work_Sans } from "next/font/google";
import { SiteHeader } from "@/app/_components/home/site-header";
import { SiteFooter } from "@/app/_components/home/site-footer";
import { getClubSettings } from "@/lib/api";
import "./globals.css";

const serif = Bodoni_Moda({
  subsets: ["latin"],
  style: ["normal", "italic"],
  axes: ["opsz"],
  variable: "--font-serif",
});
const sans = Work_Sans({ subsets: ["latin"], variable: "--font-sans" });

const baseUrl = "https://schachklub-simmering.vercel.app";
const title = "1. Simmeringer Schachklub - Wien";

// Description comes from the club settings, so Google always shows the current day and place.
export async function generateMetadata(): Promise<Metadata> {
  const s = await getClubSettings();
  const venue = s.vereinsabend_ort.split(",")[0].trim();
  const description = `Schach spielen in Wien 1110, Simmering. Vereinsabend: ${s.vereinsabend_tag} im ${venue}. Komm vorbei und spiel mit!`;
  const image = { url: `${baseUrl}/vereinslogo_pferd.jpg`, width: 1024, height: 1024, alt: "1. Simmeringer Schachklub Logo" };
  return {
    metadataBase: new URL(baseUrl),
    verification: { google: "VEvzVKTitK_WmreqXG0kIlRSKzm0RIerTJ0BJ_f129c" },
    title,
    description,
    openGraph: { title, description, url: baseUrl, type: "website", locale: "de_AT", images: [image] },
    twitter: { card: "summary", title, description, images: [image.url] },
    alternates: { types: { "text/calendar": "/kalender.ics" } },
  };
}

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="de" className={`${serif.variable} ${sans.variable}`}>
      <head>
        <meta name="theme-color" content="#0f2a47" />
      </head>
      <body className="font-sans text-[17px] leading-relaxed antialiased">
        <SiteHeader />
        <div className="min-h-screen">{children}</div>
        <SiteFooter />
      </body>
    </html>
  );
}
