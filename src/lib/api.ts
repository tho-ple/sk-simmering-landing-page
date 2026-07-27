import { Post } from "@/interfaces/post";
import { GalleryImage } from "@/interfaces/gallery-image";
import { getSupabaseAdmin } from "@/lib/supabase-admin";
import fs from "fs";
import { join, extname, parse } from "path";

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

const galleryDirectory = join(process.cwd(), "public/assets/gallery");
const SUPPORTED_EXTENSIONS = new Set([".jpg", ".jpeg", ".png", ".webp", ".gif"]);

function filenameToAlt(filename: string): string {
  return parse(filename).name.replace(/[-_]+/g, " ").trim();
}

export function getAllGalleryImages(): GalleryImage[] {
  if (!fs.existsSync(galleryDirectory)) return [];
  return fs
    .readdirSync(galleryDirectory)
    .filter((f) => SUPPORTED_EXTENSIONS.has(extname(f).toLowerCase()))
    .map((filename) => ({
      filename,
      src: `/assets/gallery/${filename}`,
      alt: filenameToAlt(filename),
      mtime: fs.statSync(join(galleryDirectory, filename)).mtimeMs,
    }))
    .sort((a, b) => b.mtime - a.mtime)
    .map(({ filename, src, alt }) => ({ filename, src, alt }));
}

export function getCarouselGalleryImages(count = 5): GalleryImage[] {
  return getAllGalleryImages().slice(0, count);
}
