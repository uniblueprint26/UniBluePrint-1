-- Partner discount codes with a member QR pass, partner scan, and door check-in
-- for Priority tickets. HELD. Do not apply until Apple approves the app.
-- Needs 20261119120000_priority_ticketing.sql applied first.

-- ── Partner offer codes ─────────────────────────────────────────────────────
create table if not exists public.partner_offer_codes (
  id         uuid primary key default gen_random_uuid(),
  partner_id uuid not null references public.partners(id) on delete cascade,
  code       text not null unique,
  label      text not null check (char_length(label) between 2 and 80),
  kind       text not null check (kind in ('percent', 'amount', 'freebie')),
  value      int  not null default 0 check (value between 0 and 100000),
  starts_on  date not null default current_date,
  ends_on    date,
  max_uses   int check (max_uses is null or max_uses between 1 and 100000),
  per_member int not null default 1 check (per_member between 1 and 20),
  pro_only   boolean not null default true,
  active     boolean not null default true,
  created_at timestamptz not null default now(),
  check (kind <> 'percent' or value between 1 and 100),
  check (ends_on is null or ends_on >= starts_on)
);
create index if not exists partner_offer_codes_partner on public.partner_offer_codes (partner_id, active);

-- One row each time a member opens an offer to use it. The token is what the
-- QR carries. It lasts 10 minutes and works once.
create table if not exists public.partner_code_claims (
  id         uuid primary key default gen_random_uuid(),
  code_id    uuid not null references public.partner_offer_codes(id) on delete cascade,
  member_id  uuid not null references auth.users(id) on delete cascade,
  token      text not null unique,
  created_at timestamptz not null default now(),
  expires_at timestamptz not null default now() + interval '10 minutes',
  used_at    timestamptz,
  used_by    uuid references auth.users(id) on delete set null
);
create index if not exists partner_code_claims_member on public.partner_code_claims (member_id, created_at desc);
create index if not exists partner_code_claims_code on public.partner_code_claims (code_id, used_at);

alter table public.partner_offer_codes enable row level security;
alter table public.partner_code_claims enable row level security;

drop policy if exists "Partner staff read own codes" on public.partner_offer_codes;
create policy "Partner staff read own codes" on public.partner_offer_codes
  for select to authenticated using (exists (
    select 1 from public.partner_users pu where pu.partner_id = partner_offer_codes.partner_id and pu.user_id = (select auth.uid())));
drop policy if exists "Members read live codes" on public.partner_offer_codes;
create policy "Members read live codes" on public.partner_offer_codes
  for select to authenticated using (active and starts_on <= current_date and (ends_on is null or ends_on >= current_date));
drop policy if exists "Members read own claims" on public.partner_code_claims;
create policy "Members read own claims" on public.partner_code_claims
  for select to authenticated using (member_id = (select auth.uid()));
drop policy if exists "Partner staff read claims of their codes" on public.partner_code_claims;
create policy "Partner staff read claims of their codes" on public.partner_code_claims
  for select to authenticated using (exists (
    select 1 from public.partner_offer_codes c join public.partner_users pu on pu.partner_id = c.partner_id
    where c.id = partner_code_claims.code_id and pu.user_id = (select auth.uid())));

-- A partner makes a code. Staff of that partner only.
create or replace function public.partner_create_offer_code(
  _partner uuid, _label text, _kind text, _value int, _ends_on date default null,
  _max_uses int default null, _pro_only boolean default true
) returns public.partner_offer_codes
language plpgsql security definer set search_path = public as $$
declare _row public.partner_offer_codes; _try int := 0; _chars text := 'ABCDEFGHJKMNPQRSTUVWXYZ23456789'; _c text;
begin
  if not exists (select 1 from public.partner_users pu where pu.partner_id = _partner and pu.user_id = auth.uid()) then
    raise exception 'not your business';
  end if;
  loop
    _c := 'UBP-' || (select string_agg(substr(_chars, 1 + floor(random() * length(_chars))::int, 1), '') from generate_series(1, 5));
    begin
      insert into public.partner_offer_codes (partner_id, code, label, kind, value, ends_on, max_uses, pro_only)
      values (_partner, _c, left(_label, 80), _kind, coalesce(_value, 0), _ends_on, _max_uses, coalesce(_pro_only, true))
      returning * into _row;
      return _row;
    exception when unique_violation then
      _try := _try + 1;
      if _try > 8 then raise exception 'could not make a code, try again'; end if;
    end;
  end loop;
end $$;
revoke all on function public.partner_create_offer_code(uuid, text, text, int, date, int, boolean) from public;
grant execute on function public.partner_create_offer_code(uuid, text, text, int, date, int, boolean) to authenticated;

create or replace function public.partner_set_offer_active(_id uuid, _active boolean)
returns void language plpgsql security definer set search_path = public as $$
begin
  update public.partner_offer_codes c set active = _active
   where c.id = _id and exists (select 1 from public.partner_users pu where pu.partner_id = c.partner_id and pu.user_id = auth.uid());
  if not found then raise exception 'not your code'; end if;
end $$;
revoke all on function public.partner_set_offer_active(uuid, boolean) from public;
grant execute on function public.partner_set_offer_active(uuid, boolean) to authenticated;

-- A member opens an offer to use it and gets a pass token.
create or replace function public.claim_partner_offer(_code_id uuid)
returns table (token text, expires_at timestamptz, requires_pro boolean)
language plpgsql security definer set search_path = public as $$
declare _c public.partner_offer_codes; _me uuid := auth.uid(); _t text; _exp timestamptz; _used int;
begin
  if _me is null then raise exception 'sign in first'; end if;
  select * into _c from public.partner_offer_codes where id = _code_id and active
    and starts_on <= current_date and (ends_on is null or ends_on >= current_date);
  if _c.id is null then raise exception 'this offer has ended'; end if;
  if _c.pro_only and not public.user_has_active_pro(_me) then
    return query select null::text, null::timestamptz, true; return;
  end if;
  select count(*) into _used from public.partner_code_claims where code_id = _c.id and used_at is not null;
  if _c.max_uses is not null and _used >= _c.max_uses then raise exception 'this offer is fully claimed'; end if;
  select count(*) into _used from public.partner_code_claims where code_id = _c.id and member_id = _me and used_at is not null;
  if _used >= _c.per_member then raise exception 'you have already used this offer'; end if;
  -- reuse a live unused pass so opening twice does not stack passes
  select p.token, p.expires_at into _t, _exp from public.partner_code_claims p
   where p.code_id = _c.id and p.member_id = _me and p.used_at is null and p.expires_at > now() order by p.created_at desc limit 1;
  if _t is null then
    _t := upper(substr(replace(gen_random_uuid()::text, '-', ''), 1, 10));
    _exp := now() + interval '10 minutes';
    insert into public.partner_code_claims (code_id, member_id, token, expires_at) values (_c.id, _me, _t, _exp);
  end if;
  return query select _t, _exp, false;
end $$;
revoke all on function public.claim_partner_offer(uuid) from public;
grant execute on function public.claim_partner_offer(uuid) to authenticated;

-- A partner scans or types a member pass. Marks it used and shows who it is.
create or replace function public.partner_redeem_pass(_token text)
returns table (result text, offer_label text, kind text, value int, member_name text, member_photo text, used_at timestamptz)
language plpgsql security definer set search_path = public as $$
declare _p public.partner_code_claims; _c public.partner_offer_codes; _name text; _photo text;
begin
  select * into _p from public.partner_code_claims where token = upper(trim(_token)) for update;
  if _p.id is null then return query select 'unknown'::text, null::text, null::text, null::int, null::text, null::text, null::timestamptz; return; end if;
  select * into _c from public.partner_offer_codes where id = _p.code_id;
  if not exists (select 1 from public.partner_users pu where pu.partner_id = _c.partner_id and pu.user_id = auth.uid()) then
    return query select 'unknown'::text, null::text, null::text, null::int, null::text, null::text, null::timestamptz; return;
  end if;
  select pr.full_name, pr.avatar_url into _name, _photo from public.profiles pr where pr.id = _p.member_id;
  if _p.used_at is not null then
    return query select 'already_used'::text, _c.label, _c.kind, _c.value, _name, _photo, _p.used_at; return;
  end if;
  if _p.expires_at <= now() then
    return query select 'expired'::text, _c.label, _c.kind, _c.value, _name, _photo, null::timestamptz; return;
  end if;
  update public.partner_code_claims set used_at = now(), used_by = auth.uid() where id = _p.id;
  return query select 'ok'::text, _c.label, _c.kind, _c.value, _name, _photo, now();
end $$;
revoke all on function public.partner_redeem_pass(text) from public;
grant execute on function public.partner_redeem_pass(text) to authenticated;

-- Simple numbers for the partner screen.
create or replace function public.get_partner_code_stats(_partner uuid)
returns table (code_id uuid, label text, code text, active boolean, claimed bigint, redeemed bigint)
language sql stable security definer set search_path = public as $$
  select c.id, c.label, c.code, c.active,
         (select count(*) from public.partner_code_claims k where k.code_id = c.id),
         (select count(*) from public.partner_code_claims k where k.code_id = c.id and k.used_at is not null)
  from public.partner_offer_codes c
  where c.partner_id = _partner
    and exists (select 1 from public.partner_users pu where pu.partner_id = _partner and pu.user_id = auth.uid())
  order by c.created_at desc;
$$;
revoke all on function public.get_partner_code_stats(uuid) from public;
grant execute on function public.get_partner_code_stats(uuid) to authenticated;

-- ── Door check-in for Priority tickets ──────────────────────────────────────
create table if not exists public.priority_event_staff (
  event_id uuid not null references public.priority_events(id) on delete cascade,
  user_id  uuid not null references auth.users(id) on delete cascade,
  primary key (event_id, user_id)
);
alter table public.priority_event_staff enable row level security;
drop policy if exists "Staff read own door rows" on public.priority_event_staff;
create policy "Staff read own door rows" on public.priority_event_staff
  for select to authenticated using (user_id = (select auth.uid()));
drop policy if exists "Ops manage door staff" on public.priority_event_staff;
create policy "Ops manage door staff" on public.priority_event_staff
  for all to authenticated
  using (public.has_role(auth.uid(), 'operations') or public.has_role(auth.uid(), 'outreach'))
  with check (public.has_role(auth.uid(), 'operations') or public.has_role(auth.uid(), 'outreach'));

-- Scan a ticket at the door. Only door staff for that event, or operations and
-- outreach. A ticket works once.
create or replace function public.priority_check_in(_code text)
returns table (result text, event_title text, tier_label text, used_at timestamptz)
language plpgsql security definer set search_path = public as $$
declare _t public.priority_tickets; _title text; _tier text; _ok boolean;
begin
  select * into _t from public.priority_tickets where code = upper(trim(_code)) for update;
  if _t.id is null then return query select 'unknown'::text, null::text, null::text, null::timestamptz; return; end if;
  _ok := public.has_role(auth.uid(), 'operations') or public.has_role(auth.uid(), 'outreach')
      or exists (select 1 from public.priority_event_staff s where s.event_id = _t.event_id and s.user_id = auth.uid());
  if not _ok then return query select 'unknown'::text, null::text, null::text, null::timestamptz; return; end if;
  select e.title into _title from public.priority_events e where e.id = _t.event_id;
  select tt.label into _tier from public.priority_orders o join public.priority_ticket_tiers tt on tt.id = o.tier_id where o.id = _t.order_id;
  if _t.status = 'void' then return query select 'void'::text, _title, _tier, null::timestamptz; return; end if;
  if _t.status = 'used' then return query select 'already_used'::text, _title, _tier, _t.used_at; return; end if;
  update public.priority_tickets set status = 'used', used_at = now() where id = _t.id;
  return query select 'ok'::text, _title, _tier, now();
end $$;
revoke all on function public.priority_check_in(text) from public;
grant execute on function public.priority_check_in(text) to authenticated;

-- Is this person door staff for anything? Lets the app show the Scan button.
create or replace function public.am_i_door_staff()
returns boolean language sql stable security definer set search_path = public as $$
  select public.has_role(auth.uid(), 'operations') or public.has_role(auth.uid(), 'outreach')
      or exists (select 1 from public.priority_event_staff s where s.user_id = auth.uid());
$$;
revoke all on function public.am_i_door_staff() from public;
grant execute on function public.am_i_door_staff() to authenticated;
