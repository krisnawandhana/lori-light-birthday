import Image from "next/image";
import loriArt from "@/public/homepage/lori_logo.png";

/*
  The owner's character art, drawn as layers that fill a 4:3 parent. The
  parent sets the size; the hero places its text inside the same box, so the
  layout here and the text positions there share one coordinate space.

  The PNG is 1154x720 with the figure inside x 97-999, y 35-719. A 4:3 frame
  with object-cover keeps the whole figure and drops only empty canvas; 35% is
  where that 960px-wide window centres on her. In frame percentages: the
  jellyfish sits at x 42-56% / y 13-31%, the tail from x 23%, the fin across
  the bottom fifth, the right sleeve at x 81-97% / y 52-77%. Top-left and
  bottom-right are open water, which is where the hero puts its words.
*/
export default function CharacterArt() {
  return (
    <>
      {/*
        The light behind her, from the owner's first design: a disc centred on
        her chest, pale blue at the top falling to lilac. "Let the light be
        your guide" is her line, and this is that light. It is one of the two
        glowing elements on the page (R-13), and it does not float, so there
        is something fixed for her to drift against.
      */}
      <div
        aria-hidden="true"
        className="absolute left-[62%] top-[46%] aspect-square w-1/2 -translate-x-1/2 -translate-y-1/2 rounded-full will-change-transform"
        style={{
          background:
            "linear-gradient(180deg, rgba(191,226,244,0.74) 0%, rgba(160,178,238,0.5) 55%, rgba(201,174,240,0.18) 100%)",
          boxShadow: "0 0 90px 10px rgba(191,226,244,0.16)",
          /* Parallax: the light sits deeper than she does, so it lags behind on scroll (HeroParallax). */
          transform: "translate3d(0, calc(var(--hero-shift, 0) * 0.18px), 0)",
        }}
      />

      {/*
        Parallax wrapper. She rises a touch faster than the page as it
        scrolls, as if swimming up toward the visitor. Upward only, so she
        moves away from the words placed around her rather than into them.
        Its own layer, because the float animation below owns `transform`.
      */}
      <div
        className="absolute inset-0 will-change-transform"
        style={{
          transform: "translate3d(0, calc(var(--hero-shift, 0) * -0.08px), 0)",
        }}
      >
        {/* Floating: bob on the outer layer, drift and tilt on the inner (see globals.css). */}
        <div className="absolute inset-0 animate-[float-bob_7s_ease-in-out_infinite] will-change-transform">
          <div className="absolute inset-0 origin-[62%_46%] animate-[float-drift_13s_ease-in-out_infinite] will-change-transform">
            <Image
              src={loriArt}
              alt="Lori Light, a mermaid with long green hair fading to pink, a lilac pearl-wrapped tail, and her jellyfish Jefri beside her, holding up a pearl."
              /* Above the fold on every breakpoint, and the largest image on the page. */
              loading="eager"
              fetchPriority="high"
              sizes="(min-width: 1024px) 66rem, 100vw"
              /*
                The tail fin runs off the bottom of the source canvas, which drew a
                hard horizontal cut. The bottom fifth fades into the water instead,
                so she reads as rising out of the deep rather than cropped.
              */
              className="h-full w-full object-cover object-[35%_50%] [mask-image:linear-gradient(to_bottom,black_78%,transparent)]"
            />
          </div>
        </div>
      </div>
    </>
  );
}
