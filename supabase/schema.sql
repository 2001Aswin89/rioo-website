-- RIOO website: database schema (Supabase / Postgres)
-- Run this once in the Supabase dashboard: SQL Editor -> New query -> paste -> Run.
-- Then run supabase/seed.sql the same way to load the projects and clients.

-- ---------- projects (Work page + the card ring on Home) ----------
create table if not exists public.projects (
  slug        text primary key,                 -- used in URLs, e.g. "booch-brand-film"
  title       text not null,
  client      text not null,
  category    text not null check (category in
              ('tvcs','branding','strategy','performance-seo','smm','films','offline','web')),
  industry    text not null,                    -- e.g. "food-beverage" (used by the industries panel)
  description text not null default '',
  image       text not null,                    -- path under /public, e.g. /projects/booch-brand-film.webp
  width       integer not null,                 -- image size, so the grid can reserve space (no layout shift)
  height      integer not null,
  featured    boolean not null default false,   -- shown on the Home card ring
  sort_order  integer not null default 0,
  published   boolean not null default true,    -- untick to hide a project without deleting it
  services    text[] not null default '{}',     -- case-study page: "services rendered" tags
  strategy    text not null default '',         -- case-study page rows: Strategy / Our Approach / The Result
  approach    text,
  result      text,
  created_at  timestamptz not null default now()
);

create index if not exists projects_order_idx on public.projects (sort_order);

-- ---------- clients (Home clients wheel) ----------
create table if not exists public.clients (
  slug        text primary key,
  name        text not null,
  url         text,                             -- official website (optional)
  description text not null,                    -- follows the name: "<name> is ..."
  logo        text not null,                    -- path under /public, e.g. /clients/redbus.webp
  logo_width  integer not null,
  logo_height integer not null,
  sort_order  integer not null default 0,
  published   boolean not null default true,
  created_at  timestamptz not null default now()
);

-- ---------- Table privileges ----------
-- New Supabase projects don't expose new tables to the API roles automatically, so grant read access.
-- (Row Level Security below still decides WHICH rows they can read.)
grant usage on schema public to anon, authenticated;
grant select on public.projects, public.clients to anon, authenticated;

-- ---------- Row Level Security ----------
-- The website only READS published rows with the public (publishable/anon) key.
-- Nobody can insert/update/delete with that key; edits happen in the Supabase dashboard.
alter table public.projects enable row level security;
alter table public.clients  enable row level security;

drop policy if exists "Public can read published projects" on public.projects;
create policy "Public can read published projects"
  on public.projects for select
  to anon, authenticated
  using (published = true);

drop policy if exists "Public can read published clients" on public.clients;
create policy "Public can read published clients"
  on public.clients for select
  to anon, authenticated
  using (published = true);
