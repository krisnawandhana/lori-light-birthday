# Design decisions

One line per major choice, per R-31 of `antislop.md`. Direction comes from
`Design.md`; this file records how it was applied and where it was filtered.

## Design Read

Reading this as: VTuber hub page for Lori Light, for stream viewers and the
karaoke community, in an underwater-fantasy visual language built on a music
motif, dial **ENERGY 3 / RHYTHM 3 / MOTION 2**.

- ENERGY 3 because a VTuber persona is a performance; a calm dial would
  contradict the product.
- RHYTHM 3 because `Design.md` section 16 asks the ocean to be the experience,
  which only happens if sections change like depth changes.
- MOTION 2 because the direction asks for drift, bubbles and parallax, but not
  pinned scroll choreography.

## Identity motif

One curve that reads as both a water surface and an audio waveform. Lori sings
underwater, so the same shape serves the wave divider between sections, the
navbar hover underline, and the bar form beside "Mermaid" and in the footer.
Repeating one specific gesture is what stops this design from being portable to
any other product.

## Choices

| Decision | Reason |
|---|---|
| Palette taken from the character art: deep blue water, lilac, seafoam + blush accent | `Design.md` 2 was written for "turquoise hair", but the supplied art has a lilac tail (about 45% of its pixels), green hair fading to pink, pearls, and pale-blue fins. Colours were sampled from the PNG and lifted until they read as text on the water. Three cores (deep blue ground, lilac, seafoam) plus one accent (blush), per R-29, all from `Design.md`'s own secondary and accent lists. |
| Water shifted from green-teal to deep blue | The lilac tail clashed with green water; blue keeps `Design.md`'s "deep ocean blue" and lets the art sit in it. Lightest point is now #1a3a63; every text colour is checked there: pearl 10.4:1, secondary 5.85:1, lilac 5.9:1, blush 5.8:1 (R-25). |
| Primary CTA in seafoam | Her hair is the most recognisable part of the art, and the one pill on the page carries it. Used nowhere else, so it still reads as "the thing to press" (R-11). |
| Blush marks live only | The pink of her hair tips replaces coral as the single warm accent, kept to the live state (core Part 3, one deliberate accent). |
| Bubbles carry a pearl sheen | The art wraps her tail in pearl strands; bubbles going white to pink to lilac tie the ambient water to her without adding a new decoration (R-07). |
| Dark only, no toggle | The character lives in the deep ocean; a light mode would contradict the premise. Shipping no toggle beats shipping a broken one (R-21, R-34). |
| Display face: Cormorant Garamond | High-contrast serif with long curved terminals, carrying the operatic register of a singer; its thin-to-thick stroke echoes the waveform motif. Not the default AI serif pick. |
| Body face: Outfit | Geometric sans whose round counters read as bubbles next to the serif, and which stays legible at small sizes on a dark ground. Chosen over Inter/Geist deliberately. |
| Vertical background gradient | Encodes depth, which is the page's organising idea: surface light at the top falling to abyss at the footer. A gradient with a job, not decoration (R-01). |
| Glass only on the navbar | The navbar floats over content, so blur solves a real legibility problem. Cards use flat translucency instead, keeping blur to one element (R-10), against `Design.md` which asked for glass everywhere. Owner approved this filter. |
| Pill reserved for the primary CTA | Radius variation carries hierarchy; one pill on the page means "this is the thing to press" (R-11). `Design.md` asked for all buttons pill; owner approved the filter. |
| Glow on two elements only | The disc of light behind the character and the primary CTA, plus hover/focus as a state. Not a permanent decoration on every card (R-13). Owner approved the filter. |
| No platform icons in "Find me" | A generic icon set would be exactly the library look R-04 warns about; the platform names are already unambiguous. |
| Section rhythm varies | Hero a stage with text placed around the art, About a narrow text column with a definition list, Content a darker full-bleed band, Schedule a plain list, Find me a centred two-column grid. Required by the RHYTHM 3 claim (R-05). |
| Bubbles are deterministic | A hash of the index, rounded to two decimals: random values differ across server and client and tear hydration; rounding also absorbs the `Math.sin` precision gap between Node and V8. |
| Footer year computed once | Reading the clock on both sides lets a visitor in a rolled-over timezone disagree with the server. The page is static, so this is the build year; a rebuild after New Year updates it. |
| Section labels in italic display serif | The small uppercase wide-tracked label was the template tell R-06 names. The italic Cormorant in lilac is the voice of "my ocean" in the hero, and `Design.md` 3 assigns section titles to the heading face. |
| Placeholders marked by brackets and italics, not fading | The water gradient is fixed, so any text can sit over its lightest point (#0a3a4d). Faded placeholders measured 3.9:1 and faded schedule rows 2.4:1 there, under AA (R-25). Secondary text at full strength is 6.3:1. |
| No pause control for ambient motion (owner's call) | The header once had a Pause motion button for the bubbles, caustics, floating art, and karaoke bars. The owner asked for it gone and for the motion to always play. Known trade-off: WCAG 2.2.2 asks for a way to stop motion that runs longer than five seconds, so the site no longer meets that criterion. The OS reduced-motion setting still stops all of it, parallax included, which covers visitors for whom motion is a real problem (2.3.3). Old saved "paused" choices are ignored. |
| Live dot does not pulse | Blush marks the live state and the words "Live now" carry it; an endless pulse added a loop with nothing more to say (R-19). |
| Character art framed 4:3, cropped to the figure | The supplied PNG is 1154x720 with empty margins either side; a 4:3 `object-cover` frame keeps the whole figure and jellyfish and drops only blank canvas, so she reads larger at the same size. |
| Art fades out at the bottom | The tail fin runs off the source canvas and left a hard horizontal cut; fading the bottom fifth into the water turns the crop into her rising out of the deep. |
| Mobile: half the bubbles | `Design.md` 14 asks for reduced decorative effects on mobile. |
| Mobile: content cards scroll sideways | `Design.md` 14. One snapping row that bleeds to the screen edge so the next card peeks in; from `sm` up it becomes the grid. |
| Footer platform row shows confirmed accounts only | `Design.md` 13 lists the platforms in the footer; while no URL is confirmed the row is absent, since "Find me" already shows the placeholders (R-24). |
| Glass only on the header bar | The mobile menu panel sits inside the header and shares its blur instead of adding a second glass layer (R-10). |
| The water darkens as you scroll | `Design.md` 16: the fixed gradient looked the same at every scroll position, so the page never felt like a descent. A darkening layer and thinning surface light now follow scroll progress, ending in near-abyss at the footer. It only darkens the ground under light text, so contrast can only rise (R-25). Bubbles stay above it as the last light. |
| Depth gauge on the right edge (xl and up) | `Design.md` 16 asks for the ocean to be part of the navigation. A sounding line with one stop per section, placed where that section really starts, and a bubble that sinks as you scroll. Every stop is a link; the current one is filled and carries `aria-current`. No metre figures, because there is no real depth to report (R-17). Hidden below xl, where there is no gutter for it. |
| A different entrance per section | MOTION 2 allows scroll reveals and RHYTHM 3 asks sections to differ, so each enters in a way tied to its content instead of one fade-up everywhere (R-19): About comes into focus as if through water, Content opens like a window, the week's days arrive in order, Find me rises like bubbles, and the wave dividers draw themselves. Runs once, never with JS off, reduced motion. |
| Birthday shown with a day count, in the visitor's own calendar | The page is prerendered and cannot know the visitor's date, so the count fills in after load. A fan celebrates on their own 28 November, so their local date decides "today", not a guessed home timezone. No year and no age, because none was given (R-17). |
| Birthday line in the hero on the day only | A permanent birthday banner would be stale 364 days a year; one line in Lori's voice appears on 28 November and is gone the next day. |
| No Twitch row | Twitch was not in the owner's list of accounts; a "Coming soon" row would promise an account nobody announced (R-38). |
| Discord takes the full last row in "Find me" | Five accounts in two columns left an empty cell; the odd one out spans the row, and Discord, the community, is the one that earns it. |
| Each account shows its handle | Fans search by handle on the platform itself; showing it lets them follow without leaving their app. |
| Empty video feed links to the YouTube channel | The feed fetch is not wired up yet, but the channel is real, so the empty state sends people there instead of ending in nothing (R-27). |
| Hero follows the owner's first design | The owner asked for a hero about who Lori is, and supplied their own first mockup: big art in the centre over a disc of light, the name huge and faint behind, a greeting and her catchphrase. Kept the composition and her words; kept this site's palette and type, since the mockup's white text on bright turquoise would not pass AA (R-25). |
| Her words replace written copy | "Halo, Everynyan" and "Let the light be your guide, Lo Lo Lori Light~" come from the owner's design. They replace "Welcome to my ocean" and a line the agent had written, which was never hers (R-38). The mockup's lorem ipsum became confirmed facts: species, what she is known for, live status. |
| h1 is her name | Screen readers and search get "Lori Light" as the page heading; the greeting sits above it as her voice. The giant outlined name is `aria-hidden` scenery and does not have to meet text contrast, because the readable name is right there. |
| Text placed in the art's open water, in its own coordinates | The art leaves two empty regions: top-left and bottom-right. From lg, the text is positioned in percentages of the art's 4:3 box and sized in container units, so it stays in those regions at every width instead of colliding with the tail or sleeve. Checked at 1024, 1280, 1440, 1920, and a short 1440x700. |
| Stage fits the first screen | The art box is sized from the viewport height so the whole stage, art and words, is one screen at every desktop size. Phones stack: art, name, catchphrase and actions, then what she does. |
| Backdrop name behind the art on phones | Stacked, the outlined name landed behind the h1 and the two names read as a smudge; on phones it sits behind the art instead. |
| Lori floats on two clocks | The owner asked for the art to look like it is floating. One 11s sway read as a loop; now a 7s bob and a 13s drift-and-tilt run on separate layers and only line up every 91s, so the path keeps changing. Travel is in percent of the art box (about 18px at desktop size), small enough that she stays clear of the text placed around her. The disc of light stays still, so there is something fixed for her to float against. Stops under reduced motion (WCAG 2.3.3). |
| Schedule is dated events, not a Mon-to-Sun week | Lori schedules streams as events (her debut and birthday run, a premiere, two follow-ups), and seven empty weekdays said nothing. Times and the channel were read off each YouTube page; titles are fetched from YouTube on every refresh (R-17). |
| Times in the visitor's timezone | YouTube shows each viewer their own time, and fans are spread across WIB, WITA, WIT and abroad. The prerendered HTML has no clock, so it shows UTC and says so; after load it switches to the visitor's zone. |
| "Started", never "Live now" | Whether a stream is actually live needs the YouTube API (Design.md 15). At the scheduled time the page says it has started and links to it; after six hours it reads "Aired". Blush marks "Started", the closest honest thing to live. |
| Hero shows what is on next | The hero's status line follows the schedule: the most recent stream to start, or else the next one with a countdown. It replaced a hand-set "Currently offline", which was a claim nobody could keep true. |
| The debut cover is the Content section's feature | "Hear me sing" now lands on a real song. One video gets the full width instead of a lone card in a three-column grid; it says when it premieres and, after that, that it has. The API feed replaces it once a key exists. |
| Videos entered by link; title and thumbnail come from YouTube | The owner pastes a link and a start time; the server reads the title from YouTube's public oEmbed endpoint and builds the thumbnail from the video id, so the page always matches what the video is called there and nobody retypes it. Refreshed at most hourly (ISR), so visitors never wait on YouTube. If YouTube cannot be reached, the row still links to the right video under a plain name; a link with no video id fails the build instead of shipping a dead row (R-24). |
| Start time stays hand-entered | YouTube only gives out a scheduled start, and real live status, through its Data API, which needs a key. Reading them off the watch page would work today and break silently on YouTube's next redesign, and automated scraping is against its terms. |
| Schedule rows carry the video thumbnail | Fans recognise a stream by the thumbnail they saw announced. It repeats the text link, so it is hidden from keyboard and screen readers rather than being a second stop for the same place. |
| Lore as chapters on a strand of pearls | `Design.md` 9 asks for chapters and for the lore to feel like discovering her world. Her story is a journey (Aquaria Beach, the Lorelei mix-up, the Java Sea, the Queen of the South), so the chapters hang on one thread of pearls, after the strands wound around her tail in the art, rather than on a generic timeline. Each chapter surfaces as it is reached. |
| Lore translated, original kept | The site is in English, so the owner's Indonesian is translated with nothing added; the chapter titles are only the place names from the story. The original sits under "Read the original, in Indonesian", marked `lang="id"` so screen readers switch voice. |
| Lore sits right after About | About gives the facts, Lore tells the story behind them. The About intro placeholder is gone, because her own words now live in Lore. |
| Powers as three ruled columns | Find me already uses the boxed grid; reusing it would make two sections look alike (R-05). |
| Home and Pet filled from the lore | "Aquaria Beach, now the Java Sea" and "Jefri the Jellyfish" both come from the owner's text. The jellyfish in the art is Jefri, and the hero's alt text now says so. |
| Admin panel at /admin, data in Supabase | The owner set up Supabase for managing the site. Schedule, featured videos, and merch PO live in tables the panel edits; the public page reads them with the publishable key and is rebuilt the moment an admin saves. If the database cannot be reached, the page falls back to the lists in `profile.ts` instead of rendering empty. |
| Admin means "on the admin list", not "signed in" | Public sign-up is on in this Supabase project, so anyone can create an account. Write access goes to accounts in `public.admins`, checked three times: the panel layout, every Server Action (they are public endpoints), and Row Level Security in the database. The proxy only refreshes the session and redirects; it is not the security check. |
| Times entered as date, time, and WIB/WITA/WIT | Lori announces times in Indonesian zones. The server converts with a fixed offset (Indonesia has no daylight saving), so the result never depends on the laptop the form was filled in on. |
| Merch orders go through one Google Form | Merch is pre-order only and every order goes through the same form, so the link is set once (`MERCH_ORDER_URL` in `profile.ts`) and each item needs only a name, price, description, image, and a Published tick. The stored link is the form's public address; the shared `/forms/d/<id>` link opens the editor first and only then redirects respondents. Taking payment on the site would need a payment provider plus Terms and Privacy pages. |
| Publishing a merch item needs an image | A draft can wait for its photo; a published item cannot show fans an empty card. |
| Favicon from the owner's logo, on a tile | The default Vercel triangle was still in every browser tab. The logo is a wordmark whose letters join, so cutting out one letter left slivers of its neighbours; the whole logo on a rounded tile in the site's water blue read better at 16 px than a crop of her face did, which shrank to a green blob. favicon.ico carries 16, 32, and 48 px; icon.png is 192 px rather than 512, so a browser that picks it does not download 200 KB for a tab icon. |
| Share card shows the logo, her line, and the art | Links to the site get shared on X and Discord. The card is the logo, "Let the light be your guide, Lo Lo Lori Light~" word for word, "Mermaid VTuber who sings", and the art in front of the disc of light, in the site's fonts and colours. No event names on it, so it does not go stale after tonight. A 112 KB JPEG. |
| Site description rewritten | The old description ended in "the occasional deep-sea ramble", a line the agent wrote, never Lori's. Share cards show it, so it now lists what the site actually has. |
| /merch names its share image again | Giving /merch its own share title replaced the layout's whole Open Graph object, and the image went with it; checked in the page head, then fixed by naming the image explicitly. |
| Header shows the logo, and it leads to the admin panel | The owner asked for the wordmark in place of the text, and for the logo to be the team's way into /admin. Because fans usually expect a logo to go home, its accessible name is "Lori Light, team login", the sign-in page has a plain "Back to the site" link, and the admin route is not prefetched in the background for every fan. The image's ~7% transparent margin is trimmed with a scale so the wordmark fills the header height. On the home page, the depth gauge's Surface stop is the way back to the top. |
| Opening screen with two ways in | The owner wanted music to start without hunting for a button. A click on an opening screen is what browsers need to allow sound, so the screen offers "Dive in with music" and "Dive in quietly": music is a choice, not the price of entry, for anyone checking the schedule at work or late at night. It is a welcome, not a loading screen; the page is static and already there behind it, so a fake loader would only hold back content that is ready. |
| The opening screen shows once, on the front door only | Once per browser session, so reloads and moving between pages never bring it back. Only on "/" with no #section: a shared link to /merch or /#schedule goes straight to what it points at. The decision runs in a head script before the first paint, so the page never flashes and then gets covered; without JavaScript it never shows. |
| The opening screen is a real dialog | Role dialog, named by "Halo, Everynyan"; the page behind is inert and cannot scroll; focus starts on the first choice; Escape means "quietly"; on the way out focus lands on the hero heading. Under reduced motion leaving is an instant cut. |
| The opening screen is the sea's surface | The owner asked for a different look; of four directions they picked "from the surface". Dusk sky above, the logo bobbing on the waterline with its lower edge under translucent water, the choices below in the sea. Diving in moves the whole scene up past the waterline and dissolves into the site's own water, so the visitor literally goes under to reach the hero. The horizon light behind the logo keeps her line "Let the light be your guide"; its reflection stops above the greeting so glint stripes never sit behind text. Bubbles are invisible at rest, so under reduced motion they simply never appear. |
| Background music only on request | Browsers block sound before a click, and audio that starts on its own talks over screen readers (WCAG 1.4.2). A Music button in the header starts it; until then not a byte of the file is downloaded. It loops, fades in and out instead of jumping, and sits at a low volume, because it is atmosphere. |
| One music player for the whole tab | The player lives outside React, and the links between the home page and /merch navigate client-side, so the song carries on across pages instead of cutting out at every click. |
| Music button shows the sound bars | Off, a note; playing, four bars from Lori's motif, moving. The bars follow the motion pause like every animation; the music itself does not, because they are separate choices. |
| Motion and music buttons name the action | "Pause motion" / "Play motion", "Play music" / "Pause music", each containing the word shown on screen (WCAG 2.5.3). The motion button also carried aria-pressed, which made it announce "Play motion, pressed"; that was removed. |
| Hero parallax in three speeds | The backdrop name lags most, the disc of light less, and Lori rises a touch faster than the page, so the stage reads as depth when scrolled. She moves up, away from the words placed around her, never into them. Driven by one CSS variable, not React state; holds still under reduced motion. |
| Merch on its own page, /merch | The owner asked for a separate page so the catalogue can grow without stretching the home page. It is pre-order only: the page is the catalogue and the one pill on it (R-11) opens the order form. |
| Merch sorts in the browser | Newest, price both ways, and name. The list is small, so sorting client-side is instant and the page stays static, rebuilt whenever an admin saves. A native select keeps it keyboard and screen-reader friendly, and a polite live region announces the new order, since a reshuffled grid is otherwise silent. Price ties fall back to the name so the order never jumps. |
| Merch link only while something is published | The nav offers Merch only when at least one item is published (R-24): no link to an empty shop. If someone opens /merch anyway, it says plainly that nothing is open for pre-order. |
| Section links work from every page | On the home page they are plain anchors; elsewhere they point back to "/#about" and so on, so nothing lands on an anchor that does not exist on the current page. |
| Footer shared by both pages | One component, so the confirmed socials and the year stay the same everywhere. |
| Admin lists first, "add" behind a button | The team mostly checks and edits what is there, so each tab opens on its list; the add form waits behind one button (open by default only when the list is empty). Opening moves focus into the form and closing returns it. |
| Edit and Delete on one line, editor underneath | Each row keeps its summary left and its two actions right; the editor opens full width below. A list of twenty stays scannable instead of every row carrying a stack of buttons. |
| Admin forms only reset after a successful save | React resets a form after every action, failed or not, which wiped what the admin typed and the photo they had picked. The forms now submit without that reset and clear themselves only once an add has gone through. |
| Merch photo previews before upload | The admin sees the photo that will be saved, square-cropped as it will show, before anything is uploaded. |
| Relative times in the schedule list | "in 6 hours", "tomorrow", "Started", "Aired" next to each stream, so how soon something is reads at a glance. |
| Deleting takes two clicks | The first arms the button, the second deletes, "Keep it" backs out. No browser dialog; one stray click cannot remove a stream or a product. |
| Admin errors in blush | Blush is the site's one warm colour, kept for "live" on the public page. In the panel, where nothing is live, it marks what needs attention; every error is also written out in words. |
| No feed preview switcher | It existed so the owner could check each feed state by hand while there was no real content; now the featured cover fills the section, so it was removed. The loading, empty, and error states remain in code for when the YouTube feed is connected (R-27). |

## Placeholders (R-23, R-38)

Confirmed by the owner: name, nicknames, species, birthday (28 November, no
year), height, languages, likes, dislikes, her senpai, the character art, and
five accounts (YouTube, Instagram, TikTok, X, Discord). Profile values were
given in Indonesian and are translated for the English page. Still `null` in
`app/lib/profile.ts`, shown as a visible placeholder: intro, home, the stream
schedule, and live status.
No statistics, testimonials, or subscriber counts appear anywhere, because none
are real yet.

Social links are not anchors while their URL is null, so nothing is a link to
nowhere (R-24, R-26).

The senpai handles are shown as text, not links: no platform was named, and a
guessed profile URL could point at a stranger.

## Not built yet

Community and the per-platform pages from `structure.md` are absent from both
the page and the navbar, rather than present as dead links.

The share card (Open Graph image) waits for the site's real domain: Next needs
it as `metadataBase` to write an absolute image URL, and a guessed domain would
put a broken image on every shared link.
