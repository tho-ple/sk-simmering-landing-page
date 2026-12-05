import { Metadata } from "next";
import Link from "next/link";
import Container from "@/app/_components/container";
import Header from "@/app/_components/header";
import { getAllPosts } from "@/lib/api";
import { formatLong } from "@/lib/dates";

export const metadata: Metadata = {
  title: "Neuigkeiten | 1. Simmeringer Schachklub",
};

export default async function PostsPage() {
  const posts = await getAllPosts();
  return (
    <main>
      <Container>
        <Header />
        <h1 className="font-serif font-bold text-[clamp(38px,4.4vw,60px)] leading-none border-b-[3px] border-double border-ink pb-3.5 mb-6">
          Neuigkeiten
        </h1>
        <ul className="mb-32 max-w-3xl">
          {posts.map((p) => (
            <li key={p.slug} className="py-5 border-b border-line">
              <p className="label">{formatLong(p.date.slice(0, 10))}</p>
              <Link href={`/posts/${p.slug}`} className="font-serif text-[26px] font-bold leading-tight text-ink hover:text-rust">
                {p.title}
              </Link>
            </li>
          ))}
        </ul>
      </Container>
    </main>
  );
}
