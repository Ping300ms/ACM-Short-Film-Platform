-- Migration: transform festivals from real-world events to Steam-style curated collections
-- Run this in Supabase SQL editor if you already ran the original schema.

alter table festivals drop column if exists start_date;
alter table festivals drop column if exists end_date;
alter table festivals drop column if exists location;

alter table festivals add column if not exists tagline text;
alter table festivals add column if not exists accent_color text not null default '#d4a84b';
alter table festivals add column if not exists is_active boolean not null default false;
