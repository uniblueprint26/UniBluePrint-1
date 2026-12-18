-- Trade or sector and county on shared resources, for the national library filters.
-- Changes: adds two optional text columns, sector and county, to public.shared_notes and
-- public.past_papers, with an index each for the filters. Adds the switch library_filters_enabled
-- to the catalogue (public.app_flag_defs) and gives it the starting value false (public.app_flags).
-- The app fills sector from the member's profile (trade, else industry) and county from an
-- optional choice when sharing. Rows shared before this stay empty and show under "All".
-- Destructive: no (adds nullable columns and inserts only). Existing rows and policies are untouched.
-- Undo: alter table public.shared_notes drop column if exists sector, drop column if exists county;
--       alter table public.past_papers drop column if exists sector, drop column if exists county;
--       delete from public.app_flag_defs where key = 'library_filters_enabled';
--       delete from public.app_flags where key = 'library_filters_enabled';
-- Idempotent: safe to run more than once.
-- Needs: 20261213100000_switchboard_and_foundation_queue.sql (app_flag_defs) applied first.
-- HOLD: do not apply until Apple has approved the build under review. The shared database
-- serves that build too. After applying, turn the switch on in the phone portal (Tools, Switches).

alter table public.shared_notes add column if not exists sector text;
alter table public.shared_notes add column if not exists county text;
alter table public.past_papers add column if not exists sector text;
alter table public.past_papers add column if not exists county text;

alter table public.shared_notes drop constraint if exists shared_notes_sector_len;
alter table public.shared_notes add constraint shared_notes_sector_len check (sector is null or char_length(sector) <= 80);
alter table public.shared_notes drop constraint if exists shared_notes_county_len;
alter table public.shared_notes add constraint shared_notes_county_len check (county is null or char_length(county) <= 40);
alter table public.past_papers drop constraint if exists past_papers_sector_len;
alter table public.past_papers add constraint past_papers_sector_len check (sector is null or char_length(sector) <= 80);
alter table public.past_papers drop constraint if exists past_papers_county_len;
alter table public.past_papers add constraint past_papers_county_len check (county is null or char_length(county) <= 40);

create index if not exists shared_notes_sector_idx on public.shared_notes (sector) where sector is not null;
create index if not exists shared_notes_county_idx on public.shared_notes (county) where county is not null;
create index if not exists past_papers_sector_idx on public.past_papers (sector) where sector is not null;
create index if not exists past_papers_county_idx on public.past_papers (county) where county is not null;

insert into public.app_flag_defs (key, kind, label, help, grp, sort_order) values
  ('library_filters_enabled', 'bool', 'Trade, sector and county on shared resources',
   'On shows the trade or sector and county filters in the national library, and the county choice when sharing. Turn on only after the library filters migration has been applied.', 'App', 70)
on conflict (key) do nothing;

insert into public.app_flags (key, value) values
  ('library_filters_enabled', 'false'::jsonb)
on conflict (key) do nothing;
