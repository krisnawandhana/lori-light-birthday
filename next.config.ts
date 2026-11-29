import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  images: {
    /* YouTube serves video thumbnails from here; the feed renders them via next/image. */
    remotePatterns: [
      { protocol: "https", hostname: "i.ytimg.com", pathname: "/vi/**" },
    ],
  },
};

export default nextConfig;
