import { NextRequest, NextResponse } from "next/server";
import { revalidatePath } from "next/cache";
import { getSupabaseAdmin } from "@/lib/supabase-admin";

export async function GET() {
  try {
    const sb = getSupabaseAdmin();
    const { data, error } = await sb
      .from("posts")
      .select("slug, title, date, author_name")
      .order("date", { ascending: false });

    if (error) throw error;

    const posts = (data ?? []).map((row) => ({
      slug: row.slug,
      title: row.title,
      date: row.date,
      author: { name: row.author_name },
    }));

    return NextResponse.json(posts);
  } catch {
    return NextResponse.json(
      { error: "Failed to load posts" },
      { status: 500 }
    );
  }
}

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { title, coverImage, authorName, authorPicture, content } = body;

    if (!title || !content) {
      return NextResponse.json(
        { error: "Titel und Inhalt sind erforderlich." },
        { status: 400 }
      );
    }

    const now = new Date();
    const prefix = now.toISOString().slice(0, 10).replace(/-/g, "");
    const slugPart = title
      .toLowerCase()
      .replace(/ä/g, "ae")
      .replace(/ö/g, "oe")
      .replace(/ü/g, "ue")
      .replace(/ß/g, "ss")
      .replace(/[^a-z0-9]+/g, "_")
      .replace(/(^_|_$)/g, "");
    const slug = `${prefix}_${slugPart}`;

    const sb = getSupabaseAdmin();
    const { error } = await sb.from("posts").insert({
      slug,
      title,
      date: now.toISOString(),
      cover_image: coverImage || "",
      author_name: authorName || "Admin",
      author_picture: authorPicture || "",
      og_image_url: coverImage || "",
      content,
    });

    if (error) throw error;

    revalidatePath("/");
    revalidatePath("/admin/blog");
    revalidatePath("/posts");
    revalidatePath(`/posts/${slug}`);

    return NextResponse.json({ slug }, { status: 201 });
  } catch {
    return NextResponse.json(
      { error: "Beim Erstellen des Beitrags ist ein Fehler aufgetreten." },
      { status: 500 }
    );
  }
}

export async function DELETE(request: NextRequest) {
  const { searchParams } = new URL(request.url);
  const slug = searchParams.get("slug");

  if (!slug) {
    return NextResponse.json({ error: "Slug ist erforderlich." }, { status: 400 });
  }

  try {
    const sb = getSupabaseAdmin();
    const { error } = await sb.from("posts").delete().eq("slug", slug);

    if (error) throw error;

    revalidatePath("/");
    revalidatePath("/admin/blog");
    revalidatePath("/posts");
    revalidatePath(`/posts/${slug}`);

    return NextResponse.json({ ok: true });
  } catch {
    return NextResponse.json(
      { error: "Beim Löschen ist ein Fehler aufgetreten." },
      { status: 500 }
    );
  }
}
