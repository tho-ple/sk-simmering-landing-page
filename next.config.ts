import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  images: {
    remotePatterns: [
      {
        protocol: "https",
        hostname: "vocrdlcdywulyshwwwfh.supabase.co",
      },
    ],
  },
};

export default nextConfig;
