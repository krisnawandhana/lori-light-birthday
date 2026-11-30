import type { NextConfig } from "next";

/* Merch images live in the project's public Supabase Storage bucket. */
const supabaseHost = process.env.NEXT_PUBLIC_SUPABASE_URL
  ? new URL(process.env.NEXT_PUBLIC_SUPABASE_URL).hostname
  : null;

const nextConfig: NextConfig = {
  /*
    Dev server only. Next blocks its dev assets for any host but localhost, so
    opening `bun dev` through the "Network" address (to test on a phone) left
    pages without JavaScript: nothing hydrated, and buttons like "Add a stream"
    did nothing. This allows home-network addresses; production is unaffected.
  */
  allowedDevOrigins: ["192.168.*.*"],
  images: {
    remotePatterns: [
      /* YouTube serves video thumbnails from here; the feed renders them via next/image. */
      { protocol: "https", hostname: "i.ytimg.com", pathname: "/vi/**" },
      ...(supabaseHost
        ? [{ protocol: "https" as const, hostname: supabaseHost, pathname: "/storage/v1/object/public/merch/**" }]
        : []),
    ],
  },
  experimental: {
    serverActions: {
      /* Merch images are capped at 5 MB; the rest is room for the form fields and multipart overhead. */
      bodySizeLimit: "6mb",
    },
  },
};

export default nextConfig;
