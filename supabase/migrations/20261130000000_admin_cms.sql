-- Admin CMS for the Lori Light site: schedule, featured videos, merch PO.
--
-- Run once in Supabase: Dashboard > SQL Editor > New query > paste > Run.
-- Safe to re-run: every object is created only if missing.
--
-- Access model
--   * Anyone (the public site, using the publishable key) can READ events,
--     featured videos, and PUBLISHED merch.
--   * Only accounts listed in public.admins can WRITE. Being signed in is not
--     enough: public sign-up is on in this project, so any stranger could
--     create an account.

-- ---------------------------------------------------------------- admins --

create table if not exists public.admins (
  user_id    uuid primary key references auth.users (id) on delete cascade,
  created_at timestamptz not null default now()
);

alter table public.admins enable row level security;

drop policy if exists "admins see their own row" on public.admins;
create policy "admins see their own row" on public.admins
  for select to authenticated
  using (user_id = (select auth.uid()));

-- security definer so policies can ask "is the caller an admin?" without
-- needing read access to the whole admins table.
create or replace function public.is_admin()
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  select exists (select 1 from public.admins where user_id = (select auth.uid()));
$$;

revoke all on function public.is_admin() from public;
grant execute on function public.is_admin() to anon, authenticated;

-- Keeps updated_at honest on every edit.
create or replace function public.touch_updated_at()
returns trigger
language plpgsql
set search_path = ''
as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

-- ---------------------------------------------------------------- events --
-- One row per scheduled stream or premiere. Title and thumbnail are read from
-- YouTube by the site, so only the video id, kind, and start time live here.

create table if not exists public.events (
  id         uuid primary key default gen_random_uuid(),
  video_id   text not null check (video_id ~ '^[A-Za-z0-9_-]{11}$'),
  kind       text not null check (kind in ('Live', 'Premiere')),
  starts_at  timestamptz not null,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists events_starts_at_idx on public.events (starts_at);

drop trigger if exists events_touch on public.events;
create trigger events_touch before update on public.events
  for each row execute function public.touch_updated_at();

alter table public.events enable row level security;

drop policy if exists "anyone reads events" on public.events;
create policy "anyone reads events" on public.events
  for select to anon, authenticated using (true);

drop policy if exists "admins write events" on public.events;
create policy "admins write events" on public.events
  for all to authenticated
  using ((select public.is_admin())) with check ((select public.is_admin()));

-- ------------------------------------------------------- featured_videos --
-- Shown in the Content section until the YouTube feed is connected.

create table if not exists public.featured_videos (
  id           uuid primary key default gen_random_uuid(),
  video_id     text not null check (video_id ~ '^[A-Za-z0-9_-]{11}$'),
  premieres_at timestamptz,
  sort_order   integer not null default 0,
  created_at   timestamptz not null default now(),
  updated_at   timestamptz not null default now()
);

drop trigger if exists featured_touch on public.featured_videos;
create trigger featured_touch before update on public.featured_videos
  for each row execute function public.touch_updated_at();

alter table public.featured_videos enable row level security;

drop policy if exists "anyone reads featured" on public.featured_videos;
create policy "anyone reads featured" on public.featured_videos
  for select to anon, authenticated using (true);

drop policy if exists "admins write featured" on public.featured_videos;
create policy "admins write featured" on public.featured_videos
  for all to authenticated
  using ((select public.is_admin())) with check ((select public.is_admin()));

-- ----------------------------------------------------------------- merch --
-- Pre-order items. Ordering happens on an external link (form, marketplace);
-- the site only shows the catalogue. Price is whole rupiah.

create table if not exists public.merch (
  id            uuid primary key default gen_random_uuid(),
  name          text not null check (char_length(name) between 1 and 120),
  description   text check (char_length(description) <= 2000),
  price         integer not null check (price >= 0),
  image_path    text,
  order_url     text check (order_url is null or order_url ~ '^https://'),
  po_opens_at   timestamptz,
  po_closes_at  timestamptz,
  published     boolean not null default false,
  sort_order    integer not null default 0,
  created_at    timestamptz not null default now(),
  updated_at    timestamptz not null default now(),
  check (po_opens_at is null or po_closes_at is null or po_closes_at > po_opens_at)
);

drop trigger if exists merch_touch on public.merch;
create trigger merch_touch before update on public.merch
  for each row execute function public.touch_updated_at();

alter table public.merch enable row level security;

drop policy if exists "anyone reads published merch" on public.merch;
create policy "anyone reads published merch" on public.merch
  for select to anon, authenticated
  using (published or (select public.is_admin()));

drop policy if exists "admins write merch" on public.merch;
create policy "admins write merch" on public.merch
  for all to authenticated
  using ((select public.is_admin())) with check ((select public.is_admin()));

-- --------------------------------------------------------- merch images --
-- Public bucket: images are read by URL. Only admins can add or remove them.

insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values ('merch', 'merch', true, 5242880, array['image/jpeg', 'image/png', 'image/webp'])
on conflict (id) do update
  set public = excluded.public,
      file_size_limit = excluded.file_size_limit,
      allowed_mime_types = excluded.allowed_mime_types;

-- Storage reads an object before it deletes or replaces it, so admins need
-- SELECT too. Without it, uploads work but removing an old image fails
-- silently and leaves the file behind. (Fans load images by public URL, which
-- does not go through these policies.)
drop policy if exists "admins read merch images" on storage.objects;
create policy "admins read merch images" on storage.objects
  for select to authenticated
  using (bucket_id = 'merch' and (select public.is_admin()));

drop policy if exists "admins upload merch images" on storage.objects;
create policy "admins upload merch images" on storage.objects
  for insert to authenticated
  with check (bucket_id = 'merch' and (select public.is_admin()));

drop policy if exists "admins update merch images" on storage.objects;
create policy "admins update merch images" on storage.objects
  for update to authenticated
  using (bucket_id = 'merch' and (select public.is_admin()));

drop policy if exists "admins delete merch images" on storage.objects;
create policy "admins delete merch images" on storage.objects
  for delete to authenticated
  using (bucket_id = 'merch' and (select public.is_admin()));

-- ------------------------------------------------------------------ seed --
-- What the site shows today, so nothing disappears when it switches to the
-- database. Only inserted into empty tables.

insert into public.events (video_id, kind, starts_at)
select * from (values
  ('f_t5znD1Zn8', 'Live',     timestamptz '2026-11-30 12:15:00+00'),
  ('zq4Pqgd20yI', 'Premiere', timestamptz '2026-11-30 13:45:00+00'),
  ('q7M6Fr1aKE8', 'Live',     timestamptz '2026-12-01 12:15:00+00'),
  ('1AFP9KLW1Jw', 'Live',     timestamptz '2026-12-02 12:15:00+00')
) as seed (video_id, kind, starts_at)
where not exists (select 1 from public.events);

insert into public.featured_videos (video_id, premieres_at, sort_order)
select 'zq4Pqgd20yI', timestamptz '2026-11-30 13:45:00+00', 0
where not exists (select 1 from public.featured_videos);

-- ------------------------------------------------------------ first admin --
-- 1. Dashboard > Authentication > Users > Add user > Create new user
--    (tick "Auto Confirm User").
-- 2. Put that email below, remove the leading "--", and run just this line:
--
-- insert into public.admins (user_id) select id from auth.users where email = 'YOUR-EMAIL-HERE';
