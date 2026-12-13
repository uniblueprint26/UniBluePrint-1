-- Changes: adds weekly_issue_templates (issue templates, built in and saved), weekly_issue_versions (the last 20 saves of each issue), the functions weekly_save_layout(), weekly_restore_version() and weekly_create_issue(), and the public read bucket weekly-media (cover and page photos) with editor write policies. Destructive: no. Nothing existing is changed or dropped. Undo: drop the two tables and three functions named below, drop the four storage policies named weekly-media below, and delete the bucket in the dashboard.
--
-- Who can use these: founder and operations only (public.weekly_is_editor, from the previous
-- migration). Members cannot read templates or versions.
--
-- The issue layout (the ordered list of pages: cover, blocks and so on) is stored as one
-- weekly_issue_content row with page_key 'layout'. Old app builds ignore that row.
--
-- Safe to run more than once.

-- ── 1. Templates ───────────────────────────────────────────────────────────
create table if not exists public.weekly_issue_templates (
  id             uuid primary key default gen_random_uuid(),
  slug           text not null unique,
  name           text not null,
  description    text not null default '',
  built_in       boolean not null default false,
  template_json  jsonb not null default '{}'::jsonb,
  created_by     uuid references auth.users(id) on delete set null,
  created_at     timestamptz not null default now(),
  updated_at     timestamptz not null default now(),
  constraint weekly_issue_templates_json_object check (jsonb_typeof(template_json) = 'object')
);
alter table public.weekly_issue_templates enable row level security;

drop policy if exists "weekly_templates_editors_read" on public.weekly_issue_templates;
create policy "weekly_templates_editors_read" on public.weekly_issue_templates
  for select to authenticated using (public.weekly_is_editor((select auth.uid())));

-- Built in templates are read only. Saved ones can be changed by the team.
drop policy if exists "weekly_templates_editors_insert" on public.weekly_issue_templates;
create policy "weekly_templates_editors_insert" on public.weekly_issue_templates
  for insert to authenticated with check (public.weekly_is_editor((select auth.uid())) and built_in = false);

drop policy if exists "weekly_templates_editors_update" on public.weekly_issue_templates;
create policy "weekly_templates_editors_update" on public.weekly_issue_templates
  for update to authenticated
  using (public.weekly_is_editor((select auth.uid())) and built_in = false)
  with check (public.weekly_is_editor((select auth.uid())) and built_in = false);

drop policy if exists "weekly_templates_editors_delete" on public.weekly_issue_templates;
create policy "weekly_templates_editors_delete" on public.weekly_issue_templates
  for delete to authenticated using (public.weekly_is_editor((select auth.uid())) and built_in = false);

drop trigger if exists trg_touch_weekly_templates on public.weekly_issue_templates;
create trigger trg_touch_weekly_templates before update on public.weekly_issue_templates
  for each row execute function public.touch_weekly_updated_at();

-- ── 2. Versions (history) ──────────────────────────────────────────────────
create table if not exists public.weekly_issue_versions (
  id        uuid primary key default gen_random_uuid(),
  issue_id  uuid not null references public.weekly_issues(id) on delete cascade,
  layout    jsonb not null,
  label     text,
  saved_by  uuid references auth.users(id) on delete set null,
  saved_at  timestamptz not null default now()
);
create index if not exists weekly_issue_versions_issue_idx on public.weekly_issue_versions (issue_id, saved_at desc);
alter table public.weekly_issue_versions enable row level security;

-- Read only for the team. Rows are written by weekly_save_layout() below.
drop policy if exists "weekly_versions_editors_read" on public.weekly_issue_versions;
create policy "weekly_versions_editors_read" on public.weekly_issue_versions
  for select to authenticated using (public.weekly_is_editor((select auth.uid())));

-- ── 3. Saving ──────────────────────────────────────────────────────────────
-- Saves the layout, keeps the cover picture and reading time on the issue (for Past issues and the
-- Ad Board card) and records a version. Saves by the same person within two minutes replace the
-- last unlabelled version, so an autosave does not fill the history. Only the last 20 are kept.
-- p_expected_at is the saved_at this editor last saw: if someone else saved since, the save is
-- refused with a message instead of overwriting their work.
create or replace function public.weekly_save_layout(
  p_issue_id uuid,
  p_layout jsonb,
  p_label text default null,
  p_reading_minutes integer default null,
  p_cover_url text default null,
  p_expected_at timestamptz default null
) returns timestamptz
language plpgsql
security definer
set search_path = public
as $$
declare
  _uid uuid := auth.uid();
  _current timestamptz;
  _last public.weekly_issue_versions;
  _saved timestamptz;
begin
  if not public.weekly_is_editor(_uid) then raise exception 'Not allowed.' using errcode = '42501'; end if;
  if p_layout is null or jsonb_typeof(p_layout) <> 'object' then raise exception 'The layout must be an object.'; end if;
  if pg_column_size(p_layout) > 1500000 then raise exception 'This issue is too large to save. Remove some pictures or pages.'; end if;
  if not exists (select 1 from public.weekly_issues where id = p_issue_id) then raise exception 'Issue not found.'; end if;

  select updated_at into _current from public.weekly_issue_content where issue_id = p_issue_id and page_key = 'layout';
  if p_expected_at is not null and _current is not null and _current > p_expected_at then
    raise exception 'Someone else saved this issue after you opened it. Reload to see their changes.' using errcode = '40001';
  end if;

  insert into public.weekly_issue_content (issue_id, page_key, content)
  values (p_issue_id, 'layout', p_layout)
  on conflict (issue_id, page_key) do update set content = excluded.content
  returning updated_at into _saved;

  update public.weekly_issues
     set cover_url = case when p_cover_url is null then cover_url else nullif(p_cover_url, '') end,
         reading_minutes = coalesce(p_reading_minutes, reading_minutes)
   where id = p_issue_id;

  select * into _last from public.weekly_issue_versions
   where issue_id = p_issue_id order by saved_at desc limit 1;
  if found and _last.saved_by is not distinct from _uid and _last.label is null and p_label is null
     and _last.saved_at > now() - interval '120 seconds' then
    update public.weekly_issue_versions set layout = p_layout, saved_at = now() where id = _last.id;
  else
    insert into public.weekly_issue_versions (issue_id, layout, label, saved_by)
    values (p_issue_id, p_layout, nullif(left(p_label, 80), ''), _uid);
  end if;

  delete from public.weekly_issue_versions v
   where v.issue_id = p_issue_id
     and v.id not in (
       select id from public.weekly_issue_versions where issue_id = p_issue_id order by saved_at desc limit 20
     );

  return _saved;
end;
$$;

-- Put an older version back. The current layout is saved as a version first, so a restore can be undone.
create or replace function public.weekly_restore_version(p_version_id uuid)
returns jsonb
language plpgsql
security definer
set search_path = public
as $$
declare
  _v public.weekly_issue_versions;
  _cur jsonb;
begin
  if not public.weekly_is_editor(auth.uid()) then raise exception 'Not allowed.' using errcode = '42501'; end if;
  select * into _v from public.weekly_issue_versions where id = p_version_id;
  if not found then raise exception 'Version not found.'; end if;
  select content into _cur from public.weekly_issue_content where issue_id = _v.issue_id and page_key = 'layout';
  if _cur is not null then
    insert into public.weekly_issue_versions (issue_id, layout, label, saved_by)
    values (_v.issue_id, _cur, 'Before restore', auth.uid());
  end if;
  insert into public.weekly_issue_content (issue_id, page_key, content)
  values (_v.issue_id, 'layout', _v.layout)
  on conflict (issue_id, page_key) do update set content = excluded.content;
  insert into public.weekly_issue_versions (issue_id, layout, label, saved_by)
  values (_v.issue_id, _v.layout, 'Restored', auth.uid());
  delete from public.weekly_issue_versions v
   where v.issue_id = _v.issue_id
     and v.id not in (select id from public.weekly_issue_versions where issue_id = _v.issue_id order by saved_at desc limit 20);
  return _v.layout;
end;
$$;

-- A new draft issue with the next number, from the editor. p_layout is the template layout.
create or replace function public.weekly_create_issue(
  p_week_of date,
  p_theme text default null,
  p_layout jsonb default null
) returns uuid
language plpgsql
security definer
set search_path = public
as $$
declare
  _uid uuid := auth.uid();
  _id uuid;
  _n integer;
begin
  if not public.weekly_is_editor(_uid) then raise exception 'Not allowed.' using errcode = '42501'; end if;
  select coalesce(max(issue_number), 0) + 1 into _n from public.weekly_issues;
  insert into public.weekly_issues (issue_number, week_of, theme, created_by)
  values (_n, p_week_of, nullif(left(coalesce(p_theme, ''), 160), ''), _uid)
  returning id into _id;
  if p_layout is not null and jsonb_typeof(p_layout) = 'object' then
    perform public.weekly_save_layout(_id, p_layout, 'Created');
  end if;
  return _id;
end;
$$;

revoke all on function public.weekly_save_layout(uuid, jsonb, text, integer, text, timestamptz) from public, anon;
revoke all on function public.weekly_restore_version(uuid) from public, anon;
revoke all on function public.weekly_create_issue(date, text, jsonb) from public, anon;
grant execute on function public.weekly_save_layout(uuid, jsonb, text, integer, text, timestamptz) to authenticated;
grant execute on function public.weekly_restore_version(uuid) to authenticated;
grant execute on function public.weekly_create_issue(date, text, jsonb) to authenticated;

-- ── 4. Storage: weekly-media (cover and page photos) ───────────────────────
-- Public read, like the other image buckets, because members' phones load the pictures directly.
-- Only founder and operations can write. Path used by the editor: issues/<issue id>/<file>.
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values (
  'weekly-media', 'weekly-media', true, 8388608,
  array['image/jpeg', 'image/png', 'image/webp']
)
on conflict (id) do update set
  public = true,
  file_size_limit = excluded.file_size_limit,
  allowed_mime_types = excluded.allowed_mime_types;

drop policy if exists "weekly-media: public read" on storage.objects;
create policy "weekly-media: public read"
  on storage.objects for select to public
  using (bucket_id = 'weekly-media');

drop policy if exists "weekly-media: editors insert" on storage.objects;
create policy "weekly-media: editors insert"
  on storage.objects for insert to authenticated
  with check (bucket_id = 'weekly-media' and public.weekly_is_editor((select auth.uid())));

drop policy if exists "weekly-media: editors update" on storage.objects;
create policy "weekly-media: editors update"
  on storage.objects for update to authenticated
  using (bucket_id = 'weekly-media' and public.weekly_is_editor((select auth.uid())));

drop policy if exists "weekly-media: editors delete" on storage.objects;
create policy "weekly-media: editors delete"
  on storage.objects for delete to authenticated
  using (bucket_id = 'weekly-media' and public.weekly_is_editor((select auth.uid())));
