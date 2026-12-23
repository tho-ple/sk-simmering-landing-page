import { MetadataRoute } from "next";
import { GALLERY_ENABLED } from "@/lib/features";

export default function sitemap(): MetadataRoute.Sitemap {
  const baseUrl = "https://schachklub-simmering.vercel.app";

  return [
    { url: `${baseUrl}/`, lastModified: new Date().toISOString() },
    ...(GALLERY_ENABLED ? [{ url: `${baseUrl}/gallery`, lastModified: new Date().toISOString() }] : []),
  ];
}
