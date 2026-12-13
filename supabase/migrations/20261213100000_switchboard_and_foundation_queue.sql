-- Switchboard and the Foundation January queue.
-- Changes: (1) app_flag_defs, a catalogue of the switches the team may flip, and set_app_flag(),
-- the only way to change a switch from the apps or website (founder, co-director, admin and
-- operations only), with an audit trail in app_flag_changes. (2) foundation_production_starts_at,
-- a flag that holds paid Foundation orders in the queue until production starts. Held orders are
-- visible to operations and the founder only, cannot be claimed, and their turnaround clock
-- starts on the release date. Destructive: no (adds tables, columns, functions, policies; the two
-- handler read policies are replaced by the same rule plus a release check).
-- Undo: drop function public.set_app_flag(text, jsonb); drop table public.app_flag_changes, public.app_flag_defs;
--       alter table public.handler_queue drop column release_at; alter table public.submissions drop column release_at;
-- Idempotent: safe to run more than once. Never overwrites a flag value the founder has set.

-- 1. Who may flip switches --------------------------------------------------------------------
create or replace function public._can_flip_switches()
returns boolean language sql stable security definer set search_path = public as $$
  select public.has_role(auth.uid(), 'founder')
      or public.has_role(auth.uid(), 'co_director')
      or public.has_role(auth.uid(), 'admin')
      or public.has_role(auth.uid(), 'operations')
$$;
revoke all on function public._can_flip_switches() from public, anon;
grant execute on function public._can_flip_switches() to authenticated;

-- 2. The catalogue ----------------------------------------------------------------------------
create table if not exists public.app_flag_defs (
  key         text primary key,
  kind        text not null check (kind in ('bool', 'date', 'timestamp', 'text')),
  label       text not null,
  help        text,
  grp         text not null default 'General',
  sort_order  int  not null default 100,
  created_at  timestamptz not null default now()
);
alter table public.app_flag_defs enable row level security;
drop policy if exists app_flag_defs_read on public.app_flag_defs;
create policy app_flag_defs_read on public.app_flag_defs for select to authenticated using (public._can_flip_switches());
revoke all on public.app_flag_defs from anon, authenticated;
grant select on public.app_flag_defs to authenticated;

insert into public.app_flag_defs (key, kind, label, help, grp, sort_order) values
  ('foundation_ordering_enabled', 'bool', 'Foundation ordering is open (website)',
   'On: members can pay for a Foundation service on the website. The apps never take payment. Off: the website says ordering opens in January.', 'Foundation', 10),
  ('foundation_production_starts_at', 'timestamp', 'Foundation production starts',
   'Paid orders placed before this moment wait in the queue and appear for Campus Handlers at this time. Dublin time.', 'Foundation', 20),
  ('foundation_visible', 'bool', 'Foundation shows in the apps',
   'Off hides Foundation on iPhone and Android. The website is not affected.', 'Foundation', 30),
  ('coming_soon_tiles', 'bool', 'Show coming soon tiles in the app',
   'Off keeps every coming soon tile, label and sheet hidden. Leave off until the feature behind it is live.', 'App', 10),
  ('partner_follow_enabled', 'bool', 'Follow button on partner and coach profiles',
   'On shows the Follow button.', 'App', 20),
  ('priority_enabled', 'bool', 'Priority events',
   'On shows Priority events tiles and screens. Needs the Priority checkout and Stripe Connect account live.', 'App', 30),
  ('pro_free_until', 'date', 'Pro is free until',
   'Every signed in account counts as Pro up to the end of this day. Format 2027-01-31.', 'Pricing', 10),
  ('pro_checkout_open_at', 'timestamp', 'Pro checkout opens',
   'Before this moment the website and apps say Pro is free and no checkout can start.', 'Pricing', 20),
  ('awards_voting_opens', 'timestamp', 'UBP Awards voting opens', 'Missing means voting is closed.', 'Awards', 10),
  ('awards_voting_closes', 'timestamp', 'UBP Awards voting closes', 'Missing means voting is closed.', 'Awards', 20),
  ('awards_results_visible', 'bool', 'UBP Awards results are public', 'Off keeps results for the founder and operations only.', 'Awards', 30),
  ('capsule_open_at', 'timestamp', 'Time Capsule opens', 'When saved Time Capsule notes unlock.', 'Moments', 10)
on conflict (key) do nothing;

-- Starting values. Existing rows are never changed.
insert into public.app_flags (key, value) values
  ('foundation_production_starts_at', to_jsonb('2027-01-04T09:00:00+00:00'::text)),
  ('pro_checkout_open_at',            to_jsonb('2027-02-01T00:00:00+00:00'::text))
on conflict (key) do nothing;

-- 3. The audit trail ---------------------------------------------------------------------------
create table if not exists public.app_flag_changes (
  id          bigint generated always as identity primary key,
  key         text not null,
  old_value   jsonb,
  new_value   jsonb,
  changed_by  uuid references auth.users(id) on delete set null,
  changed_at  timestamptz not null default now()
);
alter table public.app_flag_changes enable row level security;
drop policy if exists app_flag_changes_read on public.app_flag_changes;
create policy app_flag_changes_read on public.app_flag_changes for select to authenticated using (public._can_flip_switches());
revoke all on public.app_flag_changes from anon, authenticated;
grant select on public.app_flag_changes to authenticated;

-- 4. The one write path -------------------------------------------------------------------------
create or replace function public.set_app_flag(p_key text, p_value jsonb)
returns jsonb language plpgsql security definer set search_path = public as $$
declare
  v_kind text;
  v_old  jsonb;
  v_txt  text;
begin
  if not public._can_flip_switches() then raise exception 'Not allowed'; end if;
  select kind into v_kind from public.app_flag_defs where key = p_key;
  if v_kind is null then raise exception 'Unknown switch: %', p_key; end if;

  if v_kind = 'bool' and jsonb_typeof(p_value) <> 'boolean' then
    raise exception 'This switch is on or off';
  end if;
  if v_kind in ('date', 'timestamp', 'text') then
    if jsonb_typeof(p_value) <> 'string' then raise exception 'This switch takes text'; end if;
    v_txt := p_value #>> '{}';
    if v_kind = 'date' and v_txt !~ '^\d{4}-\d{2}-\d{2}$' then raise exception 'Use the format 2027-01-31'; end if;
    if v_kind = 'timestamp' then
      begin
        perform v_txt::timestamptz;
      exception when others then
        raise exception 'Use a date and time like 2027-01-04T09:00:00+00:00';
      end;
    end if;
  end if;

  select value into v_old from public.app_flags where key = p_key;
  insert into public.app_flags (key, value, updated_at) values (p_key, p_value, now())
    on conflict (key) do update set value = excluded.value, updated_at = now();
  insert into public.app_flag_changes (key, old_value, new_value, changed_by) values (p_key, v_old, p_value, auth.uid());
  return p_value;
end $$;
revoke all on function public.set_app_flag(text, jsonb) from public, anon;
grant execute on function public.set_app_flag(text, jsonb) to authenticated;

-- 5. Foundation production start ----------------------------------------------------------------
create or replace function public._foundation_release_at()
returns timestamptz language plpgsql stable security definer set search_path = public as $$
declare v jsonb; t timestamptz;
begin
  select value into v from public.app_flags where key = 'foundation_production_starts_at';
  if v is null or jsonb_typeof(v) <> 'string' then return null; end if;
  begin t := (v #>> '{}')::timestamptz; exception when others then return null; end;
  if t > now() then return t; end if;
  return null;
end $$;
revoke all on function public._foundation_release_at() from public, anon;

alter table public.handler_queue add column if not exists release_at timestamptz;
alter table public.submissions   add column if not exists release_at timestamptz;

-- A paid order placed before production starts waits. Its queue time and its turnaround clock
-- both start on the release date, so nothing looks late while it waits.
create or replace function public.trg_hold_foundation_submission()
returns trigger language plpgsql security definer set search_path = public as $$
declare v_release timestamptz := public._foundation_release_at();
begin
  if v_release is not null then
    new.release_at := v_release;
    new.turnaround_deadline := v_release + case when new.tier = 'premium' then interval '24 hours' else interval '48 hours' end;
  end if;
  return new;
end $$;
drop trigger if exists trg_hold_foundation_submission on public.submissions;
create trigger trg_hold_foundation_submission before insert on public.submissions
  for each row execute function public.trg_hold_foundation_submission();

create or replace function public.trg_hold_foundation_queue()
returns trigger language plpgsql security definer set search_path = public as $$
declare v_release timestamptz := public._foundation_release_at();
begin
  if v_release is not null then
    new.release_at := v_release;
    new.queued_at := v_release;
  end if;
  return new;
end $$;
drop trigger if exists trg_hold_foundation_queue on public.handler_queue;
create trigger trg_hold_foundation_queue before insert on public.handler_queue
  for each row execute function public.trg_hold_foundation_queue();

-- Handlers see released work only. Operations and the founder see the held queue too.
drop policy if exists "Handlers can read queue" on public.handler_queue;
create policy "Handlers can read queue" on public.handler_queue for select to authenticated using (
  public.has_role(auth.uid(), 'operations') or public.has_role(auth.uid(), 'founder')
  or (public.has_role(auth.uid(), 'handler') and (release_at is null or release_at <= now()))
);

drop policy if exists "Handlers and operations can read submissions" on public.submissions;
create policy "Handlers and operations can read submissions" on public.submissions for select to authenticated using (
  public.has_role(auth.uid(), 'operations') or public.has_role(auth.uid(), 'founder')
  or (public.has_role(auth.uid(), 'handler') and (release_at is null or release_at <= now()))
);

-- Nobody can claim a held order, even by calling the function directly.
create or replace function public.claim_submission(p_submission_id uuid)
returns void language plpgsql security definer set search_path = public as $$
begin
  if not (public.has_role(auth.uid(), 'handler') or public.has_role(auth.uid(), 'operations')) then
    raise exception 'Only Campus Handlers can claim submissions';
  end if;
  if not exists (select 1 from public.submissions where id = p_submission_id) then
    raise exception 'Submission not found';
  end if;
  if exists (select 1 from public.submissions where id = p_submission_id and release_at is not null and release_at > now()) then
    raise exception 'This order is queued and opens for review when production starts';
  end if;
  if exists (select 1 from public.handler_assignments where submission_id = p_submission_id and status = 'active') then
    raise exception 'This submission has already been claimed by another Handler';
  end if;
  insert into public.handler_assignments (handler_id, submission_id, assigned_at, status)
  values (auth.uid(), p_submission_id, now(), 'active');
  update public.handler_queue set handler_id = auth.uid(), picked_at = now() where submission_id = p_submission_id;
  update public.submissions set stage = 'assigned', assigned_at = now(), handler_id = auth.uid() where id = p_submission_id;
end $$;
grant execute on function public.claim_submission(uuid) to authenticated;

-- What the founder and operations see: how many paid orders are waiting, and until when.
create or replace function public.foundation_queue_summary()
returns table (held_orders bigint, next_release timestamptz, ordering_open boolean)
language plpgsql stable security definer set search_path = public as $$
begin
  if not public._can_flip_switches() then raise exception 'Not allowed'; end if;
  return query
  select (select count(*) from public.submissions s where s.release_at is not null and s.release_at > now() and s.stage = 'in_queue'),
         (select min(s.release_at) from public.submissions s where s.release_at is not null and s.release_at > now()),
         coalesce((select (value = 'true'::jsonb) from public.app_flags where key = 'foundation_ordering_enabled'), false);
end $$;
revoke all on function public.foundation_queue_summary() from public, anon;
grant execute on function public.foundation_queue_summary() to authenticated;

-- The member's own view of their order: queued orders say when production starts.
create or replace function public.my_foundation_queue_note(p_submission_id uuid)
returns timestamptz language sql stable security definer set search_path = public as $$
  select release_at from public.submissions
   where id = p_submission_id and user_id = auth.uid() and release_at is not null and release_at > now()
$$;
revoke all on function public.my_foundation_queue_note(uuid) from public, anon;
grant execute on function public.my_foundation_queue_note(uuid) to authenticated;
