import { NextResponse } from "next/server";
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
