-- Businesses can edit their own public profile from the Partner Portal.
-- The static listing in the app is the fallback; a field a partner fills in wins.
alter table public.partners
  add column if not exists display_name text,
  add column if not exists tagline      text,
  add column if not exists description  text,
  add column if not exists category     text,
  add column if not exists county       text,
  add column if not exists services     text[],
  add column if not exists pricelist    jsonb;

-- A partner may update their own listing (linked through partner_users).
drop policy if exists "partners_update_own_listing" on public.partners;
create policy "partners_update_own_listing" on public.partners
  for update to authenticated
  using (exists (select 1 from public.partner_users pu where pu.partner_id = partners.id and pu.user_id = (select auth.uid())))
  with check (exists (select 1 from public.partner_users pu where pu.partner_id = partners.id and pu.user_id = (select auth.uid())));

-- They can read their own row even when it is not live yet.
drop policy if exists "partners_read_own_listing" on public.partners;
create policy "partners_read_own_listing" on public.partners
  for select to authenticated
  using (exists (select 1 from public.partner_users pu where pu.partner_id = partners.id and pu.user_id = (select auth.uid())));

-- Only Operations and the founder can change identity, status or verification.
create or replace function public.guard_partner_self_edit()
returns trigger language plpgsql security definer set search_path to 'public' as $$
begin
  if not (public.has_role(auth.uid(), 'operations') or public.has_role(auth.uid(), 'founder') or public.has_role(auth.uid(), 'admin')) then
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
drop trigger if exists trg_guard_partner_self_edit on public.partners;
create trigger trg_guard_partner_self_edit before update on public.partners
  for each row execute function public.guard_partner_self_edit();

-- Logo uploads: a partner can write to their own folder in partner-logos.
create or replace function public.owns_partner_logo_path(_path text)
returns boolean language sql stable security definer set search_path to 'public' as $$
  select exists (
    select 1 from public.partners p join public.partner_users pu on pu.partner_id = p.id
    where pu.user_id = auth.uid() and p.partner_slug = (storage.foldername(_path))[1]
  )
$$;
drop policy if exists "partner-logos: own insert" on storage.objects;
create policy "partner-logos: own insert" on storage.objects for insert to authenticated
  with check (bucket_id = 'partner-logos' and public.owns_partner_logo_path(name));
drop policy if exists "partner-logos: own update" on storage.objects;
create policy "partner-logos: own update" on storage.objects for update to authenticated
  using (bucket_id = 'partner-logos' and public.owns_partner_logo_path(name));

-- Operations hears about it, same as coaches.
create or replace function public.notify_ops_on_partner_profile_change()
returns trigger language plpgsql security definer set search_path to 'public' as $$
begin
  if new.display_name is distinct from old.display_name or new.tagline is distinct from old.tagline
     or new.description is distinct from old.description or new.category is distinct from old.category
     or new.county is distinct from old.county or new.services is distinct from old.services
     or new.pricelist is distinct from old.pricelist or new.logo_url is distinct from old.logo_url then
    insert into public.notifications (user_id, category, title, message)
    select ur.user_id, 'partner_profile_updated', 'Partner profile updated',
           coalesce(new.partner_slug, 'A partner') || ' updated their public profile.'
    from public.user_roles ur where ur.role in ('founder', 'operations');
  end if;
  return new;
end; $$;
drop trigger if exists trg_notify_ops_partner_profile on public.partners;
create trigger trg_notify_ops_partner_profile after update on public.partners
  for each row execute function public.notify_ops_on_partner_profile_change();
