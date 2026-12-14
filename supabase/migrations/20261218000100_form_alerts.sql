-- Team alerts for new forms and applications.
-- Changes: when someone sends a form on the website (team application, partnership enquiry, general
-- question, business, university, handler, coach or ambassador form), every person on
-- public.form_alert_recipients gets a row in public.notifications. The existing push trigger
-- (trg_dispatch_push_for_notification) then sends a push to their phone, and the row shows in the app
-- notifications screen. It does not depend on the visitor's browser, so nothing is missed.
-- Adds: table form_alert_recipients, function _form_alert_send, trigger function trg_form_alert,
-- AFTER INSERT triggers on the form tables, and three functions to manage recipients (list, add, remove).
-- Destructive: no. The triggers swallow their own errors, so a failed alert can never block a form.
-- Undo: drop trigger trg_form_alert on each form table, then
--   drop function public.trg_form_alert(), public._form_alert_send(text,text,text,uuid),
--   public.list_form_alert_recipients(), public.add_form_alert_recipient(text), public.remove_form_alert_recipient(text);
--   drop table public.form_alert_recipients;
-- Idempotent: safe to run more than once.
-- Needs: 20261213100000_switchboard_and_foundation_queue.sql (_can_flip_switches), the push migration
--   20261012110000 (already live), and existing form tables. A table that does not exist is skipped.

-- 1. Who is told ------------------------------------------------------------------------------
create table if not exists public.form_alert_recipients (
  user_id    uuid primary key references auth.users(id) on delete cascade,
  note       text,
  created_at timestamptz not null default now()
);
alter table public.form_alert_recipients enable row level security;
revoke all on public.form_alert_recipients from anon, authenticated;

-- Start with the founder's own login. More people are added with add_form_alert_recipient().
insert into public.form_alert_recipients (user_id, note)
select u.id, 'Founder'
from auth.users u
where lower(u.email) = 'desmond@uniblueprint.ie'
on conflict (user_id) do nothing;

-- 2. Send an alert to everyone on the list ----------------------------------------------------
create or replace function public._form_alert_send(p_category text, p_title text, p_message text, p_entity_id uuid)
returns void
language plpgsql
security definer
set search_path = public
as $$
begin
  insert into public.notifications (user_id, category, title, message, related_entity_type, related_entity_id)
  select r.user_id, p_category, p_title, p_message, 'team_form', p_entity_id
  from public.form_alert_recipients r;
exception when others then
  null; -- an alert must never stop a form from being saved
end;
$$;
revoke all on function public._form_alert_send(text, text, text, uuid) from public, anon, authenticated;

-- 3. One trigger function for every form table ------------------------------------------------
create or replace function public.trg_form_alert()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
declare
  j        jsonb := to_jsonb(new);
  v_label  text;
  v_who    text;
  v_detail text;
begin
  v_label := case tg_table_name
    when 'team_applications'      then 'Team application'
    when 'partnership_enquiries'  then 'Partnership enquiry'
    when 'general_enquiries'      then 'General question'
    when 'business_enquiries'     then 'Business enquiry'
    when 'university_enquiries'   then 'University enquiry'
    when 'handler_applications'   then 'Handler application'
    when 'coach_applications'     then 'Coach application'
    when 'ambassador_applications' then 'Ambassador application'
    when 'contributor_submissions' then 'Contributor submission'
    else 'New form'
  end;
  v_who := left(coalesce(nullif(j->>'name', ''), nullif(j->>'contact_name', ''), nullif(j->>'full_name', ''),
                         nullif(j->>'organisation', ''), nullif(j->>'business_name', ''), 'Someone'), 80);
  v_detail := left(coalesce(nullif(j->>'role', ''), nullif(j->>'type', ''), nullif(j->>'subject', ''),
                            nullif(j->>'organisation', ''), ''), 80);
  perform public._form_alert_send(
    'team_form',
    'New ' || lower(v_label),
    v_who || case when v_detail <> '' then ' (' || v_detail || ')' else '' end,
    nullif(j->>'id', '')::uuid
  );
  return new;
exception when others then
  return new; -- never block the insert
end;
$$;
revoke all on function public.trg_form_alert() from public, anon, authenticated;

do $$
declare t text;
begin
  foreach t in array array[
    'team_applications', 'partnership_enquiries', 'general_enquiries', 'business_enquiries',
    'university_enquiries', 'handler_applications', 'coach_applications', 'ambassador_applications',
    'contributor_submissions'
  ] loop
    if to_regclass('public.' || t) is not null then
      execute format('drop trigger if exists trg_form_alert on public.%I', t);
      execute format('create trigger trg_form_alert after insert on public.%I for each row execute function public.trg_form_alert()', t);
    end if;
  end loop;
end $$;

-- 4. Managing the list (founder, co-director, admin, operations) -------------------------------
create or replace function public.list_form_alert_recipients()
returns table (email text, note text, added_at timestamptz)
language plpgsql stable security definer set search_path = public
as $$
begin
  if not public._can_flip_switches() then raise exception 'Not allowed'; end if;
  return query
    select u.email::text, r.note, r.created_at
    from public.form_alert_recipients r join auth.users u on u.id = r.user_id
    order by r.created_at;
end;
$$;

create or replace function public.add_form_alert_recipient(p_email text)
returns text
language plpgsql security definer set search_path = public
as $$
declare v_id uuid;
begin
  if not public._can_flip_switches() then raise exception 'Not allowed'; end if;
  select id into v_id from auth.users where lower(email) = lower(trim(p_email));
  if v_id is null then raise exception 'No login found for that email'; end if;
  insert into public.form_alert_recipients (user_id, note) values (v_id, 'Added by ' || coalesce((select email from auth.users where id = auth.uid()), 'team'))
  on conflict (user_id) do nothing;
  return 'Added';
end;
$$;

create or replace function public.remove_form_alert_recipient(p_email text)
returns text
language plpgsql security definer set search_path = public
as $$
begin
  if not public._can_flip_switches() then raise exception 'Not allowed'; end if;
  delete from public.form_alert_recipients r using auth.users u
  where u.id = r.user_id and lower(u.email) = lower(trim(p_email));
  return 'Removed';
end;
$$;

revoke all on function public.list_form_alert_recipients() from public, anon;
revoke all on function public.add_form_alert_recipient(text) from public, anon;
revoke all on function public.remove_form_alert_recipient(text) from public, anon;
grant execute on function public.list_form_alert_recipients() to authenticated;
grant execute on function public.add_form_alert_recipient(text) to authenticated;
grant execute on function public.remove_form_alert_recipient(text) to authenticated;
