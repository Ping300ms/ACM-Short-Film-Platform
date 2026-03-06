-- ─── Films ────────────────────────────────────────────────────────────────────

create table if not exists films (
  id          uuid primary key default gen_random_uuid(),
  title       text not null,
  youtube_url text not null,
  tags        text[] not null default '{}',
  description text,
  director    text,
  year        integer,
  created_at  timestamptz not null default now()
);

alter table films enable row level security;

create policy "Public read access"
  on films for select
  using (true);

create policy "Authenticated users can insert"
  on films for insert
  to authenticated
  with check (true);

create policy "Authenticated users can update"
  on films for update
  to authenticated
  using (true);

create policy "Authenticated users can delete"
  on films for delete
  to authenticated
  using (true);

-- ─── Festivals ────────────────────────────────────────────────────────────────
-- Festivals are Steam-style curated events/collections, not real-world events.
-- They appear as featured banners on the app homepage and have a dedicated page.

create table if not exists festivals (
  id           uuid primary key default gen_random_uuid(),
  name         text not null,
  tagline      text,
  description  text,
  accent_color text not null default '#d4a84b',
  is_active    boolean not null default false,
  created_at   timestamptz not null default now()
);

alter table festivals enable row level security;

create policy "Public read festivals"
  on festivals for select
  using (true);

create policy "Authenticated can manage festivals"
  on festivals for all
  to authenticated
  using (true)
  with check (true);

-- ─── Festival–Film junction ────────────────────────────────────────────────────

create table if not exists festival_films (
  festival_id uuid not null references festivals(id) on delete cascade,
  film_id     uuid not null references films(id) on delete cascade,
  order_index integer not null default 0,
  primary key (festival_id, film_id)
);

alter table festival_films enable row level security;

create policy "Public read festival_films"
  on festival_films for select
  using (true);

create policy "Authenticated can manage festival_films"
  on festival_films for all
  to authenticated
  using (true)
  with check (true);

