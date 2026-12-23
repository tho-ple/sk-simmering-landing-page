import type { NextConfig } from "next";
import { GALLERY_ENABLED } from "./src/lib/features";

const buckets = ["blog-covers", "blog-authors", ...(GALLERY_ENABLED ? ["gallery"] : [])];

const nextConfig: NextConfig = {
  images: {
    remotePatterns: buckets.map((bucket) => ({
      protocol: "https" as const,
      hostname: "vocrdlcdywulyshwwwfh.supabase.co",
      pathname: `/storage/v1/object/public/${bucket}/**`,
    })),
  },
};

export default nextConfig;
