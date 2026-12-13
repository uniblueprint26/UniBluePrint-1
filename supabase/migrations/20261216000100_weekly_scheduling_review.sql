-- Changes: adds scheduling, preview only, review and approval to weekly_issues (new columns publish_at, published_at, notified_at, preview_only, review_status, review_requested_by/at, approved_by/at, cover_url, reading_minutes), a publish gate trigger, the review functions, get_weekly_issue(), get_weekly_issue_archive(), a once only notification function and a cron job that sends it when a scheduled issue goes live. Replaces get_current_weekly_issue() (same columns) and notify_weekly_issue_published() (same trigger). Destructive: no. Nothing is dropped. Undo: drop the new functions and triggers named below, drop the new columns, restore the two policies from 20260829160000_weekly_blueprint.sql, and unschedule the cron job weekly-notify-due-issues.
--
-- How a member sees an issue after this migration
--  * published = true, preview_only = false, and publish_at is null or has passed: LIVE.
--  * published = true with publish_at in the future: SCHEDULED. Members cannot see it yet.
--  * preview_only = true: only founder and operations can open it (in the app, with a banner).
--  * Issue 1 and the preview edition: publish_at stays null, so they behave exactly as before.
--
-- Notifications: "The Weekly Blueprint is out" is sent once per issue. weekly_issues.notified_at
-- records when. Anything already published when this migration runs is marked as notified, so
-- nobody is told twice. For a silent publish, set notified_at before publishing.
--
-- Safe to run more than once.

-- ── 0. Who can edit issues ─────────────────────────────────────────────────
create or replace function public.weekly_is_editor(_uid uuid)
returns boolean
language sql
stable
security definer
set search_path = public
as $$
  select coalesce(_uid is not null and (
    public.has_role(_uid, 'founder') or public.has_role(_uid, 'operations')
  ), false)
$$;

revoke all on function public.weekly_is_editor(uuid) from public, anon;
grant execute on function public.weekly_is_editor(uuid) to authenticated, service_role;

-- ── 1. New columns ─────────────────────────────────────────────────────────
-- The first run also marks every issue that is already published as notified, so the new
-- scheduled sender can never tell members about an issue they were told about already.
do $$
begin
  if not exists (
    select 1 from information_schema.columns
    where table_schema = 'public' and table_name = 'weekly_issues' and column_name = 'notified_at'
  ) then
    alter table public.weekly_issues add column notified_at timestamptz;
    update public.weekly_issues set notified_at = now() where published = true;
  end if;
end $$;

alter table public.weekly_issues add column if not exists publish_at timestamptz;
alter table public.weekly_issues add column if not exists published_at timestamptz;
alter table public.weekly_issues add column if not exists preview_only boolean not null default false;
alter table public.weekly_issues add column if not exists review_status text not null default 'draft';
alter table public.weekly_issues add column if not exists review_requested_by uuid references auth.users(id) on delete set null;
alter table public.weekly_issues add column if not exists review_requested_at timestamptz;
alter table public.weekly_issues add column if not exists approved_by uuid references auth.users(id) on delete set null;
alter table public.weekly_issues add column if not exists approved_at timestamptz;
alter table public.weekly_issues add column if not exists cover_url text;
alter table public.weekly_issues add column if not exists reading_minutes integer;

do $$
begin
  if not exists (select 1 from pg_constraint where conname = 'weekly_issues_review_status_check') then
    alter table public.weekly_issues
      add constraint weekly_issues_review_status_check check (review_status in ('draft', 'ready', 'approved'));
  end if;
end $$;

-- Issues that were already published get a published date (when they were last touched).
update public.weekly_issues set published_at = updated_at where published = true and published_at is null;

-- ── 2. Members only see live issues ────────────────────────────────────────
-- Same policy names as before, changed in place so there is never a moment with no policy.
alter policy "authenticated_read_published_issues" on public.weekly_issues
  using (published = true and preview_only = false and (publish_at is null or publish_at <= now()));

alter policy "authenticated_read_published_content" on public.weekly_issue_content
  using (exists (
    select 1 from public.weekly_issues wi
    where wi.id = weekly_issue_content.issue_id
      and wi.published = true and wi.preview_only = false
      and (wi.publish_at is null or wi.publish_at <= now())
  ));

-- ── 3. The publish gate ────────────────────────────────────────────────────
-- (a) An issue cannot be published while it is preview only.
-- (b) A person (not the database owner or a cron job) other than the founder needs the issue to be
--     approved first. The founder can publish without approval.
-- (c) Review columns can only change through the review functions below, so nobody ticks
--     "approved" by hand.
-- Manual SQL run in the dashboard has no signed in user (auth.uid() is null), so the manual fallback
-- in docs/release/weekly-issue-1/launch-day-switch.md keeps working.
create or replace function public.weekly_issue_gate()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
declare
  _uid uuid := auth.uid();
  _going_live boolean;
begin
  _going_live := new.published is true and (tg_op = 'INSERT' or old.published is not true);

  if _going_live then
    if new.preview_only then
      raise exception 'This issue is marked preview only. Turn that off before publishing.' using errcode = 'P0001';
    end if;
    if _uid is not null and not public.has_role(_uid, 'founder') and new.review_status <> 'approved' then
      raise exception 'A second person needs to approve this issue before it can be published.' using errcode = 'P0001';
    end if;
    if new.published_at is null then
      new.published_at := coalesce(new.publish_at, now());
    end if;
  end if;

  if new.published is true and tg_op = 'UPDATE' and old.published is true and new.publish_at is distinct from old.publish_at then
    new.published_at := coalesce(new.publish_at, old.published_at, now());
  end if;

  if new.published is not true and tg_op = 'UPDATE' and old.published is true then
    -- Taken offline: forget the date it went live, keep the approval.
    new.published_at := null;
  end if;

  if tg_op = 'UPDATE' and _uid is not null and coalesce(current_setting('weekly.review_rpc', true), '') <> 'on' then
    if new.review_status is distinct from old.review_status
       or new.review_requested_by is distinct from old.review_requested_by
       or new.approved_by is distinct from old.approved_by
       or new.approved_at is distinct from old.approved_at then
      raise exception 'Use Ready for review and Approve to change the review status.' using errcode = 'P0001';
    end if;
  end if;

  return new;
end;
$$;

revoke all on function public.weekly_issue_gate() from public, anon, authenticated;

drop trigger if exists trg_weekly_issue_gate on public.weekly_issues;
create trigger trg_weekly_issue_gate
  before insert or update on public.weekly_issues
  for each row execute function public.weekly_issue_gate();

-- Changing the content of an issue that is not live takes it back to draft, so what was approved
-- is always what goes out.
create or replace function public.weekly_content_resets_review()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
declare
  _id uuid;
begin
  if tg_op = 'DELETE' then _id := old.issue_id; else _id := new.issue_id; end if;
  perform set_config('weekly.review_rpc', 'on', true);
  update public.weekly_issues
     set review_status = 'draft', approved_by = null, approved_at = null,
         review_requested_by = null, review_requested_at = null
   where id = _id and published = false and review_status <> 'draft';
  perform set_config('weekly.review_rpc', '', true);
  if tg_op = 'DELETE' then return old; end if;
  return new;
end;
$$;

revoke all on function public.weekly_content_resets_review() from public, anon, authenticated;

drop trigger if exists trg_weekly_content_resets_review on public.weekly_issue_content;
create trigger trg_weekly_content_resets_review
  after insert or update or delete on public.weekly_issue_content
  for each row execute function public.weekly_content_resets_review();

-- ── 4. Review functions ────────────────────────────────────────────────────
create or replace function public.weekly_request_review(p_issue_id uuid)
returns text
language plpgsql
security definer
set search_path = public
as $$
declare
  _uid uuid := auth.uid();
  _i public.weekly_issues;
begin
  if not public.weekly_is_editor(_uid) then raise exception 'Not allowed.' using errcode = '42501'; end if;
  select * into _i from public.weekly_issues where id = p_issue_id;
  if not found then raise exception 'Issue not found.'; end if;
  if _i.published then raise exception 'This issue is already published.'; end if;
  perform set_config('weekly.review_rpc', 'on', true);
  update public.weekly_issues
     set review_status = 'ready', review_requested_by = _uid, review_requested_at = now(),
         approved_by = null, approved_at = null
   where id = p_issue_id;
  perform set_config('weekly.review_rpc', '', true);
  return 'ready';
end;
$$;

-- Back to draft (withdraw a review request or take an approval back).
create or replace function public.weekly_set_draft(p_issue_id uuid)
returns text
language plpgsql
security definer
set search_path = public
as $$
begin
  if not public.weekly_is_editor(auth.uid()) then raise exception 'Not allowed.' using errcode = '42501'; end if;
  perform set_config('weekly.review_rpc', 'on', true);
  update public.weekly_issues
     set review_status = 'draft', review_requested_by = null, review_requested_at = null,
         approved_by = null, approved_at = null
   where id = p_issue_id and published = false;
  perform set_config('weekly.review_rpc', '', true);
  return 'draft';
end;
$$;

-- A second person approves. The founder can approve their own work.
create or replace function public.weekly_approve_issue(p_issue_id uuid)
returns text
language plpgsql
security definer
set search_path = public
as $$
declare
  _uid uuid := auth.uid();
  _i public.weekly_issues;
begin
  if not public.weekly_is_editor(_uid) then raise exception 'Not allowed.' using errcode = '42501'; end if;
  select * into _i from public.weekly_issues where id = p_issue_id;
  if not found then raise exception 'Issue not found.'; end if;
  if _i.published then raise exception 'This issue is already published.'; end if;
  if _i.review_status <> 'ready' then raise exception 'Ask for a review first.'; end if;
  if _i.review_requested_by = _uid and not public.has_role(_uid, 'founder') then
    raise exception 'A second person needs to approve this. The founder can approve their own work.';
  end if;
  perform set_config('weekly.review_rpc', 'on', true);
  update public.weekly_issues set review_status = 'approved', approved_by = _uid, approved_at = now() where id = p_issue_id;
  perform set_config('weekly.review_rpc', '', true);
  return 'approved';
end;
$$;

revoke all on function public.weekly_request_review(uuid) from public, anon;
revoke all on function public.weekly_set_draft(uuid) from public, anon;
revoke all on function public.weekly_approve_issue(uuid) from public, anon;
grant execute on function public.weekly_request_review(uuid) to authenticated;
grant execute on function public.weekly_set_draft(uuid) to authenticated;
grant execute on function public.weekly_approve_issue(uuid) to authenticated;

-- ── 5. Reading an issue ────────────────────────────────────────────────────
-- Same columns as before. Now respects scheduling and preview only. Issue 1 and the preview
-- edition have no publish_at, so they behave exactly as they did.
create or replace function public.get_current_weekly_issue()
returns table (
  id            uuid,
  issue_number  integer,
  week_of       date,
  theme         text,
  content       jsonb
)
language sql stable security definer set search_path = public as $$
  select wi.id, wi.issue_number, wi.week_of, wi.theme,
    coalesce(
      jsonb_object_agg(wic.page_key, wic.content) filter (where wic.page_key is not null),
      '{}'::jsonb
    )
  from public.weekly_issues wi
  left join public.weekly_issue_content wic on wic.issue_id = wi.id
  where wi.published = true
    and wi.preview_only = false
    and (wi.publish_at is null or wi.publish_at <= now())
  group by wi.id, wi.issue_number, wi.week_of, wi.theme
  order by wi.week_of desc
  limit 1
$$;

grant execute on function public.get_current_weekly_issue() to authenticated;

-- One issue by id. Members get live issues only. Founder and operations get any issue, with
-- is_live false when members cannot see it yet, so the app can show a banner.
create or replace function public.get_weekly_issue(p_issue_id uuid)
returns table (
  id            uuid,
  issue_number  integer,
  week_of       date,
  theme         text,
  content       jsonb,
  is_live       boolean,
  status        text
)
language sql stable security definer set search_path = public as $$
  select wi.id, wi.issue_number, wi.week_of, wi.theme,
    coalesce(
      jsonb_object_agg(wic.page_key, wic.content) filter (where wic.page_key is not null),
      '{}'::jsonb
    ),
    (wi.published = true and wi.preview_only = false and (wi.publish_at is null or wi.publish_at <= now())),
    case
      when wi.preview_only then 'preview'
      when wi.published and (wi.publish_at is null or wi.publish_at <= now()) then 'live'
      when wi.published then 'scheduled'
      else wi.review_status
    end
  from public.weekly_issues wi
  left join public.weekly_issue_content wic on wic.issue_id = wi.id
  where wi.id = p_issue_id
    and (
      public.weekly_is_editor(auth.uid())
      or (wi.published = true and wi.preview_only = false and (wi.publish_at is null or wi.publish_at <= now()))
    )
  group by wi.id
$$;

revoke all on function public.get_weekly_issue(uuid) from public, anon;
grant execute on function public.get_weekly_issue(uuid) to authenticated;

-- Every live issue, newest first, for Past issues.
create or replace function public.get_weekly_issue_archive()
returns table (
  id               uuid,
  issue_number     integer,
  week_of          date,
  theme            text,
  cover_url        text,
  reading_minutes  integer,
  published_at     timestamptz
)
language sql stable security definer set search_path = public as $$
  select wi.id, wi.issue_number, wi.week_of, wi.theme, wi.cover_url, wi.reading_minutes,
         coalesce(wi.published_at, wi.updated_at)
  from public.weekly_issues wi
  where wi.published = true and wi.preview_only = false and (wi.publish_at is null or wi.publish_at <= now())
  order by wi.week_of desc, wi.issue_number desc
  limit 200
$$;

revoke all on function public.get_weekly_issue_archive() from public, anon;
grant execute on function public.get_weekly_issue_archive() to authenticated;

-- ── 6. Notification, once only ─────────────────────────────────────────────
-- weekly_notify_issue claims the issue by setting notified_at in the same statement that checks it
-- is still null, so two callers at the same moment cannot both send. It returns how many members
-- were told (0 when it was already sent or the issue is not live).
create or replace function public.weekly_notify_issue(p_issue_id uuid)
returns integer
language plpgsql
security definer
set search_path = public
as $$
declare
  _i public.weekly_issues;
  _m record;
  _n integer := 0;
begin
  update public.weekly_issues
     set notified_at = now()
   where id = p_issue_id
     and published = true and preview_only = false
     and (publish_at is null or publish_at <= now())
     and notified_at is null
  returning * into _i;
  if not found then return 0; end if;

  for _m in select id from public.profiles loop
    perform public.notify_member(
      _m.id, 'weekly_blueprint', 'The Weekly Blueprint is out',
      coalesce(nullif(_i.theme, ''), 'Issue ' || _i.issue_number || ' is ready to read.'),
      'weekly_issue', _i.id
    );
    _n := _n + 1;
  end loop;
  return _n;
end;
$$;

revoke all on function public.weekly_notify_issue(uuid) from public, anon, authenticated;
grant execute on function public.weekly_notify_issue(uuid) to service_role;

-- The trigger that already exists keeps its name. It now respects scheduling, preview only and
-- notified_at. An issue published with a date still to come is picked up by the cron job below.
create or replace function public.notify_weekly_issue_published()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
  if new.published is distinct from true then return new; end if;
  if tg_op = 'UPDATE' and old.published is true and old.publish_at is not distinct from new.publish_at then return new; end if;
  perform public.weekly_notify_issue(new.id);
  return new;
end;
$$;

revoke all on function public.notify_weekly_issue_published() from public, anon, authenticated;

drop trigger if exists trg_notify_weekly_issue_published on public.weekly_issues;
create trigger trg_notify_weekly_issue_published
  after insert or update of published, publish_at, preview_only on public.weekly_issues
  for each row execute function public.notify_weekly_issue_published();

-- Called every minute by pg_cron. Sends the notification for any issue that has just gone live.
-- Same guard as the other cron functions: only the database owner and pg_cron can run it.
create or replace function public.weekly_notify_due_issues()
returns integer
language plpgsql
security definer
set search_path = public
as $$
declare
  _r record;
  _total integer := 0;
begin
  for _r in
    select id from public.weekly_issues
     where published = true and preview_only = false and notified_at is null
       and publish_at is not null and publish_at <= now()
     order by publish_at
  loop
    _total := _total + public.weekly_notify_issue(_r.id);
  end loop;
  return _total;
end;
$$;

revoke execute on function public.weekly_notify_due_issues() from public, anon, authenticated;

-- The editor's "Send the notification now" button: for a live issue whose notification was not
-- sent (for example it was published silently). Never sends twice.
create or replace function public.send_weekly_issue_notification_now(p_issue_id uuid)
returns integer
language plpgsql
security definer
set search_path = public
as $$
begin
  if not public.weekly_is_editor(auth.uid()) then raise exception 'Not allowed.' using errcode = '42501'; end if;
  return public.weekly_notify_issue(p_issue_id);
end;
$$;

revoke all on function public.send_weekly_issue_notification_now(uuid) from public, anon;
grant execute on function public.send_weekly_issue_notification_now(uuid) to authenticated;

-- ── 7. pg_cron registration ────────────────────────────────────────────────
-- Same guard pattern as 20261015103322_weekly_blueprint_report.sql: if pg_cron is not available the
-- function above still exists and can be run by hand: select public.weekly_notify_due_issues();
do $$
begin
  begin
    create extension if not exists pg_cron;
  exception when others then
    raise notice 'pg_cron is not available here, so the weekly notification is not scheduled.';
  end;
  if exists (select 1 from pg_namespace where nspname = 'cron') then
    if not exists (select 1 from cron.job where jobname = 'weekly-notify-due-issues') then
      perform cron.schedule('weekly-notify-due-issues', '* * * * *', 'select public.weekly_notify_due_issues();');
    end if;
  end if;
end $$;
