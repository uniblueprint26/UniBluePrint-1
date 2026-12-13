-- Changes: adds admin_set_partner_contact(), admin_get_partner_contact(), admin_roster_logins() (all for the portal team only) and the public read bucket roster-media with team write policies. Destructive: no. Undo: drop the three functions, drop the four storage policies named roster-media below, and delete the bucket in the dashboard.
--
-- Needs 20261215000100_roster_tables.sql applied first.
--
-- Contact details stay private. The portal writes them through
-- admin_set_partner_contact() and members still read them only through the
-- existing get_lifestyle_partner_contact() RPC.

-- ── 1. Write a partner's contact details (team only) ─────────────────────────
create or replace function public.admin_set_partner_contact(
  _slug text,
  _email text default null,
  _phone text default null,
  _instagram text default null,
  _tiktok text default null,
  _website text default null
)
returns void
language plpgsql
security definer
set search_path = public
as $$
declare
  v_email     text := nullif(btrim(_email), '');
  v_phone     text := nullif(btrim(_phone), '');
  v_instagram text := nullif(regexp_replace(btrim(coalesce(_instagram, '')), '^@', ''), '');
  v_tiktok    text := nullif(regexp_replace(btrim(coalesce(_tiktok, '')), '^@', ''), '');
  v_website   text := nullif(btrim(_website), '');
begin
  if not public.roster_is_team(auth.uid()) then
    raise exception 'Not allowed' using errcode = '42501';
  end if;
  if _slug is null or _slug !~ '^[a-z0-9][a-z0-9-]{0,39}$' then
    raise exception 'Invalid partner id';
  end if;
  if v_email is not null and (char_length(v_email) > 200 or v_email !~ '^[^@\s]+@[^@\s]+\.[^@\s]+$') then
    raise exception 'That email address does not look right';
  end if;
  if v_website is not null and v_website !~* '^https?://' then
    raise exception 'The website must start with https://';
  end if;
  if char_length(coalesce(v_phone, '')) > 40
     or char_length(coalesce(v_instagram, '')) > 60
     or char_length(coalesce(v_tiktok, '')) > 60
     or char_length(coalesce(v_website, '')) > 200 then
    raise exception 'One of the contact values is too long';
  end if;

  -- The contact table points at partners.partner_slug, so the row must exist.
  insert into public.partners (name, partner_slug, active)
  values (
    coalesce((select rp.brand from public.roster_partners rp where rp.id = _slug), _slug),
    _slug,
    false
  )
  on conflict (partner_slug) do nothing;

  insert into public.lifestyle_partner_contact_details
    (partner_slug, email, phone, instagram_handle, tiktok_handle, website_url)
  values (_slug, v_email, v_phone, v_instagram, v_tiktok, v_website)
  on conflict (partner_slug) do update set
    email            = excluded.email,
    phone            = excluded.phone,
    instagram_handle = excluded.instagram_handle,
    tiktok_handle    = excluded.tiktok_handle,
    website_url      = excluded.website_url;

  -- Tell the app there is something to fetch.
  if v_email is not null or v_phone is not null or v_instagram is not null
     or v_tiktok is not null or v_website is not null then
    update public.roster_partners set has_contact = true
    where id = _slug and has_contact is distinct from true;
  end if;
end;
$$;

revoke all on function public.admin_set_partner_contact(text, text, text, text, text, text) from public, anon;
grant execute on function public.admin_set_partner_contact(text, text, text, text, text, text) to authenticated, service_role;

-- ── 2. Read a partner's contact details (team only), to fill the form ────────
create or replace function public.admin_get_partner_contact(_slug text)
returns table (
  email            text,
  phone            text,
  instagram_handle text,
  tiktok_handle    text,
  website_url      text
)
language plpgsql
stable
security definer
set search_path = public
as $$
begin
  if not public.roster_is_team(auth.uid()) then
    raise exception 'Not allowed' using errcode = '42501';
  end if;
  return query
    select cd.email, cd.phone, cd.instagram_handle, cd.tiktok_handle, cd.website_url
    from public.lifestyle_partner_contact_details cd
    where cd.partner_slug = _slug;
end;
$$;

revoke all on function public.admin_get_partner_contact(text) from public, anon;
grant execute on function public.admin_get_partner_contact(text) to authenticated, service_role;

-- ── 3. Every partner and coach with its login (team only) ────────────────────
-- One row per partners.partner_slug and per coach_profiles.coach_slug.
-- display_name is the partners.name, or the roster name for a coach (coach_profiles
-- has no name column, so a hard coded coach with no roster row has null here and
-- the portal fills the name from the app list). login_email is the account linked
-- through partner_users or coach_profiles.user_id, null when there is none.
create or replace function public.admin_roster_logins()
returns table (
  kind          text,
  slug          text,
  display_name  text,
  login_email   text,
  has_login     boolean,
  roster_status text
)
language plpgsql
stable
security definer
set search_path = public
as $$
begin
  if not public.roster_is_team(auth.uid()) then
    raise exception 'Not allowed' using errcode = '42501';
  end if;

  return query
    select 'partner'::text,
           p.partner_slug,
           p.name,
           l.email::text,
           l.email is not null,
           rp.status
    from public.partners p
    left join public.roster_partners rp on rp.id = p.partner_slug
    left join lateral (
      select u.email
      from public.partner_users pu
      join auth.users u on u.id = pu.user_id
      where pu.partner_id = p.id
      order by pu.created_at
      limit 1
    ) l on true
    where p.partner_slug is not null

    union all

    select 'coach'::text,
           cp.coach_slug,
           rc.name,
           u.email::text,
           u.email is not null,
           rc.status
    from public.coach_profiles cp
    left join public.roster_coaches rc on ('coach-' || rc.id) = cp.coach_slug
    left join auth.users u on u.id = cp.user_id
    where cp.coach_slug is not null;
end;
$$;

revoke all on function public.admin_roster_logins() from public, anon;
grant execute on function public.admin_roster_logins() to authenticated, service_role;

-- ── 3b. Find an account by email (edge function only) ────────────────────────
-- admin-create-login uses this to see whether an email already has an account.
-- Not callable by members: only the service role can run it.
create or replace function public.roster_user_id_by_email(_email text)
returns uuid
language sql
stable
security definer
set search_path = public
as $$
  select u.id from auth.users u where lower(u.email) = lower(_email) limit 1
$$;

revoke all on function public.roster_user_id_by_email(text) from public, anon, authenticated;
grant execute on function public.roster_user_id_by_email(text) to service_role;

-- ── 4. Storage: roster-media (logos, hero and gallery pictures) ──────────────
-- Public read, like the other image buckets. Only the team can write.
-- Path used by the portal: partners/<id>/<file> and coaches/<id>/<file>.
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values (
  'roster-media', 'roster-media', true, 6291456,
  array['image/jpeg', 'image/png', 'image/webp']
)
on conflict (id) do update set
  public = true,
  file_size_limit = excluded.file_size_limit,
  allowed_mime_types = excluded.allowed_mime_types;

drop policy if exists "roster-media: public read" on storage.objects;
create policy "roster-media: public read"
  on storage.objects for select to public
  using (bucket_id = 'roster-media');

drop policy if exists "roster-media: team insert" on storage.objects;
create policy "roster-media: team insert"
  on storage.objects for insert to authenticated
  with check (bucket_id = 'roster-media' and public.roster_is_team((select auth.uid())));

drop policy if exists "roster-media: team update" on storage.objects;
create policy "roster-media: team update"
  on storage.objects for update to authenticated
  using (bucket_id = 'roster-media' and public.roster_is_team((select auth.uid())));

drop policy if exists "roster-media: team delete" on storage.objects;
create policy "roster-media: team delete"
  on storage.objects for delete to authenticated
  using (bucket_id = 'roster-media' and public.roster_is_team((select auth.uid())));
