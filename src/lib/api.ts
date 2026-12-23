import { cache } from "react";
import { Post } from "@/interfaces/post";
import { GalleryImage } from "@/interfaces/gallery-image";
import { getSupabaseAdmin } from "@/lib/supabase-admin";

interface PostRow {
  slug: string;
  title: string;
  date: string;
  cover_image: string;
  author_name: string;
  author_picture: string;
  og_image_url: string;
  content: string;
}

function rowToPost(row: PostRow): Post {
  return {
    slug: row.slug,
    title: row.title,
    date: row.date,
    coverImage: row.cover_image,
    author: { name: row.author_name, picture: row.author_picture },
    excerpt: "",
    ogImage: { url: row.og_image_url },
    content: row.content,
  };
}

export async function getAllPosts(): Promise<Post[]> {
  const sb = getSupabaseAdmin();
  const { data } = await sb
    .from("posts")
    .select("*")
    .order("date", { ascending: false });
  return (data as PostRow[] | null)?.map(rowToPost) ?? [];
}

export async function getPostBySlug(slug: string): Promise<Post | null> {
  const sb = getSupabaseAdmin();
  const { data } = await sb
    .from("posts")
    .select("*")
    .eq("slug", slug)
    .single();
  return data ? rowToPost(data as PostRow) : null;
}

export async function getRecentPosts(): Promise<Post[]> {
  const oneMonthAgo = new Date();
  oneMonthAgo.setMonth(oneMonthAgo.getMonth() - 1);
  const cutoff = oneMonthAgo.toISOString();

  const sb = getSupabaseAdmin();
  const { data } = await sb
    .from("posts")
    .select("*")
    .gte("date", cutoff)
    .order("date", { ascending: false });
  return (data as PostRow[] | null)?.map(rowToPost) ?? [];
}

export async function getLatestPosts(count = 2): Promise<Post[]> {
  const sb = getSupabaseAdmin();
  const { data } = await sb
    .from("posts")
    .select("*")
    .order("date", { ascending: false })
    .limit(count);
  return (data as PostRow[] | null)?.map(rowToPost) ?? [];
}

export async function getAllPostSlugs(): Promise<string[]> {
  const sb = getSupabaseAdmin();
  const { data } = await sb
    .from("posts")
    .select("slug");
  return (data as { slug: string }[] | null)?.map((r) => r.slug) ?? [];
}

// --- Gallery ---

interface GalleryRow {
  filename: string;
  alt: string;
  storage_path: string;
}

function getSupabasePublicUrl(storagePath: string): string {
  const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL!;
  return `${supabaseUrl}/storage/v1/object/public/gallery/${storagePath}`;
}

export async function getAllGalleryImages(): Promise<GalleryImage[]> {
  const sb = getSupabaseAdmin();
  const { data } = await sb
    .from("gallery_images")
    .select("*")
    .order("created_at", { ascending: false });
  return (data as GalleryRow[] | null)?.map((row) => ({
    filename: row.filename,
    src: getSupabasePublicUrl(row.storage_path),
    alt: row.alt,
  })) ?? [];
}

export async function getCarouselGalleryImages(count = 5): Promise<GalleryImage[]> {
  const all = await getAllGalleryImages();
  return all.slice(0, count);
}

// --- Club Settings ---

export interface ClubSettings {
  vereinsabend_ort: string;
  vereinsabend_tag: string;
  /** Dates without a club evening, e.g. "22.12.2026, 29.12.2026" */
  vereinsabend_ausfall: string;
  /** JSON list of club evenings at another venue, see Relocation in dates.ts */
  vereinsabend_ortswechsel: string;
  impressum_name: string;
  impressum_adresse: string;
  impressum_plz_ort: string;
  impressum_land: string;
  impressum_email: string;
  impressum_ort_abweichend: string;
  impressum_kontakt_abweichend: string;
  kontakt_name: string;
  kontakt_email: string;
  kontakt_mobil: string;
  impressum_kontakt_name: string;
  impressum_kontakt_email: string;
  impressum_kontakt_mobil: string;
  mitglied_beitrag: string;
  bank_empfaenger: string;
  bank_iban: string;
  bank_bic: string;
  /** chess-results link of the club's next own tournament */
  turnier_url: string;
  /** chess-results links of the league tables, one per line */
  mannschaft_urls: string;
}

const DEFAULT_SETTINGS: ClubSettings = {
  vereinsabend_ort: "Weinhaus Hochmayer, Simmeringer Hauptstraße 42, 1110 Wien",
  vereinsabend_tag: "Dienstag ab 16:00",
  vereinsabend_ausfall: "",
  // Applies until the settings are first saved in the admin area; past dates are ignored.
  vereinsabend_ortswechsel: JSON.stringify([
    { date: "2026-12-29", place: "Gasthaus Markovic, Felsgasse 7, 1110 Wien", note: "Weinhaus Hochmayer geschlossen" },
  ]),
  impressum_name: "1. Simmeringer Schachklub",
  impressum_adresse: "Grillgasse 14A",
  impressum_plz_ort: "1110 Wien",
  impressum_land: "Österreich",
  impressum_email: "glattesmail@gmail.com",
  impressum_ort_abweichend: "false",
  impressum_kontakt_abweichend: "false",
  kontakt_name: "",
  kontakt_email: "",
  kontakt_mobil: "",
  impressum_kontakt_name: "",
  impressum_kontakt_email: "",
  impressum_kontakt_mobil: "",
  mitglied_beitrag: "60",
  bank_empfaenger: "1. Simmeringer Schachklub",
  bank_iban: "AT38 1200 0100 4781 7142",
  bank_bic: "BKAUATWWXXX",
  turnier_url: "https://s3.chess-results.com/tnr1548734.aspx?lan=0",
  mannschaft_urls:
    "https://s3.chess-results.com/tnr1453870.aspx?lan=0\nhttps://s3.chess-results.com/tnr1453878.aspx?lan=0",
};

// cache(): layout metadata, footer and page share one query per request.
export const getClubSettings = cache(async (): Promise<ClubSettings> => {
  const sb = getSupabaseAdmin();
  const { data } = await sb.from("club_settings").select("key, value");
  if (!data) return DEFAULT_SETTINGS;

  const map = Object.fromEntries(
    data.map((r: { key: string; value: string }) => [r.key, r.value])
  ) as Partial<ClubSettings>;
  const result = { ...DEFAULT_SETTINGS };
  for (const key of Object.keys(DEFAULT_SETTINGS) as (keyof ClubSettings)[]) {
    if (map[key] != null) result[key] = map[key]!;
  }
  return result;
});
