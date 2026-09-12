import Container from "@/app/_components/container";
import { Intro } from "@/app/_components/intro";
import { Vereinsabend } from "@/app/_components/vereinsabend";
import { Kontakt } from "@/app/_components/contact";
import { MoreStories } from "@/app/_components/more-stories";
import { GalleryCarousel } from "@/app/_components/gallery-carousel";
import { getRecentPosts, getCarouselGalleryImages, getClubSettings } from "@/lib/api";

export default async function Index() {
  const [recentPosts, carouselImages, clubSettings] = await Promise.all([
    getRecentPosts(),
    getCarouselGalleryImages(5),
    getClubSettings(),
  ]);

  const showGalerie = carouselImages.length > 0;
  const showAnkündigungen = recentPosts.length > 0;

  return (
    <main>
      <Container>
        <Intro/>
        <div className="flex flex-col items-center space-y-16 py-16">
          <div id="vereinsabend" className="w-full">
            <Vereinsabend
              location={clubSettings.vereinsabend_ort}
              day={clubSettings.vereinsabend_tag}
            />
          </div>
          <div id="kontakt" className="w-full">
            <Kontakt
              name={clubSettings.kontakt_name}
              email={clubSettings.kontakt_email}
              mobil={clubSettings.kontakt_mobil}
            />
          </div>
          {showGalerie && (
            <section id="galerie" className="w-full max-w-4xl">
              <h2 className="mb-6 text-3xl font-bold tracking-tight">
                Galerie
              </h2>
              <GalleryCarousel images={carouselImages} />
            </section>
          )}
        </div>
        {showAnkündigungen && (
          <div id="ankündigungen">
            <MoreStories posts={recentPosts} />
          </div>
        )}
      </Container>
    </main>
  );
}
