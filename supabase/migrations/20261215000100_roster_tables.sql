-- Changes: adds roster_partners and roster_coaches (partners and coaches the team adds or edits from the portal), their RLS, a helper to check portal roles, triggers that keep partners and coach_profiles in step, and roster_hidden_ids(). Destructive: no. Nothing existing is changed or dropped. Undo: drop the two tables and the functions named below.
--
-- Why: the member app, the website and the portal used to read the partner and
-- coach lists only from hard coded arrays, so adding or changing one needed a
-- new app build. These tables hold the extra and changed entries. The apps merge
-- them into the hard coded lists at run time (see app/src/lib/roster.js).
--
-- How rows are used
--  * A row whose id matches a hard coded partner (or coach id) OVERRIDES the
--    fields it sets. A null column means "not overridden". An empty string or
--    an empty array means "set to empty".
--  * A row that matches nothing is a new entry.
--  * status: live (full card), shell (coming soon), hidden (hides a hard coded
--    entry), draft (new entry not shown yet).
--  * Members and visitors read only live and shell rows. Hidden and draft rows
--    are readable by the team and by the entry's own login. Because a hidden
--    row has to hide a hard coded entry in the app, roster_hidden_ids() hands
--    out the ids of hidden rows (ids only, no content).
--  * created_by is not readable by anon or authenticated (column grants below),
--    so always select explicit columns from these two tables, never "*".
--
-- Needs: has_role(), partners, partner_users, coach_profiles (all exist).

-- ── 0. Helper: is the caller on the roster team? ─────────────────────────────
create or replace function public.roster_is_team(_uid uuid)
returns boolean
language sql
stable
security definer
set search_path = public
as $$
  select coalesce(_uid is not null and (
    public.has_role(_uid, 'founder')
    or public.has_role(_uid, 'operations')
    or public.has_role(_uid, 'co_director')
    or public.has_role(_uid, 'admin')
  ), false)
$$;

revoke all on function public.roster_is_team(uuid) from public, anon;
grant execute on function public.roster_is_team(uuid) to authenticated, service_role;

-- Does this login belong to the partner with this slug? Security definer so it
-- still works while the partners row is inactive (a draft entry).
create or replace function public.roster_owns_partner(_slug text, _uid uuid)
returns boolean
language sql
stable
security definer
set search_path = public
as $$
  select exists (
    select 1
    from public.partner_users pu
    join public.partners p on p.id = pu.partner_id
    where p.partner_slug = _slug and pu.user_id = _uid
  )
$$;

revoke all on function public.roster_owns_partner(text, uuid) from public, anon;
grant execute on function public.roster_owns_partner(text, uuid) to authenticated, service_role;

create or replace function public.roster_owns_coach(_id integer, _uid uuid)
returns boolean
language sql
stable
security definer
set search_path = public
as $$
  select exists (
    select 1 from public.coach_profiles cp
    where cp.coach_slug = 'coach-' || _id and cp.user_id = _uid
  )
$$;

revoke all on function public.roster_owns_coach(integer, uuid) from public, anon;
grant execute on function public.roster_owns_coach(integer, uuid) to authenticated, service_role;

-- ── 1. roster_partners ───────────────────────────────────────────────────────
create table if not exists public.roster_partners (
  id            text primary key check (id ~ '^[a-z0-9][a-z0-9-]{0,39}$'),
  brand         text not null check (char_length(brand) between 1 and 80),
  initials      text check (char_length(initials) <= 4),
  init_bg       text check (init_bg ~ '^#[0-9A-Fa-f]{6}$'),
  filter_key    text check (filter_key in ('fitness', 'beauty', 'fashion', 'food', 'services')),
  county        text check (char_length(county) <= 40),
  category      text check (char_length(category) <= 120),
  tagline       text check (char_length(tagline) <= 200),
  deal          text check (char_length(deal) <= 160),
  status        text not null default 'draft' check (status in ('live', 'shell', 'hidden', 'draft')),
  verified      boolean,
  credentials   text check (char_length(credentials) <= 300),
  description   text check (char_length(description) <= 2000),
  pricelist     jsonb check (pricelist is null or jsonb_typeof(pricelist) = 'array'),
  how_to_start  text check (char_length(how_to_start) <= 500),
  has_contact   boolean,
  logo_url      text check (logo_url is null or logo_url ~ '^https://'),
  hero_url      text check (hero_url is null or hero_url ~ '^https://'),
  gallery_urls  text[],
  sort_order    integer not null default 0,
  extra         jsonb not null default '{}'::jsonb check (jsonb_typeof(extra) = 'object'),
  created_by    uuid references auth.users(id) on delete set null,
  created_at    timestamptz not null default now(),
  updated_at    timestamptz not null default now()
);

comment on table public.roster_partners is
  'Lifestyle partners added or changed from the portal. id = partners.partner_slug. Same id as a hard coded partner overrides it. Select explicit columns, never *, because created_by is not readable by anon or authenticated.';

-- ── 2. roster_coaches ────────────────────────────────────────────────────────
-- New coaches start at 1000 so they never clash with the hard coded ids (1 to 99).
create sequence if not exists public.roster_coach_id_seq start with 1000 minvalue 1000;

create table if not exists public.roster_coaches (
  id            integer primary key default nextval('public.roster_coach_id_seq'),
  slug          text not null unique check (slug ~ '^[a-z0-9][a-z0-9-]{0,59}$'),
  name          text not null check (char_length(name) between 1 and 80),
  category      text check (char_length(category) <= 120),
  filter        text check (char_length(filter) <= 40),
  availability  text check (availability is null or availability in ('taking', 'nearly_full', 'none')),
  chips         text[],
  hero_url      text check (hero_url is null or hero_url ~ '^https://'),
  avatar_url    text check (avatar_url is null or avatar_url ~ '^https://'),
  gallery_urls  text[],
  tagline       text check (char_length(tagline) <= 200),
  location      text check (char_length(location) <= 80),
  from_price    text check (char_length(from_price) <= 60),
  services      text[],
  bio           text check (char_length(bio) <= 3000),
  pricelist     jsonb check (pricelist is null or jsonb_typeof(pricelist) = 'array'),
  verified      boolean,
  status        text not null default 'draft' check (status in ('live', 'hidden', 'draft')),
  sort_order    integer not null default 0,
  extra         jsonb not null default '{}'::jsonb check (jsonb_typeof(extra) = 'object'),
  created_by    uuid references auth.users(id) on delete set null,
  created_at    timestamptz not null default now(),
  updated_at    timestamptz not null default now()
);

alter sequence public.roster_coach_id_seq owned by public.roster_coaches.id;

comment on table public.roster_coaches is
  'Elevation coaches added or changed from the portal. id 1000 and up are new coaches. coach_profiles.coach_slug is coach-<id>. Same id as a hard coded coach overrides it. Select explicit columns, never *, because created_by is not readable by anon or authenticated.';

-- ── 3. updated_at ────────────────────────────────────────────────────────────
create or replace function public.roster_touch_updated_at()
returns trigger
language plpgsql
as $$
begin
  new.updated_at := now();
  return new;
end;
$$;

drop trigger if exists roster_partners_touch on public.roster_partners;
create trigger roster_partners_touch before update on public.roster_partners
  for each row execute function public.roster_touch_updated_at();

drop trigger if exists roster_coaches_touch on public.roster_coaches;
create trigger roster_coaches_touch before update on public.roster_coaches
  for each row execute function public.roster_touch_updated_at();

-- ── 4. Keep partners and coach_profiles in step ──────────────────────────────
-- The app's follow, verified tick and contact lookups all work from a partners
-- row (partner_slug) or a coach_profiles row (coach_slug). Creating the roster
-- row creates those too, so a new entry works everywhere without more steps.
-- A partners row is only active (readable by members) while the entry is live,
-- so a draft or coming soon name is never readable through the partners table.
create or replace function public.roster_partner_sync()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
  if tg_op = 'INSERT' then
    insert into public.partners (name, type, partner_slug, active, verified)
    values (new.brand, new.filter_key, new.id, new.status = 'live', coalesce(new.verified, false))
    on conflict (partner_slug) do nothing;

    -- Only fields the team actually set. An existing partners row keeps its name.
    update public.partners p set
      type     = coalesce(new.filter_key, p.type),
      verified = coalesce(new.verified, p.verified),
      logo_url = coalesce(new.logo_url, p.logo_url),
      active   = (new.status = 'live')
    where p.partner_slug = new.id;
  else
    update public.partners p set
      name     = case when new.brand is distinct from old.brand then new.brand else p.name end,
      type     = coalesce(new.filter_key, p.type),
      verified = coalesce(new.verified, p.verified),
      logo_url = coalesce(new.logo_url, p.logo_url),
      active   = case when new.status is distinct from old.status then new.status = 'live' else p.active end
    where p.partner_slug = new.id;
  end if;
  return new;
end;
$$;

revoke all on function public.roster_partner_sync() from public, anon, authenticated;

drop trigger if exists roster_partners_sync on public.roster_partners;
create trigger roster_partners_sync after insert or update on public.roster_partners
  for each row execute function public.roster_partner_sync();

create or replace function public.roster_coach_sync()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
  insert into public.coach_profiles (coach_slug)
  values ('coach-' || new.id)
  on conflict (coach_slug) do nothing;

  if new.verified is not null then
    update public.coach_profiles set verified = new.verified
    where coach_slug = 'coach-' || new.id;
  end if;
  return new;
end;
$$;

revoke all on function public.roster_coach_sync() from public, anon, authenticated;

drop trigger if exists roster_coaches_sync on public.roster_coaches;
create trigger roster_coaches_sync after insert or update on public.roster_coaches
  for each row execute function public.roster_coach_sync();

-- ── 5. Row level security and grants ─────────────────────────────────────────
alter table public.roster_partners enable row level security;
alter table public.roster_coaches enable row level security;

revoke all on public.roster_partners from public, anon, authenticated;
revoke all on public.roster_coaches from public, anon, authenticated;

-- Everyone may read live and shell rows, except created_by.
grant select (id, brand, initials, init_bg, filter_key, county, category, tagline, deal, status,
              verified, credentials, description, pricelist, how_to_start, has_contact,
              logo_url, hero_url, gallery_urls, sort_order, extra, created_at, updated_at)
  on public.roster_partners to anon, authenticated;
grant select (id, slug, name, category, filter, availability, chips, hero_url, avatar_url,
              gallery_urls, tagline, location, from_price, services, bio, pricelist, verified,
              status, sort_order, extra, created_at, updated_at)
  on public.roster_coaches to anon, authenticated;

-- The team writes through RLS policies. Writes carry created_by, which the team
-- may set but never read back.
grant insert, update, delete on public.roster_partners to authenticated;
grant insert, update, delete on public.roster_coaches to authenticated;
grant usage, select on sequence public.roster_coach_id_seq to authenticated;

drop policy if exists "roster_partners public read" on public.roster_partners;
create policy "roster_partners public read"
  on public.roster_partners for select to anon, authenticated
  using (status in ('live', 'shell'));

drop policy if exists "roster_partners team read" on public.roster_partners;
create policy "roster_partners team read"
  on public.roster_partners for select to authenticated
  using (public.roster_is_team((select auth.uid())));

drop policy if exists "roster_partners own read" on public.roster_partners;
create policy "roster_partners own read"
  on public.roster_partners for select to authenticated
  using (public.roster_owns_partner(roster_partners.id, (select auth.uid())));

drop policy if exists "roster_partners team insert" on public.roster_partners;
create policy "roster_partners team insert"
  on public.roster_partners for insert to authenticated
  with check (public.roster_is_team((select auth.uid())));

drop policy if exists "roster_partners team update" on public.roster_partners;
create policy "roster_partners team update"
  on public.roster_partners for update to authenticated
  using (public.roster_is_team((select auth.uid())))
  with check (public.roster_is_team((select auth.uid())));

drop policy if exists "roster_partners team delete" on public.roster_partners;
create policy "roster_partners team delete"
  on public.roster_partners for delete to authenticated
  using (public.roster_is_team((select auth.uid())));

drop policy if exists "roster_coaches public read" on public.roster_coaches;
create policy "roster_coaches public read"
  on public.roster_coaches for select to anon, authenticated
  using (status = 'live');

drop policy if exists "roster_coaches team read" on public.roster_coaches;
create policy "roster_coaches team read"
  on public.roster_coaches for select to authenticated
  using (public.roster_is_team((select auth.uid())));

drop policy if exists "roster_coaches own read" on public.roster_coaches;
create policy "roster_coaches own read"
  on public.roster_coaches for select to authenticated
  using (public.roster_owns_coach(roster_coaches.id, (select auth.uid())));

drop policy if exists "roster_coaches team insert" on public.roster_coaches;
create policy "roster_coaches team insert"
  on public.roster_coaches for insert to authenticated
  with check (public.roster_is_team((select auth.uid())));

drop policy if exists "roster_coaches team update" on public.roster_coaches;
create policy "roster_coaches team update"
  on public.roster_coaches for update to authenticated
  using (public.roster_is_team((select auth.uid())))
  with check (public.roster_is_team((select auth.uid())));

drop policy if exists "roster_coaches team delete" on public.roster_coaches;
create policy "roster_coaches team delete"
  on public.roster_coaches for delete to authenticated
  using (public.roster_is_team((select auth.uid())));

-- ── 6. Ids the team has hidden ───────────────────────────────────────────────
-- The apps call this to hide a hard coded entry. Ids only, nothing else.
create or replace function public.roster_hidden_ids()
returns table (kind text, id text)
language sql
stable
security definer
set search_path = public
as $$
  select 'partner'::text, rp.id from public.roster_partners rp where rp.status = 'hidden'
  union all
  select 'coach'::text, rc.id::text from public.roster_coaches rc where rc.status = 'hidden'
$$;

revoke all on function public.roster_hidden_ids() from public;
grant execute on function public.roster_hidden_ids() to anon, authenticated, service_role;
