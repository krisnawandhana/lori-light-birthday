import type { Metadata } from "next";
import Nav from "../components/Nav";
import Ocean from "../components/Ocean";
import Footer from "../components/Footer";
import MerchCatalog from "../components/MerchCatalog";
import { loadPublishedMerch } from "../lib/merch";
import { MERCH_ORDER_URL, PROFILE } from "../lib/profile";

const TITLE = `Merch · ${PROFILE.name}`;
const DESCRIPTION = "Pre-order Lori Light merch. Browse the items, then order through the pre-order form.";

/*
  Shared links to /merch say what they are. Setting openGraph here replaces
  the layout's whole object, image included, so the site's card image
  (app/opengraph-image.jpg) is named again explicitly.
*/
const CARD = {
  url: "/opengraph-image.jpg",
  width: 1200,
  height: 630,
  alt: "Lori Light's logo beside her character art, a mermaid floating in front of a disc of light under the water.",
};

export const metadata: Metadata = {
  title: TITLE,
  description: DESCRIPTION,
  openGraph: { type: "website", siteName: PROFILE.name, title: TITLE, description: DESCRIPTION, images: [CARD] },
  twitter: { card: "summary_large_image", title: TITLE, description: DESCRIPTION, images: [CARD] },
};

/*
  /merch: its own page, as the owner asked, so the catalogue can grow without
  stretching the home page. Pre-order only: the page is the catalogue and
  every order goes through one Google Form, so the one pill on this page
  (R-11) is that form.
*/
export default async function MerchPage() {
  const items = await loadPublishedMerch();

  return (
    <>
      <Ocean />
      <Nav merch={(items?.length ?? 0) > 0} />

      <main id="main" className="relative z-10 flex-1">
        <section className="mx-auto max-w-6xl px-5 pb-24 pt-32 sm:px-8 sm:pt-40">
          <div className="flex flex-wrap items-end justify-between gap-8">
            <div className="max-w-xl">
              <p className="mb-2 font-display text-xl italic text-lilac">Merch</p>
              <h1 className="font-display text-5xl font-light leading-[1.02] text-pearl sm:text-6xl">
                Pre-order merch
              </h1>
              <p className="mt-5 text-base leading-relaxed text-text-secondary">
                Pre-order only. Look through the items here, then place your order in the form. Payment and
                shipping details are handled there.
              </p>
            </div>
            <a
              href={MERCH_ORDER_URL}
              target="_blank"
              rel="noreferrer"
              className="inline-flex min-h-12 items-center justify-center rounded-pill bg-seafoam px-7 text-sm font-medium text-abyss-deep shadow-[0_0_26px_-6px_rgba(211,235,162,0.7)] transition-[box-shadow,background-color] hover:shadow-[0_0_34px_-4px_rgba(211,235,162,0.95)] active:bg-pearl"
            >
              Pre-order now
              <span className="sr-only"> (Google Form, opens in a new tab)</span>
            </a>
          </div>

          <MerchCatalog items={items} orderUrl={MERCH_ORDER_URL} />
        </section>
      </main>

      <Footer />
    </>
  );
}
