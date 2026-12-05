import Link from "next/link";
import type { Post } from "@/interfaces/post";
import { formatLong } from "@/lib/dates";

/** The post's first paragraph (skipping headings and lists) as plain text, capped at ~200 characters. */
function excerpt(markdown: string, max = 200): string {
  const lead =
    markdown
      .split(/\n\s*\n/)
      .map((b) => b.trim())
      .find((b) => b && !/^(#|[-*+] |\d+\. |!\[|>)/.test(b)) ?? markdown;
  const text = lead
    .replace(/!\[[^\]]*\]\([^)]*\)/g, "") // images
    .replace(/\[([^\]]*)\]\([^)]*\)/g, "$1") // links
    .replace(/<[^>]+>/g, "")
    .replace(/[#>*_`~|-]+/g, " ")
    .replace(/\s+/g, " ")
    .trim();
  if (text.length <= max) return text;
  return text.slice(0, text.lastIndexOf(" ", max)) + " …";
}

export function Neuigkeiten({ posts }: { posts: Post[] }) {
  if (posts.length === 0) return null;
  const [lead, ...rest] = posts;

  return (
    <section id="neuigkeiten" className="max-w-[1240px] mx-auto px-5 md:px-7 pt-20 pb-16">
      <div className="flex flex-wrap items-baseline justify-between gap-3 border-b-[3px] border-double border-ink pb-3.5 mb-9">
        <div className="flex items-baseline gap-4 flex-wrap">
          <h2 className="font-serif font-bold text-[clamp(38px,4.4vw,60px)] leading-none">Neuigkeiten</h2>
          <span className="move">2… Sf6</span>
        </div>
        <Link href="/posts" className="font-semibold min-h-[44px] inline-flex items-center text-navy hover:text-rust">
          Alle Beiträge
        </Link>
      </div>

      <div className="grid gap-x-12 gap-y-12 grid-cols-1 lg:grid-cols-2">
        <PostTeaser post={lead} large />
        {rest.map((p) => (
          <div key={p.slug} className="relative lg:before:content-[''] lg:before:absolute lg:before:-left-6 lg:before:inset-y-0 lg:before:border-l lg:before:border-ink">
            <PostTeaser post={p} />
          </div>
        ))}
      </div>
    </section>
  );
}

function PostTeaser({ post, large = false }: { post: Post; large?: boolean }) {
  return (
    <article className="flex flex-col gap-3.5">
      <p className="label">
        {formatLong(post.date.slice(0, 10))}
        {post.author.name && ` · ${post.author.name}`}
      </p>
      <h3 className={`font-serif font-bold ${large ? "text-[clamp(30px,3.2vw,44px)] leading-[1.05]" : "opsz-sm text-[28px] leading-[1.1]"}`}>
        <Link href={`/posts/${post.slug}`} className="text-ink hover:text-rust">
          {post.title}
        </Link>
      </h3>
      <p className="text-[#3b352e] max-w-[560px]">{excerpt(post.content)}</p>
      <Link href={`/posts/${post.slug}`} className="font-semibold min-h-[44px] inline-flex items-center text-navy hover:text-rust">
        Weiterlesen
      </Link>
    </article>
  );
}
