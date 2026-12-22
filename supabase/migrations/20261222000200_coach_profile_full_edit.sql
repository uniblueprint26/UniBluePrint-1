-- Coaches can edit their whole public profile from the Elevation Studio.
-- The static listing in the app stays as the fallback; any field a coach
-- fills in here wins. Null means "use the listing".
alter table public.coach_profiles
  add column if not exists display_name text,
  add column if not exists category     text,
  add column if not exists title        text,
  add column if not exists tagline      text,
  add column if not exists location     text,
  add column if not exists from_price   text,
  add column if not exists quote        text,
  add column if not exists pricing_note text,
  add column if not exists services     text[],
  add column if not exists package      text[],
  add column if not exists pricelist    jsonb;

-- A coach may edit their own row, but never who the row belongs to or its slug.
create or replace function public.guard_coach_profile_verified()
returns trigger language plpgsql security definer set search_path to 'public' as $$
declare is_ops boolean := public.has_role(auth.uid(), 'operations') or public.has_role(auth.uid(), 'founder');
begin
  if not is_ops then
    if new.verified is distinct from old.verified then new.verified := old.verified; end if;
    if new.user_id is distinct from old.user_id then new.user_id := old.user_id; end if;
    if new.coach_slug is distinct from old.coach_slug then new.coach_slug := old.coach_slug; end if;
  end if;
  return new;
end;
$$;

-- Tell Operations about any visible profile change, not only bio and photo.
create or replace function public.notify_ops_on_coach_profile_change()
returns trigger language plpgsql security definer set search_path to 'public' as $$
begin
  if tg_op = 'INSERT'
     or new.bio is distinct from old.bio
     or new.photo_url is distinct from old.photo_url
     or new.display_name is distinct from old.display_name
     or new.category is distinct from old.category
     or new.title is distinct from old.title
     or new.tagline is distinct from old.tagline
     or new.location is distinct from old.location
     or new.from_price is distinct from old.from_price
     or new.quote is distinct from old.quote
     or new.pricing_note is distinct from old.pricing_note
     or new.services is distinct from old.services
     or new.package is distinct from old.package
     or new.pricelist is distinct from old.pricelist then
    insert into public.notifications (user_id, category, title, message)
    select ur.user_id, 'coach_profile_updated', 'Coach profile updated',
           coalesce(new.coach_slug, 'A coach') || ' updated their public profile.'
    from public.user_roles ur where ur.role in ('founder', 'operations');
  end if;
  return new;
end; $$;
