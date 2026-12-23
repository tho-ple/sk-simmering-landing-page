import { Metadata } from "next";
import { notFound } from "next/navigation";
import { GALLERY_ENABLED } from "@/lib/features";
import Container from "@/app/_components/container";
import Header from "@/app/_components/header";
import { GalleryGrid } from "@/app/_components/gallery-grid";
import { getAllGalleryImages } from "@/lib/api";

export const metadata: Metadata = {
  title: "Galerie | 1. Simmeringer Schachklub",
};

export default async function GalleryPage() {
  if (!GALLERY_ENABLED) notFound();

  const images = await getAllGalleryImages();

  return (
    <main>
      <Container>
        <Header />
        <section className="mb-32">
          <h1 className="mb-8 font-serif text-[clamp(38px,4.4vw,60px)] font-bold leading-none">
            Galerie
          </h1>
          {images.length === 0 ? (
            <p className="text-muted">
              Noch keine Bilder vorhanden.
            </p>
          ) : (
            <GalleryGrid images={images} />
          )}
        </section>
      </Container>
    </main>
  );
}
