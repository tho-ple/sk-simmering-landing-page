import { NextRequest, NextResponse } from "next/server";
import { createServerClient } from "@supabase/ssr";
import fs from "fs";
import path from "path";

const publicDir = path.join(process.cwd(), "public");

function scanImages(dir: string, prefix: string): { path: string; name: string }[] {
  if (!fs.existsSync(dir)) return [];
  const results: { path: string; name: string }[] = [];
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    if (entry.isDirectory()) {
      results.push(...scanImages(path.join(dir, entry.name), `${prefix}/${entry.name}`));
    } else if (/\.(jpg|jpeg|png|gif|webp|svg)$/i.test(entry.name)) {
      results.push({ path: `${prefix}/${entry.name}`, name: entry.name });
    }
  }
  return results;
}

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

export async function GET() {
  try {
    const covers = scanImages(path.join(publicDir, "assets", "blog"), "/assets/blog")
      .filter((img) => !img.path.includes("/authors"));
    const authors = scanImages(path.join(publicDir, "assets", "blog", "authors"), "/assets/blog/authors");
    return NextResponse.json({ covers, authors });
  } catch {
    return NextResponse.json({ covers: [], authors: [] });
  }
}

function sanitizeFilename(name: string): string {
  return name
    .toLowerCase()
    .replace(/[^a-z0-9._-]/g, "_")
    .replace(/_{2,}/g, "_")
    .replace(/^_|_$/g, "");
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

    if (!["cover", "author"].includes(type)) {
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

    const targetDir = type === "author"
      ? path.join(publicDir, "assets", "blog", "authors")
      : path.join(publicDir, "assets", "blog");

    fs.mkdirSync(targetDir, { recursive: true });

    const filePath = path.join(targetDir, filename);
    const buffer = Buffer.from(await file.arrayBuffer());
    fs.writeFileSync(filePath, buffer);

    const publicPath = type === "author"
      ? `/assets/blog/authors/${filename}`
      : `/assets/blog/${filename}`;

    return NextResponse.json({ path: publicPath }, { status: 201 });
  } catch {
    return NextResponse.json(
      { error: "Beim Hochladen ist ein Fehler aufgetreten." },
      { status: 500 }
    );
  }
}
