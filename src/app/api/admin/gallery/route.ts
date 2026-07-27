import { NextRequest, NextResponse } from "next/server";
import { revalidatePath } from "next/cache";
import { getSupabaseAdmin } from "@/lib/supabase-admin";

const GALLERY_BUCKET = "gallery";

export async function GET() {
  try {
    const sb = getSupabaseAdmin();
    const { data, error } = await sb
      .from("gallery_images")
      .select("*")
      .order("created_at", { ascending: false });

    if (error) throw error;

    const SUPABASE_URL = process.env.NEXT_PUBLIC_SUPABASE_URL!;
    const images = (data ?? []).map((row: { id: string; filename: string; alt: string; storage_path: string }) => ({
      id: row.id,
      filename: row.filename,
      alt: row.alt,
      src: `${SUPABASE_URL}/storage/v1/object/public/${GALLERY_BUCKET}/${row.storage_path}`,
    }));

    return NextResponse.json(images);
  } catch {
    return NextResponse.json([], { status: 500 });
  }
}

export async function DELETE(request: NextRequest) {
  const { searchParams } = new URL(request.url);
  const id = searchParams.get("id");

  if (!id) {
    return NextResponse.json({ error: "ID ist erforderlich." }, { status: 400 });
  }

  try {
    const sb = getSupabaseAdmin();

    // Get the record first to find the storage path
    const { data: record, error: fetchError } = await sb
      .from("gallery_images")
      .select("storage_path")
      .eq("id", id)
      .single();

    if (fetchError || !record) {
      return NextResponse.json({ error: "Bild nicht gefunden." }, { status: 404 });
    }

    // Delete from storage
    const { error: storageError } = await sb.storage
      .from(GALLERY_BUCKET)
      .remove([record.storage_path]);

    if (storageError) throw storageError;

    // Delete metadata
    const { error: dbError } = await sb
      .from("gallery_images")
      .delete()
      .eq("id", id);

    if (dbError) throw dbError;

    revalidatePath("/");
    revalidatePath("/gallery");

    return NextResponse.json({ ok: true });
  } catch {
    return NextResponse.json(
      { error: "Fehler beim Löschen." },
      { status: 500 }
    );
  }
}
