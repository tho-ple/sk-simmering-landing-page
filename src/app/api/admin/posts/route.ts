import { NextRequest, NextResponse } from "next/server";
import { createServerClient } from "@supabase/ssr";
import fs from "fs";
import path from "path";
import matter from "gray-matter";

const postsDirectory = path.join(process.cwd(), "_posts");

interface PostMeta {
  slug: string;
  title: string;
  date: string;
  author?: { name: string };
}

function getAllPosts(): PostMeta[] {
  const slugs = fs.readdirSync(postsDirectory);
  return slugs
    .filter((s) => s.endsWith(".md"))
    .map((slug) => {
      const realSlug = slug.replace(/\.md$/, "");
      const fileContents = fs.readFileSync(
        path.join(postsDirectory, slug),
        "utf8"
      );
      const { data } = matter(fileContents);
      return {
        slug: realSlug,
        title: data.title ?? "",
        date: data.date ?? "",
        author: data.author,
      };
    })
    .sort((a, b) => (a.date > b.date ? -1 : 1));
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
  const {
    data: { user },
  } = await supabase.auth.getUser();
  return { user, res };
}

export async function GET() {
  try {
    const posts = getAllPosts();
    return NextResponse.json(posts);
  } catch {
    return NextResponse.json(
      { error: "Failed to load posts" },
      { status: 500 }
    );
  }
}

export async function DELETE(request: NextRequest) {
  const { user } = await getUser(request);
  if (!user) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const { searchParams } = new URL(request.url);
  const slug = searchParams.get("slug");

  if (!slug) {
    return NextResponse.json({ error: "Slug ist erforderlich." }, { status: 400 });
  }

  const filePath = path.join(postsDirectory, `${slug}.md`);

  if (!fs.existsSync(filePath)) {
    return NextResponse.json({ error: "Beitrag nicht gefunden." }, { status: 404 });
  }

  fs.unlinkSync(filePath);
  return NextResponse.json({ ok: true });
}

export async function POST(request: NextRequest) {
  const { user } = await getUser(request);
  if (!user) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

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
    const dateStr = now.toISOString();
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

    const frontmatter = {
      title,
      coverImage: coverImage || "",
      date: dateStr,
      author: {
        name: authorName || user.email || "Admin",
        picture: authorPicture || "",
      },
      ogImage: {
        url: coverImage || "",
      },
    };

    const fileContent = `---\n${matter.stringify("", frontmatter).replace(/^---\n/, "").replace(/\n---$/, "")}---\n\n${content}\n`;
    const filePath = path.join(postsDirectory, `${slug}.md`);

    fs.writeFileSync(filePath, fileContent, "utf8");

    return NextResponse.json({ slug }, { status: 201 });
  } catch {
    return NextResponse.json(
      { error: "Beim Erstellen des Beitrags ist ein Fehler aufgetreten." },
      { status: 500 }
    );
  }
}
