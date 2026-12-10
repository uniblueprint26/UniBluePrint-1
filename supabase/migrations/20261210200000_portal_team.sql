-- Portal team layer: who reports to whom, football position numbers (visible to the whole team),
-- and nicknames and traits (visible and editable by team leaders and the founder only).

alter table public.user_roles add column if not exists reports_to uuid references auth.users(id) on delete set null;
alter table public.user_roles add column if not exists position_number int check (position_number between 1 and 99);

-- Nicknames and traits. Restricted table: leaders of that team and the founder or admin only.
-- Nobody else can read it, including the person the notes are about.
create table if not exists public.portal_member_notes (
  hub text not null,
  member_id uuid not null references auth.users(id) on delete cascade,
  nickname text,
  traits text[] not null default '{}',
  updated_by uuid references auth.users(id) on delete set null,
  updated_at timestamptz not null default now(),
  primary key (hub, member_id)
);
alter table public.portal_member_notes enable row level security;

drop policy if exists portal_notes_select on public.portal_member_notes;
drop policy if exists portal_notes_insert on public.portal_member_notes;
drop policy if exists portal_notes_update on public.portal_member_notes;
drop policy if exists portal_notes_delete on public.portal_member_notes;
create policy portal_notes_select on public.portal_member_notes for select to authenticated
  using (public._is_team_lead_or_admin(hub) and member_id <> auth.uid());
create policy portal_notes_insert on public.portal_member_notes for insert to authenticated
  with check (public._is_team_lead_or_admin(hub) and member_id <> auth.uid());
create policy portal_notes_update on public.portal_member_notes for update to authenticated
  using (public._is_team_lead_or_admin(hub) and member_id <> auth.uid())
  with check (public._is_team_lead_or_admin(hub) and member_id <> auth.uid());
create policy portal_notes_delete on public.portal_member_notes for delete to authenticated
  using (public._is_team_lead_or_admin(hub));

-- The team list for a hub. Position numbers are included (everyone on the team can see them).
-- Nicknames and traits are NOT here.
create or replace function public.portal_team(p_hub text)
returns table (user_id uuid, full_name text, avatar_url text, role_title text, is_lead boolean, position_number int, reports_to uuid)
language plpgsql stable security definer set search_path to 'public' as $$
begin
  if not public._is_team_member_or_admin(p_hub) then
    raise exception 'not authorized';
  end if;
  return query
  select ur.user_id, p.full_name, p.avatar_url, ur.role_title, ur.is_lead, ur.position_number, ur.reports_to
  from public.user_roles ur
  left join public.profiles p on p.id = ur.user_id
  where ur.role::text = p_hub
  order by ur.is_lead desc, coalesce(p.full_name, '');
end; $$;

create or replace function public.portal_set_position(p_hub text, p_member uuid, p_position int)
returns void language plpgsql security definer set search_path to 'public' as $$
begin
  if not public._is_team_lead_or_admin(p_hub) then raise exception 'not authorized'; end if;
  update public.user_roles set position_number = p_position where role::text = p_hub and user_id = p_member;
end; $$;

-- p_reports_to null clears it. Leaders can only point people at themselves or clear them,
-- the founder or admin can point anyone at anyone.
create or replace function public.portal_set_reports_to(p_hub text, p_member uuid, p_reports_to uuid)
returns void language plpgsql security definer set search_path to 'public' as $$
declare v_is_admin boolean;
begin
  if not public._is_team_lead_or_admin(p_hub) then raise exception 'not authorized'; end if;
  v_is_admin := exists (select 1 from public.user_roles where user_id = auth.uid() and role::text in ('founder','admin','co_director'));
  if p_reports_to is not null and p_reports_to <> auth.uid() and not v_is_admin then
    raise exception 'leaders can only add people to their own team';
  end if;
  update public.user_roles set reports_to = p_reports_to
   where role::text = p_hub and user_id = p_member and (is_lead = false or v_is_admin);
end; $$;

-- A leader sets the role name everyone under them carries.
create or replace function public.portal_set_team_role_name(p_hub text, p_title text)
returns integer language plpgsql security definer set search_path to 'public' as $$
declare n integer;
begin
  if not public._is_team_lead_or_admin(p_hub) then raise exception 'not authorized'; end if;
  update public.user_roles set role_title = nullif(trim(p_title), '')
   where role::text = p_hub and reports_to = auth.uid() and is_lead = false;
  get diagnostics n = row_count;
  return n;
end; $$;

revoke all on function public.portal_team(text) from public;
revoke all on function public.portal_set_position(text, uuid, int) from public;
revoke all on function public.portal_set_reports_to(text, uuid, uuid) from public;
revoke all on function public.portal_set_team_role_name(text, text) from public;
grant execute on function public.portal_team(text) to authenticated;
grant execute on function public.portal_set_position(text, uuid, int) to authenticated;
grant execute on function public.portal_set_reports_to(text, uuid, uuid) to authenticated;
grant execute on function public.portal_set_team_role_name(text, text) to authenticated;
revoke all on public.portal_member_notes from anon;
