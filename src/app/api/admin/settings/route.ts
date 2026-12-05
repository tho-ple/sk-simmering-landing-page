import { NextRequest, NextResponse } from "next/server";
import { revalidatePath } from "next/cache";
import { getSupabaseAdmin } from "@/lib/supabase-admin";
import { getClubSettings } from "@/lib/api";

// Same values the site uses: stored settings merged with the defaults.
export async function GET() {
  try {
    return NextResponse.json(await getClubSettings());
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

    revalidatePath("/", "layout"); // footer + metadata use settings on every page
    revalidatePath("/kalender.ics");

    return NextResponse.json({ ok: true });
  } catch {
    return NextResponse.json(
      { error: "Fehler beim Speichern." },
      { status: 500 }
    );
  }
}
