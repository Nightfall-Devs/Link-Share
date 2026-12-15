-- Run this in the Supabase SQL Editor.
create extension if not exists pgcrypto;

create table if not exists public.categories (
  id uuid primary key default gen_random_uuid(),
  name text not null unique,
  created_at timestamptz not null default now()
);

create table if not exists public.links (
  id uuid primary key default gen_random_uuid(),
  title text not null check (char_length(title) between 1 and 100),
  url text not null check (url ~* '^https?://'),
  description text not null default '',
  category_id uuid not null references public.categories(id) on delete restrict,
  author text not null default 'Anonymous',
  source text not null default 'website' check (source in ('website','discord')),
  created_at timestamptz not null default now(),
  votes integer not null default 0
);

alter table public.categories enable row level security;
alter table public.links enable row level security;

-- Public directory: anyone can read and submit. Add moderation/auth before
-- opening submissions widely if you want approval queues or spam controls.
create policy "Categories are public" on public.categories
  for select to anon, authenticated using (true);
create policy "Visitors can create categories" on public.categories
  for insert to anon, authenticated with check (char_length(name) between 1 and 32);
create policy "Links are public" on public.links
  for select to anon, authenticated using (true);
create policy "Visitors can submit links" on public.links
  for insert to anon, authenticated with check (
    char_length(title) between 1 and 100
    and url ~* '^https?://'
    and char_length(description) <= 220
    and char_length(author) <= 32
  );
create policy "Visitors can upvote links" on public.links
  for update to anon, authenticated
  using (true) with check (votes >= 0);

grant usage on schema public to anon, authenticated;
grant select, insert on public.categories to anon, authenticated;
grant select, insert on public.links to anon, authenticated;
grant update (votes) on public.links to anon, authenticated;

create index if not exists links_created_at_idx on public.links (created_at desc);
create index if not exists links_category_id_idx on public.links (category_id);
