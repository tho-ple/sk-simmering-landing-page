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
}

const DEFAULT_SETTINGS: ClubSettings = {
  vereinsabend_ort: "Bundesschulzentrum Geringergasse 2, 1110 Wien",
  vereinsabend_tag: "Dienstag ab 17:00",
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
};

export async function getClubSettings(): Promise<ClubSettings> {
  const sb = getSupabaseAdmin();
  const { data } = await sb
    .from("club_settings")
    .select("key, value");

  if (!data) return DEFAULT_SETTINGS;

  const map = Object.fromEntries(data.map((r: { key: string; value: string }) => [r.key, r.value]));
  return {
    vereinsabend_ort: map.vereinsabend_ort ?? DEFAULT_SETTINGS.vereinsabend_ort,
    vereinsabend_tag: map.vereinsabend_tag ?? DEFAULT_SETTINGS.vereinsabend_tag,
    impressum_name: map.impressum_name ?? DEFAULT_SETTINGS.impressum_name,
    impressum_adresse: map.impressum_adresse ?? DEFAULT_SETTINGS.impressum_adresse,
    impressum_plz_ort: map.impressum_plz_ort ?? DEFAULT_SETTINGS.impressum_plz_ort,
    impressum_land: map.impressum_land ?? DEFAULT_SETTINGS.impressum_land,
    impressum_email: map.impressum_email ?? DEFAULT_SETTINGS.impressum_email,
    impressum_ort_abweichend: map.impressum_ort_abweichend ?? DEFAULT_SETTINGS.impressum_ort_abweichend,
    impressum_kontakt_abweichend: map.impressum_kontakt_abweichend ?? DEFAULT_SETTINGS.impressum_kontakt_abweichend,
    kontakt_name: map.kontakt_name ?? DEFAULT_SETTINGS.kontakt_name,
    kontakt_email: map.kontakt_email ?? DEFAULT_SETTINGS.kontakt_email,
    kontakt_mobil: map.kontakt_mobil ?? DEFAULT_SETTINGS.kontakt_mobil,
    impressum_kontakt_name: map.impressum_kontakt_name ?? DEFAULT_SETTINGS.impressum_kontakt_name,
    impressum_kontakt_email: map.impressum_kontakt_email ?? DEFAULT_SETTINGS.impressum_kontakt_email,
    impressum_kontakt_mobil: map.impressum_kontakt_mobil ?? DEFAULT_SETTINGS.impressum_kontakt_mobil,
  };
}
