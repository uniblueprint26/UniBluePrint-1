-- Changes: adds weekly_page_views (anonymous page reads), weekly_poll_votes (one vote per member per poll), weekly_saved_pages (pages a member saved to read later), and the functions record_weekly_page_view(), get_weekly_page_stats(), vote_weekly_poll(), get_weekly_poll_results(). Destructive: no. Nothing existing is changed or dropped. Undo: drop the three tables and the four functions named below.
--
-- Privacy
--  * Page views hold no user id. member_key is a one way hash of the member and the issue, so
--    the team can count readers per page and see where people stop, but cannot see who read what.
--    The table has no read policy at all: only get_weekly_page_stats() (founder and operations) can
--    read it, and it returns counts only.
--  * Poll votes are one per member. The member can see only their own vote. Counts are returned
--    only to a member who has voted (and the team).
--  * Saved pages belong to the member and nobody else can read them.
--
-- Safe to run more than once.

-- ── 1. Page views ──────────────────────────────────────────────────────────
create table if not exists public.weekly_page_views (
  issue_id     uuid not null references public.weekly_issues(id) on delete cascade,
  member_key   text not null,
  page_id      text not null,
  page_index   integer not null default 0,
  completed    boolean not null default false,
  views        integer not null default 1,
  first_seen   timestamptz not null default now(),
  last_seen    timestamptz not null default now(),
  primary key (issue_id, member_key, page_id)
);
alter table public.weekly_page_views enable row level security;
revoke all on public.weekly_page_views from anon, authenticated;
-- No policies on purpose: the table is only reached through the functions below.

create or replace function public.record_weekly_page_view(
  p_issue_id uuid,
  p_page_id text,
  p_page_index integer,
  p_completed boolean default false
) returns void
language plpgsql
security definer
set search_path = public
as $$
declare
  _uid uuid := auth.uid();
  _key text;
begin
  if _uid is null or p_issue_id is null or p_page_id is null or length(p_page_id) = 0 or length(p_page_id) > 40 then return; end if;
  -- The team looking at their own issue should not count as readers.
  if public.weekly_is_editor(_uid) then return; end if;
  if not exists (
    select 1 from public.weekly_issues wi
     where wi.id = p_issue_id and wi.published = true and wi.preview_only = false
       and (wi.publish_at is null or wi.publish_at <= now())
  ) then return; end if;
  _key := md5(_uid::text || ':' || p_issue_id::text || ':weekly');
  insert into public.weekly_page_views (issue_id, member_key, page_id, page_index, completed)
  values (p_issue_id, _key, p_page_id, greatest(0, least(coalesce(p_page_index, 0), 1000)), coalesce(p_completed, false))
  on conflict (issue_id, member_key, page_id) do update
    set views = public.weekly_page_views.views + 1,
        completed = public.weekly_page_views.completed or excluded.completed,
        last_seen = now();
end;
$$;

-- Counts per page, and where each reader stopped (the furthest page they reached).
create or replace function public.get_weekly_page_stats(p_issue_id uuid)
returns jsonb
language plpgsql
stable
security definer
set search_path = public
as $$
declare
  _pages jsonb;
  _stops jsonb;
  _readers integer;
begin
  if not public.weekly_is_editor(auth.uid()) then raise exception 'Not allowed.' using errcode = '42501'; end if;
  select coalesce(jsonb_agg(jsonb_build_object(
           'page_id', page_id, 'page_index', page_index, 'readers', readers, 'completed', completed
         ) order by page_index), '[]'::jsonb)
    into _pages
    from (
      select page_id, min(page_index) as page_index, count(*) as readers, count(*) filter (where completed) as completed
        from public.weekly_page_views where issue_id = p_issue_id group by page_id
    ) q;
  select coalesce(jsonb_agg(jsonb_build_object('page_index', furthest, 'members', n) order by furthest), '[]'::jsonb)
    into _stops
    from (
      select furthest, count(*) as n from (
        select member_key, max(page_index) as furthest from public.weekly_page_views where issue_id = p_issue_id group by member_key
      ) m group by furthest
    ) s;
  select count(distinct member_key) into _readers from public.weekly_page_views where issue_id = p_issue_id;
  return jsonb_build_object('readers', _readers, 'pages', _pages, 'stops', _stops);
end;
$$;

revoke all on function public.record_weekly_page_view(uuid, text, integer, boolean) from public, anon;
revoke all on function public.get_weekly_page_stats(uuid) from public, anon;
grant execute on function public.record_weekly_page_view(uuid, text, integer, boolean) to authenticated;
grant execute on function public.get_weekly_page_stats(uuid) to authenticated;

-- ── 2. Polls ───────────────────────────────────────────────────────────────
create table if not exists public.weekly_poll_votes (
  issue_id    uuid not null references public.weekly_issues(id) on delete cascade,
  poll_key    text not null,
  user_id     uuid not null references auth.users(id) on delete cascade,
  option      integer not null check (option between 0 and 4),
  created_at  timestamptz not null default now(),
  primary key (issue_id, poll_key, user_id)
);
alter table public.weekly_poll_votes enable row level security;
revoke all on public.weekly_poll_votes from anon;

drop policy if exists "weekly_poll_votes_read_own" on public.weekly_poll_votes;
create policy "weekly_poll_votes_read_own" on public.weekly_poll_votes
  for select to authenticated using (user_id = (select auth.uid()));

-- Counts for a poll as five numbers (a poll has at most five answers).
create or replace function public.weekly_poll_counts(p_issue_id uuid, p_poll_key text)
returns integer[]
language sql
stable
security definer
set search_path = public
as $$
  select array(
    select coalesce((select count(*)::integer from public.weekly_poll_votes v
                      where v.issue_id = p_issue_id and v.poll_key = p_poll_key and v.option = g), 0)
      from generate_series(0, 4) g order by g
  )
$$;

revoke all on function public.weekly_poll_counts(uuid, text) from public, anon, authenticated;

-- One vote per member. A second vote does not change the first. Returns the member's answer and the
-- counts, so the result can be shown straight away.
create or replace function public.vote_weekly_poll(p_issue_id uuid, p_poll_key text, p_option integer)
returns table (my_option integer, counts integer[])
language plpgsql
security definer
set search_path = public
as $$
declare
  _uid uuid := auth.uid();
  _mine integer;
begin
  if _uid is null then raise exception 'Sign in to vote.' using errcode = '42501'; end if;
  if p_poll_key is null or length(p_poll_key) = 0 or length(p_poll_key) > 40 then raise exception 'Poll not found.'; end if;
  if p_option is null or p_option < 0 or p_option > 4 then raise exception 'Choose one of the answers.'; end if;
  if not exists (
    select 1 from public.weekly_issues wi
     where wi.id = p_issue_id and wi.published = true and wi.preview_only = false
       and (wi.publish_at is null or wi.publish_at <= now())
  ) then raise exception 'This poll is not open.'; end if;
  insert into public.weekly_poll_votes (issue_id, poll_key, user_id, option)
  values (p_issue_id, p_poll_key, _uid, p_option)
  on conflict (issue_id, poll_key, user_id) do nothing;
  select v.option into _mine from public.weekly_poll_votes v
   where v.issue_id = p_issue_id and v.poll_key = p_poll_key and v.user_id = _uid;
  return query select _mine, public.weekly_poll_counts(p_issue_id, p_poll_key);
end;
$$;

-- Results are returned only after the member has voted (the team can always see them).
create or replace function public.get_weekly_poll_results(p_issue_id uuid, p_poll_key text)
returns table (voted boolean, my_option integer, counts integer[])
language plpgsql
stable
security definer
set search_path = public
as $$
declare
  _uid uuid := auth.uid();
  _mine integer;
begin
  if _uid is null then return query select false, null::integer, '{}'::integer[]; return; end if;
  select v.option into _mine from public.weekly_poll_votes v
   where v.issue_id = p_issue_id and v.poll_key = p_poll_key and v.user_id = _uid;
  if _mine is null and not public.weekly_is_editor(_uid) then
    return query select false, null::integer, '{}'::integer[];
    return;
  end if;
  return query select (_mine is not null), _mine, public.weekly_poll_counts(p_issue_id, p_poll_key);
end;
$$;

revoke all on function public.vote_weekly_poll(uuid, text, integer) from public, anon;
revoke all on function public.get_weekly_poll_results(uuid, text) from public, anon;
grant execute on function public.vote_weekly_poll(uuid, text, integer) to authenticated;
grant execute on function public.get_weekly_poll_results(uuid, text) to authenticated;

-- ── 3. Saved pages ─────────────────────────────────────────────────────────
create table if not exists public.weekly_saved_pages (
  user_id       uuid not null references auth.users(id) on delete cascade,
  issue_id      uuid not null references public.weekly_issues(id) on delete cascade,
  page_id       text not null,
  page_index    integer not null default 0,
  title         text not null default '',
  issue_number  integer,
  saved_at      timestamptz not null default now(),
  primary key (user_id, issue_id, page_id)
);
alter table public.weekly_saved_pages enable row level security;
revoke all on public.weekly_saved_pages from anon;

drop policy if exists "weekly_saved_pages_own_select" on public.weekly_saved_pages;
create policy "weekly_saved_pages_own_select" on public.weekly_saved_pages
  for select to authenticated using (user_id = (select auth.uid()));
drop policy if exists "weekly_saved_pages_own_insert" on public.weekly_saved_pages;
create policy "weekly_saved_pages_own_insert" on public.weekly_saved_pages
  for insert to authenticated with check (user_id = (select auth.uid()));
drop policy if exists "weekly_saved_pages_own_update" on public.weekly_saved_pages;
create policy "weekly_saved_pages_own_update" on public.weekly_saved_pages
  for update to authenticated using (user_id = (select auth.uid())) with check (user_id = (select auth.uid()));
drop policy if exists "weekly_saved_pages_own_delete" on public.weekly_saved_pages;
create policy "weekly_saved_pages_own_delete" on public.weekly_saved_pages
  for delete to authenticated using (user_id = (select auth.uid()));
