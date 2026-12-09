-- RIOO website: update for a database created with the FIRST version of schema.sql.
-- Run once in Supabase: SQL Editor -> New query -> paste -> Run. Then run seed.sql again.
--
-- 1) Fixes "permission denied for table projects" (error 42501):
--    new Supabase projects don't give the API roles access to new tables automatically.
grant usage on schema public to anon, authenticated;
grant select on public.projects, public.clients to anon, authenticated;

-- 2) Adds the case-study fields used by /work/[category]/[slug].
alter table public.projects
  add column if not exists services text[] not null default '{}',
  add column if not exists strategy text not null default '',
  add column if not exists approach text,
  add column if not exists result   text;
