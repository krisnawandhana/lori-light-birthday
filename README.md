# Lori Light

Single-page fan site for Lori Light, a mermaid VTuber who sings. Next.js (App Router), React 19, Tailwind CSS v4, built with Bun.

## Run it

```bash
bun install
bun dev        # http://localhost:3000
bun run build  # production build
bun run lint
```

## Filling in real content

Everything Lori has not confirmed yet lives in [`app/lib/profile.ts`](app/lib/profile.ts) as `null`, and the page shows it as a visible placeholder such as `[Not set]` or "Coming soon". Replace a `null` with the real value and the page picks it up with no layout change:

- `PROFILE`: everything is filled in except `intro`, which is optional now that the lore tells her story; `birthday` is `{ month, day }`
- `LORE`: the chapters, the powers, and the original Indonesian text shown under "Read the original"
- `EVENTS`: scheduled streams and premieres. Paste the YouTube link (any form, `?si=` and all), set `kind` to `"Live"` or `"Premiere"`, and `startsAt` to the scheduled start in UTC. Title and thumbnail are fetched from YouTube; the hero, the schedule, and their countdowns all read from this list
- `FEATURED`: the video shown in the Content section until the YouTube feed is wired up, entered the same way (link, plus `premieresAt` if it has not aired)

Titles are read from YouTube when the site builds and refreshed at most once an hour after that ([`app/lib/youtube.ts`](app/lib/youtube.ts)). A link that has no video id in it stops the build with a message naming the link.
- `SOCIALS`: the five confirmed accounts. A new entry with `url: null` shows as "Coming soon" until it has a link
- `MERCH_ORDER_URL`: the one Google Form every merch pre-order goes through
- `VIDEO_SOURCE`: the YouTube channel for the video feed (the channel id is already in `YOUTUBE_CHANNEL_ID`) (the fetch itself is still a `TODO` in [`app/components/VideoFeed.tsx`](app/components/VideoFeed.tsx))

The hero art is [`public/homepage/lori_logo.png`](public/homepage/lori_logo.png). Its crop is tuned to that file in [`app/components/CharacterArt.tsx`](app/components/CharacterArt.tsx); a replacement with a different layout needs the `object-position` there checked again.

The profile shows how many days until Lori's birthday, counted in the visitor's own date, and on 28 November the hero adds one line saying so.

## Development notes

- Ambient motion (bubbles, light, sound bars) always plays; there is no pause button. With the OS "reduce motion" setting on, all of it is off.
- Opening screen: the home page greets first-time visitors at the sea's surface (logo on the waterline) with "Dive in with music" / "Dive in quietly" ([`app/components/OpeningGate.tsx`](app/components/OpeningGate.tsx)). It shows once per browser session and only on `/` without a `#section`. To see it again while testing, open a new tab or clear `lori-entered` from session storage.
- Background music: [`public/bgm/`](public/bgm/), wired up in [`app/lib/music.ts`](app/lib/music.ts). It only plays after a visitor presses Music in the header. To swap the track, change `MUSIC.src` and `MUSIC.title` there.
- Sections list: [`app/lib/sections.ts`](app/lib/sections.ts) feeds both the header links and the depth gauge on the right edge. Add a section there and give it a matching `id` on the page.

## Admin panel

`/admin` is where Lori's team edits the schedule, the featured videos, and merch pre-orders. Data lives in Supabase.

1. **Environment.** In `.env` (or `.env.local`), and in your host's environment settings:
   ```bash
   NEXT_PUBLIC_SUPABASE_URL=...
   NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY=...
   ```
   The secret key is not needed by the site. Never give it a `NEXT_PUBLIC_` name.
   Not hosting on Vercel? Also set `NEXT_PUBLIC_SITE_URL=https://your-domain` so share cards point at your domain. On Vercel, Next finds the production domain on its own.
2. **Database.** Run [`supabase/migrations/20261130000000_admin_cms.sql`](supabase/migrations/20261130000000_admin_cms.sql) once in Supabase > SQL Editor. It creates the tables, the `merch` image bucket, the access rules, and copies in the current schedule.
3. **First admin.** Supabase > Authentication > Users > Add user (tick "Auto Confirm User"), then run the `insert into public.admins ...` line at the bottom of the migration with that email.
4. **Close sign-up.** Supabase > Authentication > Sign In / Providers: turn off "Allow new users to sign up". Admins are added by hand, and nobody else needs an account.

Until step 2 is done the public site keeps showing the lists in `app/lib/profile.ts`.

Published merch appears on [`/merch`](app/merch/page.tsx), and the site nav gains a Merch link as soon as one item is published.

