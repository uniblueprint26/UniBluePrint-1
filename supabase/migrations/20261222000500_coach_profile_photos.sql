-- Coaches choose their own cover photo and gallery from the Elevation Studio.
-- Null or empty means "use the listing".
alter table public.coach_profiles
  add column if not exists hero_url     text,
  add column if not exists gallery_urls text[];
