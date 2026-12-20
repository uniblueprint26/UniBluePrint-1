-- Coach toolkit: packages, exercise library, programmes, check-ins and a real
-- booking system (weekly availability, time off, slots, double-booking guard).
-- HELD. Do not apply until Apple approves the app. Every table has row level
-- security. Members only write through the functions at the bottom.

-- ── Packages ────────────────────────────────────────────────────────────────
create table if not exists public.coach_packages (
  id          uuid primary key default gen_random_uuid(),
  coach_id    uuid not null references auth.users(id) on delete cascade,
  title       text not null check (char_length(title) between 2 and 80),
  blurb       text check (char_length(blurb) <= 400),
  sessions    int  not null default 1 check (sessions between 1 and 60),
  session_minutes int not null default 30 check (session_minutes between 10 and 180),
  price_cents int  not null default 0 check (price_cents between 0 and 500000),
  valid_days  int  check (valid_days between 1 and 365),
  includes    text[] not null default '{}',
  perks       text[] not null default '{}',
  active      boolean not null default true,
  sort        int not null default 0,
  created_at  timestamptz not null default now()
);
create index if not exists coach_packages_coach on public.coach_packages (coach_id, active, sort);

-- ── Exercise library (the coach's own) ──────────────────────────────────────
create table if not exists public.coach_exercises (
  id        uuid primary key default gen_random_uuid(),
  coach_id  uuid not null references auth.users(id) on delete cascade,
  title     text not null check (char_length(title) between 2 and 80),
  how_to    text check (char_length(how_to) <= 1200),
  category  text check (char_length(category) <= 40),
  minutes   int check (minutes between 1 and 240),
  video_url text check (video_url is null or video_url ~* '^https://'),
  created_at timestamptz not null default now()
);
create index if not exists coach_exercises_coach on public.coach_exercises (coach_id, created_at desc);

-- ── Programmes: a plan a coach sets for one client ──────────────────────────
create table if not exists public.coach_programmes (
  id        uuid primary key default gen_random_uuid(),
  coach_id  uuid not null references auth.users(id) on delete cascade,
  client_id uuid not null references auth.users(id) on delete cascade,
  title     text not null check (char_length(title) between 2 and 80),
  note      text check (char_length(note) <= 800),
  status    text not null default 'active' check (status in ('active', 'paused', 'done')),
  starts_on date not null default current_date,
  created_at timestamptz not null default now()
);
create index if not exists coach_programmes_client on public.coach_programmes (client_id, status);
create index if not exists coach_programmes_coach on public.coach_programmes (coach_id, status);

-- Items copy the exercise text, so a client can read them without reading the
-- coach's library and editing the library never changes a set plan.
create table if not exists public.coach_programme_items (
  id           uuid primary key default gen_random_uuid(),
  programme_id uuid not null references public.coach_programmes(id) on delete cascade,
  position     int not null default 0,
  day_label    text check (char_length(day_label) <= 20),
  title        text not null check (char_length(title) between 2 and 80),
  how_to       text check (char_length(how_to) <= 1200),
  minutes      int check (minutes between 1 and 240),
  video_url    text check (video_url is null or video_url ~* '^https://'),
  done_at      timestamptz
);
create index if not exists coach_programme_items_prog on public.coach_programme_items (programme_id, position);

-- ── Check-ins ───────────────────────────────────────────────────────────────
create table if not exists public.coach_checkins (
  id          uuid primary key default gen_random_uuid(),
  coach_id    uuid not null references auth.users(id) on delete cascade,
  client_id   uuid not null references auth.users(id) on delete cascade,
  programme_id uuid references public.coach_programmes(id) on delete set null,
  prompt      text not null check (char_length(prompt) between 2 and 400),
  cadence     text not null default 'once' check (cadence in ('once', 'weekly')),
  due_at      timestamptz not null default now(),
  status      text not null default 'open' check (status in ('open', 'answered', 'closed')),
  mood        smallint check (mood between 1 and 5),
  answer      text check (char_length(answer) <= 1200),
  answered_at timestamptz,
  coach_reply text check (char_length(coach_reply) <= 800),
  replied_at  timestamptz,
  created_at  timestamptz not null default now()
);
create index if not exists coach_checkins_client on public.coach_checkins (client_id, status, due_at);
create index if not exists coach_checkins_coach on public.coach_checkins (coach_id, status, due_at);

-- ── Availability and time off ───────────────────────────────────────────────
create table if not exists public.coach_availability (
  id           uuid primary key default gen_random_uuid(),
  coach_id     uuid not null references auth.users(id) on delete cascade,
  weekday      smallint not null check (weekday between 0 and 6), -- 0 = Sunday
  start_time   time not null,
  end_time     time not null,
  slot_minutes int  not null default 30 check (slot_minutes between 15 and 120),
  call_kind    text not null default 'video' check (call_kind in ('video', 'phone', 'in_person')),
  meeting_link text check (meeting_link is null or meeting_link ~* '^https://'),
  check (end_time > start_time)
);
create index if not exists coach_availability_coach on public.coach_availability (coach_id, weekday);

create table if not exists public.coach_time_off (
  id       uuid primary key default gen_random_uuid(),
  coach_id uuid not null references auth.users(id) on delete cascade,
  day      date not null,
  note     text check (char_length(note) <= 80),
  unique (coach_id, day)
);

-- ── Bookings get a real time ────────────────────────────────────────────────
alter table public.coach_bookings add column if not exists starts_at timestamptz;
alter table public.coach_bookings add column if not exists ends_at timestamptz;
alter table public.coach_bookings add column if not exists call_kind text;
alter table public.coach_bookings add column if not exists meeting_link text;
alter table public.coach_bookings add column if not exists package_id uuid references public.coach_packages(id) on delete set null;

-- Nobody can book the same coach at the same time twice.
create unique index if not exists coach_bookings_no_double
  on public.coach_bookings (coach_slug, starts_at)
  where starts_at is not null and status in ('pending_payment', 'requested', 'confirmed');

-- ── Row level security ──────────────────────────────────────────────────────
alter table public.coach_packages        enable row level security;
alter table public.coach_exercises       enable row level security;
alter table public.coach_programmes      enable row level security;
alter table public.coach_programme_items enable row level security;
alter table public.coach_checkins        enable row level security;
alter table public.coach_availability    enable row level security;
alter table public.coach_time_off        enable row level security;

drop policy if exists "Members read active packages" on public.coach_packages;
create policy "Members read active packages" on public.coach_packages
  for select to authenticated using (active or coach_id = (select auth.uid()));
drop policy if exists "Coaches manage own packages" on public.coach_packages;
create policy "Coaches manage own packages" on public.coach_packages
  for all to authenticated
  using (coach_id = (select auth.uid()) and exists (select 1 from public.coach_profiles cp where cp.user_id = (select auth.uid())))
  with check (coach_id = (select auth.uid()) and exists (select 1 from public.coach_profiles cp where cp.user_id = (select auth.uid())));

drop policy if exists "Coaches manage own exercises" on public.coach_exercises;
create policy "Coaches manage own exercises" on public.coach_exercises
  for all to authenticated
  using (coach_id = (select auth.uid()))
  with check (coach_id = (select auth.uid()) and exists (select 1 from public.coach_profiles cp where cp.user_id = (select auth.uid())));

drop policy if exists "Coach and client read programme" on public.coach_programmes;
create policy "Coach and client read programme" on public.coach_programmes
  for select to authenticated using (coach_id = (select auth.uid()) or client_id = (select auth.uid()));
drop policy if exists "Coaches write own programmes" on public.coach_programmes;
create policy "Coaches write own programmes" on public.coach_programmes
  for all to authenticated
  using (coach_id = (select auth.uid()))
  with check (coach_id = (select auth.uid()) and exists (select 1 from public.coach_profiles cp where cp.user_id = (select auth.uid())));

drop policy if exists "Coach and client read items" on public.coach_programme_items;
create policy "Coach and client read items" on public.coach_programme_items
  for select to authenticated using (exists (
    select 1 from public.coach_programmes p where p.id = programme_id
      and (p.coach_id = (select auth.uid()) or p.client_id = (select auth.uid()))));
drop policy if exists "Coaches write items" on public.coach_programme_items;
create policy "Coaches write items" on public.coach_programme_items
  for all to authenticated
  using (exists (select 1 from public.coach_programmes p where p.id = programme_id and p.coach_id = (select auth.uid())))
  with check (exists (select 1 from public.coach_programmes p where p.id = programme_id and p.coach_id = (select auth.uid())));

drop policy if exists "Coach and client read checkins" on public.coach_checkins;
create policy "Coach and client read checkins" on public.coach_checkins
  for select to authenticated using (coach_id = (select auth.uid()) or client_id = (select auth.uid()));
drop policy if exists "Coaches write own checkins" on public.coach_checkins;
create policy "Coaches write own checkins" on public.coach_checkins
  for all to authenticated
  using (coach_id = (select auth.uid()))
  with check (coach_id = (select auth.uid()) and exists (select 1 from public.coach_profiles cp where cp.user_id = (select auth.uid())));

drop policy if exists "Anyone signed in reads availability" on public.coach_availability;
create policy "Anyone signed in reads availability" on public.coach_availability
  for select to authenticated using (true);
drop policy if exists "Coaches manage own availability" on public.coach_availability;
create policy "Coaches manage own availability" on public.coach_availability
  for all to authenticated
  using (coach_id = (select auth.uid()))
  with check (coach_id = (select auth.uid()) and exists (select 1 from public.coach_profiles cp where cp.user_id = (select auth.uid())));

drop policy if exists "Coaches manage own time off" on public.coach_time_off;
create policy "Coaches manage own time off" on public.coach_time_off
  for all to authenticated
  using (coach_id = (select auth.uid()))
  with check (coach_id = (select auth.uid()));

-- ── Functions ───────────────────────────────────────────────────────────────

-- Open slots for one coach between two dates, in Irish time. A slot is open if
-- it sits inside a weekly window, is in the future, the day is not time off and
-- no live booking already holds it.
create or replace function public.get_coach_slots(_coach_slug text, _from date, _to date)
returns table (starts_at timestamptz, ends_at timestamptz, call_kind text, slot_minutes int)
language sql stable security definer set search_path = public as $$
  with coach as (
    select user_id from public.coach_profiles where coach_slug = _coach_slug
  ),
  days as (
    select d::date as day from generate_series(_from, least(_to, _from + 31), interval '1 day') d
  ),
  windows as (
    select dd.day, a.start_time, a.end_time, a.slot_minutes, a.call_kind
    from days dd
    join coach c on true
    join public.coach_availability a on a.coach_id = c.user_id and a.weekday = extract(dow from dd.day)::smallint
    where not exists (select 1 from public.coach_time_off t where t.coach_id = c.user_id and t.day = dd.day)
  ),
  slots as (
    select
      ((w.day + w.start_time + (g * w.slot_minutes) * interval '1 minute') at time zone 'Europe/Dublin') as s,
      w.slot_minutes, w.call_kind, w.day, w.end_time, w.start_time, g
    from windows w
    cross join lateral generate_series(0, ((extract(epoch from (w.end_time - w.start_time)) / 60)::int / w.slot_minutes) - 1) g
  )
  select s, s + (slot_minutes * interval '1 minute'), call_kind, slot_minutes
  from slots
  where s > now() + interval '2 hours'
    and not exists (
      select 1 from public.coach_bookings b
      where b.coach_slug = _coach_slug and b.starts_at = slots.s
        and b.status in ('pending_payment', 'requested', 'confirmed')
    )
  order by s;
$$;
revoke all on function public.get_coach_slots(text, date, date) from public;
grant execute on function public.get_coach_slots(text, date, date) to authenticated;

-- Book one open slot. Pro only, same as before. The unique index is the final
-- guard against two people taking the same slot at once.
create or replace function public.book_coach_slot(
  _coach_slug text, _starts_at timestamptz, _package_id uuid default null, _message text default null
) returns uuid
language plpgsql security definer set search_path = public as $$
declare
  _me uuid := auth.uid();
  _coach record;
  _slot record;
  _pkg public.coach_packages%rowtype;
  _id uuid;
begin
  if _me is null then raise exception 'sign in first'; end if;
  if not public.user_has_active_pro(_me) then raise exception 'pro only'; end if;
  select cp.user_id, cp.coach_slug, coalesce(p.full_name, 'Coach') as name
    into _coach
  from public.coach_profiles cp
  left join public.profiles p on p.id = cp.user_id
  where cp.coach_slug = _coach_slug;
  if _coach.user_id is null then raise exception 'unknown coach'; end if;
  if _coach.user_id = _me then raise exception 'you cannot book yourself'; end if;

  select * into _slot from public.get_coach_slots(_coach_slug, (_starts_at at time zone 'Europe/Dublin')::date, (_starts_at at time zone 'Europe/Dublin')::date) s
  where s.starts_at = _starts_at;
  if _slot.starts_at is null then raise exception 'that time is no longer free'; end if;

  if _package_id is not null then
    select * into _pkg from public.coach_packages where id = _package_id and coach_id = _coach.user_id and active;
    if _pkg.id is null then raise exception 'unknown package'; end if;
  end if;

  insert into public.coach_bookings
    (user_id, coach_slug, coach_name, slot_date, slot_label, message, status,
     pricelist_item, amount_cents, paid, starts_at, ends_at, call_kind, package_id)
  values
    (_me, _coach_slug, _coach.name, (_starts_at at time zone 'Europe/Dublin')::date,
     to_char(_starts_at at time zone 'Europe/Dublin', 'FMHH12:MI AM'),
     left(_message, 600), 'requested',
     _pkg.title, _pkg.price_cents, false, _slot.starts_at, _slot.ends_at, _slot.call_kind, _pkg.id)
  returning id into _id;
  return _id;
exception when unique_violation then
  raise exception 'that time is no longer free';
end $$;
revoke all on function public.book_coach_slot(text, timestamptz, uuid, text) from public;
grant execute on function public.book_coach_slot(text, timestamptz, uuid, text) to authenticated;

-- Coach answers a booking and adds the call link. Only the matching coach.
create or replace function public.coach_answer_booking(_booking uuid, _accept boolean, _meeting_link text default null)
returns void language plpgsql security definer set search_path = public as $$
begin
  update public.coach_bookings b
     set status = case when _accept then 'confirmed' else 'declined' end,
         meeting_link = case when _accept then coalesce(nullif(_meeting_link, ''), (select a.meeting_link from public.coach_availability a where a.coach_id = auth.uid() and a.meeting_link is not null limit 1)) else null end
   where b.id = _booking
     and b.status = 'requested'
     and exists (select 1 from public.coach_profiles cp where cp.coach_slug = b.coach_slug and cp.user_id = auth.uid())
     and (_meeting_link is null or _meeting_link = '' or _meeting_link ~* '^https://');
  if not found then raise exception 'could not update that booking'; end if;
end $$;
revoke all on function public.coach_answer_booking(uuid, boolean, text) from public;
grant execute on function public.coach_answer_booking(uuid, boolean, text) to authenticated;

-- A client ticks an exercise on or off. Nothing else about the plan can change.
create or replace function public.complete_programme_item(_item uuid, _done boolean)
returns void language plpgsql security definer set search_path = public as $$
begin
  update public.coach_programme_items i
     set done_at = case when _done then now() else null end
   where i.id = _item
     and exists (select 1 from public.coach_programmes p where p.id = i.programme_id and p.client_id = auth.uid() and p.status = 'active');
  if not found then raise exception 'could not update that exercise'; end if;
end $$;
revoke all on function public.complete_programme_item(uuid, boolean) from public;
grant execute on function public.complete_programme_item(uuid, boolean) to authenticated;

-- A client answers a check-in. Weekly ones queue the next one for next week.
create or replace function public.answer_checkin(_id uuid, _mood smallint, _answer text)
returns void language plpgsql security definer set search_path = public as $$
declare _c public.coach_checkins%rowtype;
begin
  select * into _c from public.coach_checkins where id = _id and client_id = auth.uid() and status = 'open' for update;
  if _c.id is null then raise exception 'that check-in is not open'; end if;
  update public.coach_checkins
     set status = 'answered', mood = _mood, answer = left(_answer, 1200), answered_at = now()
   where id = _id;
  if _c.cadence = 'weekly' then
    insert into public.coach_checkins (coach_id, client_id, programme_id, prompt, cadence, due_at)
    values (_c.coach_id, _c.client_id, _c.programme_id, _c.prompt, 'weekly', greatest(_c.due_at, now()) + interval '7 days');
  end if;
end $$;
revoke all on function public.answer_checkin(uuid, smallint, text) from public;
grant execute on function public.answer_checkin(uuid, smallint, text) to authenticated;

-- A coach replies to an answered check-in.
create or replace function public.reply_checkin(_id uuid, _reply text)
returns void language plpgsql security definer set search_path = public as $$
begin
  update public.coach_checkins
     set coach_reply = left(_reply, 800), replied_at = now(), status = 'closed'
   where id = _id and coach_id = auth.uid() and status = 'answered';
  if not found then raise exception 'could not reply to that check-in'; end if;
end $$;
revoke all on function public.reply_checkin(uuid, text) from public;
grant execute on function public.reply_checkin(uuid, text) to authenticated;

-- A coach's clients: anyone with a booking, programme or check-in with them.
create or replace function public.get_my_coach_clients()
returns table (client_id uuid, display_name text, last_seen timestamptz, sessions bigint)
language sql stable security definer set search_path = public as $$
  with mine as (select cp.user_id, cp.coach_slug from public.coach_profiles cp where cp.user_id = auth.uid()),
  ids as (
    select b.user_id as cid, b.created_at as at from public.coach_bookings b join mine m on m.coach_slug = b.coach_slug
    union all select p.client_id, p.created_at from public.coach_programmes p where p.coach_id = auth.uid()
    union all select c.client_id, c.created_at from public.coach_checkins c where c.coach_id = auth.uid()
  )
  select i.cid, coalesce(pr.full_name, 'Member'), max(i.at),
         (select count(*) from public.coach_bookings b join mine m on m.coach_slug = b.coach_slug where b.user_id = i.cid and b.status = 'confirmed')
  from ids i left join public.profiles pr on pr.id = i.cid
  group by i.cid, pr.full_name
  order by max(i.at) desc;
$$;
revoke all on function public.get_my_coach_clients() from public;
grant execute on function public.get_my_coach_clients() to authenticated;
