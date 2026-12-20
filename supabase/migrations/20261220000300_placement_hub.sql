-- Placement hub: one small document per placement student.
-- HELD. Do not apply until Apple approves. Apply after 20261220000200.
--
-- Each student keeps their hub (online days, projects, tasks, evidence, skills,
-- learning, teach-backs, Friday check-ins, principles) as one json document.
-- The app saves it on the phone first and syncs it here when this is on.
--
-- Nothing reads the table directly. Everything goes through the functions
-- below, so each person only gets what they should:
--   the student: everything of their own
--   their buddy: online days, hours, tasks, projects, teach-backs (no notes, no settings)
--   a team leader: their team, without private settings or personal principles
--   founder and operations: everyone, without private settings
-- Support settings ("ways of working") are never shared with anyone.

create table if not exists public.placement_state (
  user_id uuid primary key references auth.users(id) on delete cascade,
  team text not null default '' check (team in ('', 'outreach', 'marketing', 'finance', 'tech', 'legal')),
  is_lead boolean not null default false,
  buddy_user_id uuid references auth.users(id) on delete set null,
  data jsonb not null default '{}'::jsonb,
  updated_at timestamptz not null default now(),
  check (buddy_user_id is distinct from user_id)
);
alter table public.placement_state enable row level security;
-- No policies on purpose: the table is closed. Use the functions.

create or replace function public.placement_my_state()
returns table (user_id uuid, team text, is_lead boolean, buddy_user_id uuid, data jsonb, updated_at timestamptz)
language sql stable security definer set search_path = public as $$
  select s.user_id, s.team, s.is_lead, s.buddy_user_id, s.data, s.updated_at
  from public.placement_state s where s.user_id = auth.uid();
$$;
revoke all on function public.placement_my_state() from public;
grant execute on function public.placement_my_state() to authenticated;

-- Save my own document. Only the data changes. Team, lead and buddy are set by staff.
create or replace function public.placement_save(_data jsonb)
returns void
language plpgsql security definer set search_path = public as $$
begin
  if auth.uid() is null then raise exception 'not signed in'; end if;
  if jsonb_typeof(_data) is distinct from 'object' then raise exception 'bad data'; end if;
  if octet_length(_data::text) > 1500000 then raise exception 'too big'; end if;
  update public.placement_state set data = _data, updated_at = now() where user_id = auth.uid();
end;
$$;
revoke all on function public.placement_save(jsonb) from public;
grant execute on function public.placement_save(jsonb) to authenticated;

-- Who I can see. Strips private parts for everyone but the owner.
create or replace function public.placement_team_states()
returns table (user_id uuid, name text, team text, is_lead boolean, buddy_user_id uuid, data jsonb, updated_at timestamptz)
language plpgsql stable security definer set search_path = public as $$
declare
  me uuid := auth.uid();
  staff boolean := public.has_role(auth.uid(), 'founder') or public.has_role(auth.uid(), 'operations');
  my_team text;
  my_lead boolean;
  my_buddy uuid;
begin
  if me is null then return; end if;
  select s.team, s.is_lead, s.buddy_user_id into my_team, my_lead, my_buddy from public.placement_state s where s.user_id = me;
  return query
  select s.user_id, coalesce(p.full_name, 'Student'), s.team, s.is_lead, s.buddy_user_id,
    case
      when s.user_id = me then s.data
      when staff or (my_lead and my_team <> '' and s.team = my_team) then (s.data - 'settings' - 'principles' - 'kudos')
      else jsonb_strip_nulls(jsonb_build_object(
        'v', 1,
        'online', s.data -> 'online', 'logs', s.data -> 'logs', 'tasks', s.data -> 'tasks',
        'projects', s.data -> 'projects', 'teach', s.data -> 'teach', 'profile', s.data -> 'profile'))
    end,
    s.updated_at
  from public.placement_state s
  left join public.profiles p on p.id = s.user_id
  where s.user_id = me
     or staff
     or (my_lead and my_team <> '' and s.team = my_team)
     or s.user_id = my_buddy
     or s.buddy_user_id = me
  order by s.team, p.full_name;
end;
$$;
revoke all on function public.placement_team_states() from public;
grant execute on function public.placement_team_states() to authenticated;

-- Staff add or change a student: team, leader and buddy.
create or replace function public.placement_assign(_user uuid, _team text, _lead boolean default false, _buddy uuid default null)
returns void
language plpgsql security definer set search_path = public as $$
begin
  if not (public.has_role(auth.uid(), 'founder') or public.has_role(auth.uid(), 'operations')) then
    raise exception 'not allowed';
  end if;
  insert into public.placement_state (user_id, team, is_lead, buddy_user_id)
  values (_user, coalesce(_team, ''), coalesce(_lead, false), _buddy)
  on conflict (user_id) do update set team = excluded.team, is_lead = excluded.is_lead, buddy_user_id = excluded.buddy_user_id;
  -- pair them both ways
  if _buddy is not null then
    update public.placement_state set buddy_user_id = _user where user_id = _buddy and buddy_user_id is null;
  end if;
end;
$$;
revoke all on function public.placement_assign(uuid, text, boolean, uuid) from public;
grant execute on function public.placement_assign(uuid, text, boolean, uuid) to authenticated;
