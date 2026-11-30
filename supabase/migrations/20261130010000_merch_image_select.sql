-- Fix: deleting or replacing a merch image left the old file in Storage.
--
-- Storage reads an object before it deletes it, so admins need SELECT on the
-- merch bucket as well as DELETE. The first migration only granted insert,
-- update, and delete, so removals failed silently.
--
-- Run once in Supabase: Dashboard > SQL Editor > New query > paste > Run.
-- Safe to re-run. (Already included in 20261130000000_admin_cms.sql for new
-- projects.)

drop policy if exists "admins read merch images" on storage.objects;
create policy "admins read merch images" on storage.objects
  for select to authenticated
  using (bucket_id = 'merch' and (select public.is_admin()));
