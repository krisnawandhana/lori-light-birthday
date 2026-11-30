import type { Metadata, Viewport } from "next";
import { Cormorant_Garamond, Outfit } from "next/font/google";
import { RESTORE_MOTION_SCRIPT } from "./lib/motion";
import "./globals.css";

/*
  Display: Cormorant Garamond. High-contrast old-style serif with long, curved
  terminals. Chosen because Lori is a singer first, and this face carries the
  operatic register Design.md asks for ("elegant fantasy") without tipping into
  the calligraphic fantasy cliche. Its thin-to-thick stroke echoes the waveform
  motif (R-06).

  Body: Outfit. Geometric sans with rounded, wide counters that stay legible at
  small sizes on a dark ground, and its roundness reads as bubbles beside the
  serif rather than fighting it. Not Inter or Geist, which would have been the
  default pick.
*/
const display = Cormorant_Garamond({
  variable: "--font-display",
  subsets: ["latin"],
  weight: ["300", "400", "600"],
  style: ["normal", "italic"],
});

const body = Outfit({
  variable: "--font-body",
  subsets: ["latin"],
  weight: ["300", "400", "500"],
});

const DESCRIPTION =
  "Lori Light, a mermaid VTuber who sings. Stream schedule, covers, lore, and merch pre-orders.";

/*
  Share cards. The image itself is app/opengraph-image.jpg (and the same file
  as twitter-image.jpg); Next adds the tags. Social sites need it at an
  absolute URL: on Vercel, Next works that out from the production domain on
  its own; anywhere else, set NEXT_PUBLIC_SITE_URL to the site's address, or
  the cards point at localhost and show no image.
*/
export const metadata: Metadata = {
  metadataBase: process.env.NEXT_PUBLIC_SITE_URL ? new URL(process.env.NEXT_PUBLIC_SITE_URL) : undefined,
  title: "Lori Light",
  description: DESCRIPTION,
  openGraph: {
    type: "website",
    siteName: "Lori Light",
    title: "Lori Light",
    description: DESCRIPTION,
  },
  /* The large card on X, so the art shows at full width instead of as a thumbnail. */
  twitter: {
    card: "summary_large_image",
    title: "Lori Light",
    description: DESCRIPTION,
  },
};

/* The top of the water gradient, so the mobile browser chrome continues the surface. */
export const viewport: Viewport = {
  themeColor: "#1a3a63",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    /*
      suppressHydrationWarning: the inline script below may set data-motion on
      <html> before React hydrates, which is intended.
    */
    <html
      lang="en"
      suppressHydrationWarning
      className={`${display.variable} ${body.variable} h-full antialiased`}
    >
      <head>
        <script dangerouslySetInnerHTML={{ __html: RESTORE_MOTION_SCRIPT }} />
      </head>
      <body className="min-h-full flex flex-col">
        <a
          href="#main"
          className="sr-only focus:not-sr-only focus:fixed focus:top-4 focus:left-4 focus:z-[100] focus:rounded-md focus:bg-lilac focus:px-4 focus:py-2 focus:font-medium focus:text-abyss-deep"
        >
          Skip to content
        </a>
        {children}
      </body>
    </html>
  );
}
