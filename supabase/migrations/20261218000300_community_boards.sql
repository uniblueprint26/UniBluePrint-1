-- Community boards: one shared table for the boards made for apprentices, workers and a gap year.
-- Changes: creates public.community_posts, with row level security, a text guard, and a trigger that
-- sets the poster's community on every new row. Adds the switch community_boards_enabled to the catalogue
-- (public.app_flag_defs) with the starting value false (public.app_flags).
-- Who sees what: a post is visible only to members whose community matches (public.my_institution(): campus
-- community, then institution, then training provider, then industry). Rows posted by UBP (is_ubp)
-- with community '*' are visible to every signed in member and are labelled From UBP in the app.
-- Members can add, edit and remove only their own posts, and cannot mark a post as UBP.
-- Destructive: no (new table, inserts only).
-- Undo: drop table if exists public.community_posts;
--       delete from public.app_flag_defs where key = 'community_boards_enabled';
--       delete from public.app_flags where key = 'community_boards_enabled';
-- Idempotent: safe to run more than once.
-- Needs: 20261120400000_campus_toolkit_tables.sql (my_institution, campus_text_guard) and
--        20261213100000_switchboard_and_foundation_queue.sql (app_flag_defs) applied first.
-- HOLD: do not apply until Apple has approved the build under review. The shared database serves
-- that build too. After applying, seed content (is_ubp rows) and turn the switch on in the phone portal.

create table if not exists public.community_posts (
  id          uuid primary key default gen_random_uuid(),
  board_key   text not null check (board_key in ('tools-kit', 'block-release', 'on-the-job', 'exams-certs', 'trade-mentors', 'housing-training', 'shift-swaps', 'workplace-rights', 'next-move', 'industry-meetups', 'renting', 'side-projects', 'next-step', 'work-travel', 'short-jobs', 'gap-housing', 'gap-meetups', 'courses-consider')),
  community   text not null,
  user_id     uuid references auth.users(id) on delete cascade,
  poster_name text,
  title       text not null check (char_length(btrim(title)) between 3 and 120),
  body        text not null check (char_length(btrim(body)) between 3 and 2000),
  place       text check (place is null or char_length(place) <= 80),
  is_ubp      boolean not null default false,
  created_at  timestamptz not null default now()
);

create index if not exists community_posts_board_idx on public.community_posts (board_key, community, created_at desc);
create index if not exists community_posts_user_idx on public.community_posts (user_id);

alter table public.community_posts enable row level security;

-- Sets the community from the signed in member's profile. Members without one cannot post.
-- Server side jobs (no auth.uid) may pass community, and may mark rows as UBP.
create or replace function public.community_posts_set_community()
returns trigger
language plpgsql security definer set search_path = public as $$
begin
  if (select auth.uid()) is not null then
    new.community := public.my_institution();
    new.is_ubp := false;
  end if;
  if new.community is null or btrim(new.community) = '' then
    raise exception 'campus_required: choose your community first' using errcode = 'check_violation';
  end if;
  return new;
end;
$$;

drop trigger if exists community_posts_set_community on public.community_posts;
create trigger community_posts_set_community before insert on public.community_posts
  for each row execute function public.community_posts_set_community();

drop trigger if exists community_posts_text_guard on public.community_posts;
create trigger community_posts_text_guard before insert or update on public.community_posts
  for each row execute function public.campus_text_guard('title', 'body', 'place', 'poster_name');

drop policy if exists "read_community_posts" on public.community_posts;
create policy "read_community_posts" on public.community_posts
  for select to authenticated
  using (community = public.my_institution() or (is_ubp and community = '*'));

drop policy if exists "insert_own_community_post" on public.community_posts;
create policy "insert_own_community_post" on public.community_posts
  for insert to authenticated
  with check (auth.uid() = user_id);

drop policy if exists "update_own_community_post" on public.community_posts;
create policy "update_own_community_post" on public.community_posts
  for update to authenticated
  using (auth.uid() = user_id) with check (auth.uid() = user_id);

drop policy if exists "delete_own_community_post" on public.community_posts;
create policy "delete_own_community_post" on public.community_posts
  for delete to authenticated
  using (auth.uid() = user_id);

insert into public.app_flag_defs (key, kind, label, help, grp, sort_order) values
  ('community_boards_enabled', 'bool', 'Boards for apprentices, workers and gap year',
   'On shows the boards made for apprentices, workers and a gap year in Campus Connect. Turn on only after the community boards migration has been applied and the starter posts are in.', 'App', 80)
on conflict (key) do nothing;

insert into public.app_flags (key, value) values
  ('community_boards_enabled', 'false'::jsonb)
on conflict (key) do nothing;
