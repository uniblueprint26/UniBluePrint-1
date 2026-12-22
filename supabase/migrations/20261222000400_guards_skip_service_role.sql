-- The partner and coach guards only restrict signed-in users. Server side work
-- (migrations, edge functions, the dashboard) has no signed-in user and is not blocked.
create or replace function public.guard_partner_self_edit()
returns trigger language plpgsql security definer set search_path to 'public' as $$
begin
  if auth.uid() is not null
     and not (public.has_role(auth.uid(), 'operations') or public.has_role(auth.uid(), 'founder') or public.has_role(auth.uid(), 'admin')) then
    new.id := old.id;
    new.name := old.name;
    new.type := old.type;
    new.partner_slug := old.partner_slug;
    new.active := old.active;
    new.verified := old.verified;
    new.contact_email := old.contact_email;
  end if;
  return new;
end; $$;

create or replace function public.guard_coach_profile_verified()
returns trigger language plpgsql security definer set search_path to 'public' as $$
declare is_ops boolean := public.has_role(auth.uid(), 'operations') or public.has_role(auth.uid(), 'founder');
begin
  if auth.uid() is not null and not is_ops then
    if new.verified is distinct from old.verified then new.verified := old.verified; end if;
    if new.user_id is distinct from old.user_id then new.user_id := old.user_id; end if;
    if new.coach_slug is distinct from old.coach_slug then new.coach_slug := old.coach_slug; end if;
  end if;
  return new;
end;
$$;

update public.partners set active = true where partner_slug = 'joinorbits';
