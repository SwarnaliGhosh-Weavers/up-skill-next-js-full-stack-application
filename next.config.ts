import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  images: {
    // images.domains is deprecated in v16 — use remotePatterns instead
    remotePatterns: [
      {
        protocol: "https",
        hostname: "**", // allow any https image URL (tighten this in production)
      },
    ],
  },
};

export default nextConfig;
