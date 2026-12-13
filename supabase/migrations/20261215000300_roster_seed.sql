-- Changes: adds the partners and coach_profiles rows that the app lists but the database never had, and adds draft roster rows for the people the founder named who are not live in the app. Destructive: no. Every insert skips a row that already exists, so nothing existing is touched. Undo: delete the rows by slug.
--
-- Needs 20261215000100_roster_tables.sql applied first.
--
-- Why: logins, follows and contact lookups all hang off a partners row
-- (partner_slug) or a coach_profiles row (coach_slug). The Logins list in the
-- portal can only show an entry that has one of those rows.
--
-- Names are exactly the display names in docs/release/identity-roster.md. No
-- other detail is invented. Draft rows are not shown to members.

-- ── 1. Partners the app lists live but the database had no row for ───────────
insert into public.partners (name, type, partner_slug)
values
  ('Energie Fitness', 'fitness',  'energie'),
  ('JMC Fitness',     'fitness',  'jmc'),
  ('Whip Wizardz',    'services', 'whipwizardz'),
  ('Pouvoirs Gallery','fashion',  'pouvoirs'),
  ('Island Sips',     'food',     'islandsips'),
  ('StyledByBene',    'services', 'styledbybene')
on conflict (partner_slug) do nothing;

-- ── 2. Coach rows for every coach id the app lists, plus 1 and 6 ─────────────
-- Unclaimed rows (no account linked), the same shape the earlier seed used.
insert into public.coach_profiles (coach_slug)
values
  ('coach-1'),  -- 500+ with Eman (draft below)
  ('coach-2'),  -- JMC Fitness
  ('coach-3'),  -- Nathan Yanzo (Nyz3ditz)
  ('coach-6'),  -- Emanuel Tolic (draft below)
  ('coach-7'),  -- Tadgh Darcy
  ('coach-8'),  -- Milan Piroska (MPFitness)
  ('coach-9'),  -- Kevin (TrainWitKev)
  ('coach-10'), -- Alex Leva
  ('coach-12'), -- Jayden Reynolds
  ('coach-13'), -- Aoife Keogh
  ('coach-16'), -- Zainab Adeyemi (Soft Life Investing)
  ('coach-17'), -- Camila Aruk
  ('coach-18')  -- Luana Ciweck
on conflict (coach_slug) do nothing;

-- ── 3. Draft partners: name only ─────────────────────────────────────────────
-- Tuam Fitness and Orbits are new businesses the founder named. Dylan Power,
-- Second Nature and N-joy are not in the current app list, so they stay draft
-- until the team fills them in and switches them to Live. The roster trigger
-- makes the matching partners row (inactive).
insert into public.roster_partners (id, brand, status)
values
  ('tuamfitness', 'Tuam Fitness',  'draft'),
  ('joinorbits',  'Orbits',        'draft'),
  ('dylanpower',  'Dylan Power',   'draft'),
  ('secondnature','Second Nature', 'draft'),
  ('njoy',        'N-joy',         'draft')
on conflict (id) do nothing;

-- ── 4. Draft coaches: name only ──────────────────────────────────────────────
-- Ids 1 and 6 are the ids the identity roster gives them. They are not in the
-- current app list, so they stay draft until the team switches them to Live.
insert into public.roster_coaches (id, slug, name, status)
values
  (1, 'eman',          '500+ with Eman', 'draft'),
  (6, 'emanuel-tolic', 'Emanuel Tolic',  'draft')
on conflict (id) do nothing;
