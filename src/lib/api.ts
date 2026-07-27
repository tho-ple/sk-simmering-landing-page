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
}

const DEFAULT_SETTINGS: ClubSettings = {
  vereinsabend_ort: "Bundesschulzentrum Geringergasse 2, 1110 Wien",
  vereinsabend_tag: "Dienstag ab 17:00",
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
  };
}
