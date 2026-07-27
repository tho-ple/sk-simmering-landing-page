import { NextRequest, NextResponse } from "next/server";
import { revalidatePath } from "next/cache";
import { createServerClient } from "@supabase/ssr";
import { getSupabaseAdmin } from "@/lib/supabase-admin";

async function getUser(req: NextRequest) {
  const res = NextResponse.next();
  const supabase = createServerClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!,
    {
      cookies: {
        getAll: () => req.cookies.getAll(),
        setAll: (cookiesToSet: { name: string; value: string; options?: Record<string, unknown> }[]) =>
          cookiesToSet.forEach(({ name, value, options }) =>
            res.cookies.set(name, value, options as Parameters<typeof res.cookies.set>[2])
          ),
      },
    }
  );
  const { data: { user } } = await supabase.auth.getUser();
  return user;
}

function sanitizeFilename(name: string): string {
  return name
    .toLowerCase()
    .replace(/[^a-z0-9._-]/g, "_")
    .replace(/_{2,}/g, "_")
    .replace(/^_|_$/g, "");
}

const BLOG_COVERS_BUCKET = "blog-covers";
const BLOG_AUTHORS_BUCKET = "blog-authors";
const GALLERY_BUCKET = "gallery";

export async function GET() {
  try {
    const sb = getSupabaseAdmin();

    const [coversRes, authorsRes, galleryRes] = await Promise.all([
      sb.storage.from(BLOG_COVERS_BUCKET).list("", { limit: 1000 }),
      sb.storage.from(BLOG_AUTHORS_BUCKET).list("", { limit: 1000 }),
      sb.storage.from(GALLERY_BUCKET).list("gallery", { limit: 1000 }),
    ]);

    const SUPABASE_URL = process.env.NEXT_PUBLIC_SUPABASE_URL!;

    const covers = (coversRes.data ?? [])
      .filter((f) => /\.(jpg|jpeg|png|gif|webp|svg)$/i.test(f.name))
      .map((f) => ({
        path: `${SUPABASE_URL}/storage/v1/object/public/${BLOG_COVERS_BUCKET}/${f.name}`,
        name: f.name,
      }));

    const authors = (authorsRes.data ?? [])
      .filter((f) => /\.(jpg|jpeg|png|gif|webp|svg)$/i.test(f.name))
      .map((f) => ({
        path: `${SUPABASE_URL}/storage/v1/object/public/${BLOG_AUTHORS_BUCKET}/${f.name}`,
        name: f.name,
      }));

    const gallery = (galleryRes.data ?? [])
      .filter((f) => /\.(jpg|jpeg|png|gif|webp)$/i.test(f.name))
      .map((f) => ({
        path: `${SUPABASE_URL}/storage/v1/object/public/${GALLERY_BUCKET}/gallery/${f.name}`,
        name: f.name,
      }));

    return NextResponse.json({ covers, authors, gallery });
  } catch {
    return NextResponse.json({ covers: [], authors: [], gallery: [] });
  }
}

export async function POST(request: NextRequest) {
  const user = await getUser(request);
  if (!user) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  try {
    const formData = await request.formData();
    const file = formData.get("file") as File | null;
    const type = formData.get("type") as string | null;

    if (!file || !type) {
      return NextResponse.json({ error: "Datei und Typ sind erforderlich." }, { status: 400 });
    }

    if (!["cover", "author", "gallery"].includes(type)) {
      return NextResponse.json({ error: "Ungültiger Typ." }, { status: 400 });
    }

    const allowed = ["image/jpeg", "image/png", "image/gif", "image/webp", "image/svg+xml"];
    if (!allowed.includes(file.type)) {
      return NextResponse.json({ error: "Nur Bilddateien sind erlaubt." }, { status: 400 });
    }

    const maxSize = 5 * 1024 * 1024;
    if (file.size > maxSize) {
      return NextResponse.json({ error: "Datei ist zu groß (max 5MB)." }, { status: 400 });
    }

    const ext = file.name.split(".").pop() || "jpg";
    const baseName = sanitizeFilename(file.name.replace(/\.\w+$/, ""));
    const filename = `${baseName}.${ext}`;

    const sb = getSupabaseAdmin();
    const buffer = Buffer.from(await file.arrayBuffer());

    let bucket: string;
    let storagePath: string;

    if (type === "cover") {
      bucket = BLOG_COVERS_BUCKET;
      storagePath = filename;
    } else if (type === "author") {
      bucket = BLOG_AUTHORS_BUCKET;
      storagePath = filename;
    } else {
      bucket = GALLERY_BUCKET;
      storagePath = `gallery/${filename}`;
    }

    const { error: uploadError } = await sb.storage
      .from(bucket)
      .upload(storagePath, buffer, {
        contentType: file.type,
        upsert: true,
      });

    if (uploadError) throw uploadError;

    // For gallery images, also insert metadata
    if (type === "gallery") {
      const alt = baseName.replace(/[_-]+/g, " ").trim();
      const { error: insertError } = await sb
        .from("gallery_images")
        .upsert(
          { filename, alt, storage_path: storagePath },
          { onConflict: "filename" }
        );
      if (insertError) throw insertError;
      revalidatePath("/");
      revalidatePath("/gallery");
    }

    const publicPath = `${process.env.NEXT_PUBLIC_SUPABASE_URL}/storage/v1/object/public/${bucket}/${storagePath}`;

    return NextResponse.json({ path: publicPath }, { status: 201 });
  } catch {
    return NextResponse.json(
      { error: "Beim Hochladen ist ein Fehler aufgetreten." },
      { status: 500 }
    );
  }
}
