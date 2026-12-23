-- Saved collections: a member can sort their saved posts into named folders.
-- Private to the member, like feed_saved_posts itself. Deleting a collection keeps the saves
-- (they go back to "All saved"), it never deletes the posts.

create table if not exists public.feed_save_collections (
  id          uuid primary key default gen_random_uuid(),
  user_id     uuid not null references auth.users(id) on delete cascade,
  name        text not null check (char_length(btrim(name)) between 1 and 40),
  created_at  timestamptz not null default now()
);

create unique index if not exists feed_save_collections_user_name_idx
  on public.feed_save_collections (user_id, lower(btrim(name)));

alter table public.feed_save_collections enable row level security;

drop policy if exists "Users read own collections" on public.feed_save_collections;
create policy "Users read own collections" on public.feed_save_collections
  for select to authenticated using ((select auth.uid()) = user_id);
drop policy if exists "Users create own collections" on public.feed_save_collections;
create policy "Users create own collections" on public.feed_save_collections
  for insert to authenticated with check ((select auth.uid()) = user_id);
drop policy if exists "Users rename own collections" on public.feed_save_collections;
create policy "Users rename own collections" on public.feed_save_collections
  for update to authenticated using ((select auth.uid()) = user_id) with check ((select auth.uid()) = user_id);
drop policy if exists "Users delete own collections" on public.feed_save_collections;
create policy "Users delete own collections" on public.feed_save_collections
  for delete to authenticated using ((select auth.uid()) = user_id);

alter table public.feed_saved_posts
  add column if not exists collection_id uuid references public.feed_save_collections(id) on delete set null;

create index if not exists feed_saved_posts_collection_idx on public.feed_saved_posts (collection_id) where collection_id is not null;

-- Moving a save between folders is an update of the member's own row.
drop policy if exists "Users can update own saved posts" on public.feed_saved_posts;
create policy "Users can update own saved posts" on public.feed_saved_posts
  for update to authenticated using ((select auth.uid()) = user_id) with check ((select auth.uid()) = user_id);

-- A save can only point at one of the member's own collections.
create or replace function public.feed_saved_posts_own_collection()
returns trigger language plpgsql set search_path = public as $$
begin
  if new.collection_id is not null and not exists (
    select 1 from public.feed_save_collections c where c.id = new.collection_id and c.user_id = new.user_id
  ) then
    raise exception 'That collection is not yours';
  end if;
  return new;
end $$;

drop trigger if exists feed_saved_posts_own_collection on public.feed_saved_posts;
create trigger feed_saved_posts_own_collection
  before insert or update of collection_id on public.feed_saved_posts
  for each row execute function public.feed_saved_posts_own_collection();

revoke all on function public.feed_saved_posts_own_collection() from public, anon, authenticated;
