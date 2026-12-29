-- Goalpaper: one table for save counts and feedback.
-- Run once in the Supabase SQL editor. Safe to run again.
-- The website may only ADD rows. It can never read, change or delete them.

create table if not exists public.events (
  id bigint generated always as identity primary key,
  created_at timestamptz not null default now(),
  kind text not null check (kind in ('saved', 'feedback')),
  rating smallint check (rating between 1 and 5),
  again text check (again in ('Yes', 'Maybe', 'No')),
  comment text check (char_length(comment) <= 500),
  style text check (char_length(style) <= 40),
  layout text check (char_length(layout) <= 40),
  font text check (char_length(font) <= 40),
  screen text check (char_length(screen) <= 20),
  photo boolean
);

alter table public.events enable row level security;

drop policy if exists "website can add rows" on public.events;
create policy "website can add rows" on public.events for insert to anon with check (true);

revoke all on public.events from anon;
grant insert on public.events to anon;

-- Handy views for the dashboard (only you can read them).
create or replace view public.style_counts with (security_invoker = true) as
  select style, layout, font, count(*) as saves from public.events where kind = 'saved' group by style, layout, font order by saves desc;
create or replace view public.feedback_list with (security_invoker = true) as
  select created_at, rating, again, comment, style, layout, font, screen from public.events where kind = 'feedback' order by created_at desc;
