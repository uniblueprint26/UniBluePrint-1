-- Portals: live task tracking. Tasks carry a type (kind), a phase, a source and an extension count.
-- Team numbers are counted from these tasks, so adding or moving a task updates the numbers live.
-- The system adds its own tasks for each team (source = 'system') and keeps them in step with the real tables.

alter table public.team_tasks
  add column if not exists kind text,
  add column if not exists phase text,
  add column if not exists source text not null default 'manual',
  add column if not exists source_ref text,
  add column if not exists extended_count integer not null default 0;

create unique index if not exists team_tasks_source_ref_uq on public.team_tasks (team, source_ref) where source_ref is not null;
create index if not exists team_tasks_team_status_idx on public.team_tasks (team, status);

-- Members of a team can read that team's tasks directly. This is what lets the portal update live.
drop policy if exists team_tasks_select_members on public.team_tasks;
create policy team_tasks_select_members on public.team_tasks for select to authenticated
  using (public._is_team_member_or_admin(team));

do $$ begin
  if not exists (select 1 from pg_publication_tables where pubname = 'supabase_realtime' and schemaname = 'public' and tablename = 'team_tasks') then
    alter publication supabase_realtime add table public.team_tasks;
  end if;
end $$;

drop function if exists public.list_team_tasks_with_avatar(text);
create function public.list_team_tasks_with_avatar(_team text)
returns table(id uuid, team text, title text, description text, status text, batch_label text, target_date date, assigned_to uuid, assignee_name text, created_by uuid, created_by_name text, created_at timestamptz, updated_at timestamptz, assignee_avatar_url text, created_by_avatar_url text, kind text, phase text, source text, extended_count integer)
language plpgsql stable security definer set search_path to 'public' as $$
begin
  if not public._is_team_member_or_admin(_team) then raise exception 'not authorized'; end if;
  return query
  select t.id, t.team, t.title, t.description, t.status, t.batch_label, t.target_date, t.assigned_to,
    coalesce(ap.full_name, au.email::text, 'Unassigned'),
    t.created_by, coalesce(cp.full_name, cu.email::text, 'Unknown'),
    t.created_at, t.updated_at, ap.avatar_url, cp.avatar_url,
    t.kind, t.phase, t.source, t.extended_count
  from public.team_tasks t
  left join public.profiles ap on ap.id = t.assigned_to
  left join auth.users au on au.id = t.assigned_to
  left join public.profiles cp on cp.id = t.created_by
  left join auth.users cu on cu.id = t.created_by
  where t.team = _team
  order by (t.status = 'done'), t.target_date asc nulls last, t.created_at desc;
end; $$;
revoke all on function public.list_team_tasks_with_avatar(text) from public, anon;
grant execute on function public.list_team_tasks_with_avatar(text) to authenticated;

create or replace function public.portal_create_task(
  _team text, _title text, _kind text default null, _phase text default null, _status text default 'todo',
  _description text default null, _target_date date default null, _assigned_to uuid default null)
returns uuid language plpgsql security definer set search_path to 'public' as $$
declare v_id uuid;
begin
  if not public._is_team_member_or_admin(_team) then raise exception 'not authorized'; end if;
  if _title is null or length(trim(_title)) = 0 then raise exception 'title is required'; end if;
  if _status not in ('todo','in_progress','done') then raise exception 'invalid status'; end if;
  insert into public.team_tasks (team, title, description, status, kind, phase, target_date, assigned_to, created_by)
  values (_team, trim(_title), nullif(trim(coalesce(_description,'')),''), _status, nullif(_kind,'general'), _phase, _target_date, _assigned_to, auth.uid())
  returning id into v_id;
  return v_id;
end; $$;

create or replace function public.portal_update_task(
  _id uuid, _title text default null, _description text default null,
  _target_date date default null, _clear_target_date boolean default false,
  _assigned_to uuid default null, _clear_assigned boolean default false,
  _phase text default null, _status text default null, _extended boolean default false)
returns void language plpgsql security definer set search_path to 'public' as $$
declare v_team text;
begin
  select team into v_team from public.team_tasks where id = _id;
  if v_team is null then raise exception 'task not found'; end if;
  if not public._is_team_member_or_admin(v_team) then raise exception 'not authorized'; end if;
  if _status is not null and _status not in ('todo','in_progress','done') then raise exception 'invalid status'; end if;
  update public.team_tasks set
    title = coalesce(nullif(trim(coalesce(_title,'')),''), title),
    description = case when _description is null then description else nullif(trim(_description),'') end,
    target_date = case when _clear_target_date then null else coalesce(_target_date, target_date) end,
    assigned_to = case when _clear_assigned then null else coalesce(_assigned_to, assigned_to) end,
    phase = coalesce(_phase, phase),
    status = coalesce(_status, status),
    extended_count = extended_count + case when _extended then 1 else 0 end,
    updated_at = now()
  where id = _id;
end; $$;

revoke all on function public.portal_create_task(text,text,text,text,text,text,date,uuid) from public, anon;
revoke all on function public.portal_update_task(uuid,text,text,date,boolean,uuid,boolean,text,text,boolean) from public, anon;
grant execute on function public.portal_create_task(text,text,text,text,text,text,date,uuid) to authenticated;
grant execute on function public.portal_update_task(uuid,text,text,date,boolean,uuid,boolean,text,text,boolean) to authenticated;

-- Recurring tasks for particular roles. The system makes one per person per week or month.
create table if not exists public.portal_task_templates (
  id uuid primary key default gen_random_uuid(),
  hub text not null,
  role_match text not null default '%',
  title text not null,
  kind text,
  first_phase text,
  cadence text not null check (cadence in ('weekly','monthly')),
  due_dow integer check (due_dow between 1 and 7),
  due_dom integer check (due_dom between 1 and 28),
  active boolean not null default true
);
alter table public.portal_task_templates enable row level security;

insert into public.portal_task_templates (hub, role_match, title, kind, first_phase, cadence, due_dow, due_dom) values
  ('finance','Finance Lead','Send the monthly finance report to the founder','report','Draft','monthly',null,5),
  ('finance','Finance Lead','Bring one new offer or pricing idea','pricing_idea','Idea','monthly',null,15),
  ('finance','%','Log this week''s receipts and invoices','receipt','To log','weekly',5,null),
  ('legal','Compliance Lead','Weekly compliance check','compliance','To check','weekly',5,null),
  ('legal','Legal Lead','Review the terms and privacy pages','policy','Draft','monthly',null,10),
  ('tech','Platform and Development Lead','Weekly release and store check','release','Planned','weekly',4,null),
  ('tech','Strategy and Technology Lead','Triage the ideas inbox','triage','New','weekly',1,null),
  ('tech','Technology and Development Lead','Review the advisor findings','bug','Reported','weekly',1,null),
  ('marketing','Creative and Marketing Lead','Plan this week''s shoots and moodboards','shoot','Idea','weekly',1,null),
  ('marketing','Content and Social Lead','Set the content calendar for the week','content','Idea','weekly',1,null),
  ('marketing','Feature Specialist%','Review the featured pins','campaign','Planning','weekly',3,null),
  ('outreach','Commercial Outreach Lead','Review the partner pipeline','partner','Spotted','weekly',1,null),
  ('outreach','Community Outreach Lead%','Log the creators reached out to this week','creator','Spotted','weekly',5,null),
  ('operations','%','Plan this week''s announcements','announcement','Draft','weekly',1,null),
  ('operations','%','Check handler shift cover for next week','shift','Needs cover','weekly',5,null);

-- Seeded launch tasks for the founder.
insert into public.team_tasks (team, title, status, phase, kind, target_date, created_by, source, source_ref)
select 'founder', x.title, 'todo', 'Open', 'launch', date '2026-12-26', ur.user_id, 'system', x.ref
from (values
  ('Press Publish in Google Play','launch:play'),
  ('Switch the website to launch day','launch:web'),
  ('Finish store listings and Data Safety','launch:stores'),
  ('Release on the App Store when Apple accepts','launch:apple')
) as x(title, ref)
cross join lateral (select user_id from public.user_roles where role::text = 'founder' order by user_id limit 1) ur
on conflict (team, source_ref) where source_ref is not null do nothing;

-- The system sweep. Adds tasks from the real tables and closes them when the real thing is done.
create or replace function public.portal_system_sweep() returns integer
language plpgsql security definer set search_path to 'public' as $$
declare v_sys uuid; v_n integer := 0; v_c integer; v_week date := date_trunc('week', current_date)::date; v_month date := date_trunc('month', current_date)::date;
begin
  select user_id into v_sys from public.user_roles where role::text = 'founder' order by user_id limit 1;
  if v_sys is null then return 0; end if;

  -- Tech: new ideas to triage
  insert into public.team_tasks (team, title, description, status, phase, kind, target_date, created_by, source, source_ref)
  select 'tech', 'Triage idea: ' || left(ti.title, 80), left(coalesce(ti.description,''), 300), 'todo', 'New', 'triage', ti.created_at::date + 3, v_sys, 'system', 'idea:' || ti.id
  from public.tech_ideas ti where ti.status = 'new'
  on conflict (team, source_ref) where source_ref is not null do nothing;
  get diagnostics v_c = row_count; v_n := v_n + v_c;
  update public.team_tasks t set status = 'done', phase = 'Triaged', updated_at = now()
  where t.team = 'tech' and t.source = 'system' and t.source_ref like 'idea:%' and t.status <> 'done'
    and not exists (select 1 from public.tech_ideas ti where 'idea:' || ti.id = t.source_ref and ti.status = 'new');

  -- Finance: money requests waiting
  insert into public.team_tasks (team, title, status, phase, kind, target_date, created_by, source, source_ref)
  select 'finance', 'Decide money request: ' || left(coalesce(m.reason,'No reason given'), 70), 'todo', 'Waiting', 'money_decision', m.requested_at::date + 2, v_sys, 'system', 'money:' || m.id
  from public.money_requests m where m.status = 'pending'
  on conflict (team, source_ref) where source_ref is not null do nothing;
  get diagnostics v_c = row_count; v_n := v_n + v_c;
  update public.team_tasks t set status = 'done', phase = 'Decided', updated_at = now()
  where t.team = 'finance' and t.source = 'system' and t.source_ref like 'money:%' and t.status <> 'done'
    and not exists (select 1 from public.money_requests m where 'money:' || m.id = t.source_ref and m.status = 'pending');

  -- Legal: GDPR requests and contracts sent but not signed
  insert into public.team_tasks (team, title, status, phase, kind, target_date, created_by, source, source_ref)
  select 'legal', 'GDPR ' || replace(g.request_type,'_',' ') || ' request', 'todo', 'Received', 'gdpr', coalesce(g.due_at::date, g.requested_at::date + 30), v_sys, 'system', 'gdpr:' || g.id
  from public.gdpr_requests g where g.status in ('pending','in_progress')
  on conflict (team, source_ref) where source_ref is not null do nothing;
  get diagnostics v_c = row_count; v_n := v_n + v_c;
  update public.team_tasks t set status = 'done', phase = 'Closed', updated_at = now()
  where t.team = 'legal' and t.source = 'system' and t.source_ref like 'gdpr:%' and t.status <> 'done'
    and not exists (select 1 from public.gdpr_requests g where 'gdpr:' || g.id = t.source_ref and g.status in ('pending','in_progress'));

  insert into public.team_tasks (team, title, status, phase, kind, target_date, created_by, source, source_ref)
  select 'legal', 'Chase contract: ' || left(c.contract_name, 70), 'in_progress', 'Sent', 'contract', current_date, v_sys, 'system', 'contract:' || c.id
  from public.legal_contracts c where c.status = 'sent' and c.sent_at < now() - interval '7 days'
  on conflict (team, source_ref) where source_ref is not null do nothing;
  get diagnostics v_c = row_count; v_n := v_n + v_c;
  update public.team_tasks t set status = 'done', phase = 'Signed', updated_at = now()
  where t.team = 'legal' and t.source = 'system' and t.source_ref like 'contract:%' and t.status <> 'done'
    and not exists (select 1 from public.legal_contracts c where 'contract:' || c.id = t.source_ref and c.status = 'sent');

  -- Outreach: contacted a week ago and no answer
  insert into public.team_tasks (team, title, status, phase, kind, target_date, created_by, source, source_ref)
  select 'outreach', 'Follow up with ' || left(o.entity_name, 70), 'todo', 'To do', 'follow_up', current_date, v_sys, 'system', 'contact:' || o.id
  from public.outreach_contacts o where o.status = 'contacted' and o.contacted_at < now() - interval '7 days'
  on conflict (team, source_ref) where source_ref is not null do nothing;
  get diagnostics v_c = row_count; v_n := v_n + v_c;
  update public.team_tasks t set status = 'done', phase = 'Done', updated_at = now()
  where t.team = 'outreach' and t.source = 'system' and t.source_ref like 'contact:%' and t.status <> 'done'
    and not exists (select 1 from public.outreach_contacts o where 'contact:' || o.id = t.source_ref and o.status = 'contacted');

  -- Operations: tickets nobody has claimed for two hours
  insert into public.team_tasks (team, title, status, phase, kind, target_date, created_by, source, source_ref)
  select 'operations', 'Unclaimed ticket waiting since ' || to_char(q.queued_at, 'DD Mon HH24:MI'), 'todo', 'Unclaimed', 'ticket', current_date, v_sys, 'system', 'ticket:' || q.id
  from public.handler_queue q where q.picked_at is null and q.queued_at < now() - interval '2 hours'
  on conflict (team, source_ref) where source_ref is not null do nothing;
  get diagnostics v_c = row_count; v_n := v_n + v_c;
  update public.team_tasks t set status = 'done', phase = 'Resolved', updated_at = now()
  where t.team = 'operations' and t.source = 'system' and t.source_ref like 'ticket:%' and t.status <> 'done'
    and not exists (select 1 from public.handler_queue q where 'ticket:' || q.id = t.source_ref and q.picked_at is null);

  -- Operations to Tech: requests raised in Operations appear in Tech, and close both ways
  insert into public.team_tasks (team, title, description, status, phase, kind, target_date, created_by, source, source_ref)
  select 'tech', 'From Operations: ' || o.title, o.description, 'todo', 'Raised', 'ops_request', o.target_date, o.created_by, 'system', 'ops:' || o.id
  from public.team_tasks o where o.team = 'operations' and o.kind = 'tech_request'
  on conflict (team, source_ref) where source_ref is not null do nothing;
  get diagnostics v_c = row_count; v_n := v_n + v_c;
  update public.team_tasks o set status = 'done', phase = 'Fixed', updated_at = now()
  from public.team_tasks m where m.team = 'tech' and m.source_ref = 'ops:' || o.id and m.status = 'done' and o.status <> 'done';
  update public.team_tasks o set status = 'in_progress', phase = 'With tech', updated_at = now()
  from public.team_tasks m where m.team = 'tech' and m.source_ref = 'ops:' || o.id and m.status = 'in_progress' and o.status = 'todo';

  -- Recurring tasks by role, one per person per week or month
  insert into public.team_tasks (team, title, status, phase, kind, target_date, assigned_to, created_by, source, source_ref)
  select tp.hub, tp.title, 'todo', tp.first_phase, tp.kind,
    case when tp.cadence = 'weekly' then v_week + (tp.due_dow - 1) else v_month + (tp.due_dom - 1) end,
    ur.user_id, v_sys, 'system',
    'tpl:' || tp.id || ':' || ur.user_id || ':' || case when tp.cadence = 'weekly' then v_week::text else v_month::text end
  from public.portal_task_templates tp
  join public.user_roles ur on ur.role::text = tp.hub and coalesce(ur.role_title, '') ilike tp.role_match
  join auth.users u on u.id = ur.user_id and (u.banned_until is null or u.banned_until < now())
  where tp.active
  on conflict (team, source_ref) where source_ref is not null do nothing;
  get diagnostics v_c = row_count; v_n := v_n + v_c;

  return v_n;
end; $$;
revoke all on function public.portal_system_sweep() from public, anon, authenticated;

create or replace function public.portal_sweep_trigger() returns trigger
language plpgsql security definer set search_path to 'public' as $$
begin perform public.portal_system_sweep(); return null; end; $$;
revoke all on function public.portal_sweep_trigger() from public, anon, authenticated;

drop trigger if exists portal_sweep_tech_ideas on public.tech_ideas;
create trigger portal_sweep_tech_ideas after insert or update on public.tech_ideas for each statement execute function public.portal_sweep_trigger();
drop trigger if exists portal_sweep_money on public.money_requests;
create trigger portal_sweep_money after insert or update on public.money_requests for each statement execute function public.portal_sweep_trigger();
drop trigger if exists portal_sweep_gdpr on public.gdpr_requests;
create trigger portal_sweep_gdpr after insert or update on public.gdpr_requests for each statement execute function public.portal_sweep_trigger();
drop trigger if exists portal_sweep_contracts on public.legal_contracts;
create trigger portal_sweep_contracts after insert or update on public.legal_contracts for each statement execute function public.portal_sweep_trigger();
drop trigger if exists portal_sweep_outreach on public.outreach_contacts;
create trigger portal_sweep_outreach after insert or update on public.outreach_contacts for each statement execute function public.portal_sweep_trigger();

-- A request raised in Operations for Tech reaches Tech straight away, and the sweep keeps both in step.
create or replace function public.portal_ops_mirror_trigger() returns trigger
language plpgsql security definer set search_path to 'public' as $$
begin
  if new.team = 'operations' and new.kind = 'tech_request' then
    insert into public.team_tasks (team, title, description, status, phase, kind, target_date, created_by, source, source_ref)
    values ('tech', 'From Operations: ' || new.title, new.description, 'todo', 'Raised', 'ops_request', new.target_date, new.created_by, 'system', 'ops:' || new.id)
    on conflict (team, source_ref) where source_ref is not null do nothing;
  end if;
  return null;
end; $$;
revoke all on function public.portal_ops_mirror_trigger() from public, anon, authenticated;
drop trigger if exists portal_ops_mirror on public.team_tasks;
create trigger portal_ops_mirror after insert on public.team_tasks for each row execute function public.portal_ops_mirror_trigger();

select cron.unschedule('portal-system-sweep') where exists (select 1 from cron.job where jobname = 'portal-system-sweep');
select cron.schedule('portal-system-sweep', '*/15 * * * *', 'select public.portal_system_sweep()');
