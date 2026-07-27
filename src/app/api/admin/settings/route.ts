import { NextRequest, NextResponse } from "next/server";
import { revalidatePath } from "next/cache";
import { getSupabaseAdmin } from "@/lib/supabase-admin";

export async function GET() {
  try {
    const sb = getSupabaseAdmin();
    const { data, error } = await sb.from("club_settings").select("key, value");
    if (error) throw error;

    const settings: Record<string, string> = {};
    for (const row of data as { key: string; value: string }[]) {
      settings[row.key] = row.value;
    }
    return NextResponse.json(settings);
  } catch {
    return NextResponse.json({}, { status: 500 });
  }
}

export async function PUT(request: NextRequest) {
  try {
    const body = await request.json() as Record<string, string>;
    const sb = getSupabaseAdmin();

    const rows = Object.entries(body).map(([key, value]) => ({
      key,
      value,
      updated_at: new Date().toISOString(),
    }));

    const { error } = await sb
      .from("club_settings")
      .upsert(rows, { onConflict: "key" });

    if (error) throw error;

    revalidatePath("/");

    return NextResponse.json({ ok: true });
  } catch {
    return NextResponse.json(
      { error: "Fehler beim Speichern." },
      { status: 500 }
    );
  }
}
