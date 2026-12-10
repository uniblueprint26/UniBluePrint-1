-- Banned demo and QA accounts must not appear in a team list.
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
  join auth.users u on u.id = ur.user_id
  left join public.profiles p on p.id = ur.user_id
  where ur.role::text = p_hub
    and (u.banned_until is null or u.banned_until < now())
  order by ur.is_lead desc, coalesce(p.full_name, '');
end; $$;
