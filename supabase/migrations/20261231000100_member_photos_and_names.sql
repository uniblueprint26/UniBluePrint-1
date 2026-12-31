-- Changes: adds four read only functions so the app can show other people's photos and names.
--   get_member_photos(ids)     the photo for people whose posts, comments or chats are on screen
--   get_my_blocked_members()   names and photos of the people the caller has blocked
--   get_my_request_senders()   names and photos of people who asked to message the caller
--   campus_member_count()      how many members share the caller's campus community
-- Destructive: no. No tables, policies or existing functions change.
-- Undo: drop function public.get_member_photos(uuid[]); drop function public.get_my_blocked_members();
--       drop function public.get_my_request_senders(); drop function public.campus_member_count();
--
-- Why: profiles has one read rule, "own row only". That is right and stays. But the app was asking
-- profiles for other people's photos and names, and always got nothing back.
--
-- What each one gives away: get_member_photos returns a photo link and nothing else, only for ids the
-- caller already holds, and never across a block in either direction. Those photos already sit in a
-- public bucket. get_my_blocked_members only answers about the caller's own block list, and
-- get_my_request_senders only about people who chose to contact the caller.
-- campus_member_count returns one number, and nothing at all below 5.

create or replace function public.get_member_photos(p_ids uuid[])
returns table (id uuid, avatar_url text)
language sql stable security definer set search_path = public as $$
  select p.id, p.avatar_url
  from public.profiles p
  where (select auth.uid()) is not null
    and p.id = any (p_ids[1:200])
    and p.avatar_url is not null
    and not exists (
      select 1 from public.blocked_users b
      where (b.blocker_id = (select auth.uid()) and b.blocked_id = p.id)
         or (b.blocker_id = p.id and b.blocked_id = (select auth.uid()))
    );
$$;

create or replace function public.get_my_blocked_members()
returns table (id uuid, full_name text, avatar_url text)
language sql stable security definer set search_path = public as $$
  select p.id, p.full_name, p.avatar_url
  from public.blocked_users b
  join public.profiles p on p.id = b.blocked_id
  where b.blocker_id = (select auth.uid());
$$;

create or replace function public.get_my_request_senders()
returns table (id uuid, full_name text, avatar_url text)
language sql stable security definer set search_path = public as $$
  select p.id, p.full_name, p.avatar_url
  from public.connection_requests c
  join public.profiles p on p.id = c.requester_id
  where c.recipient_id = (select auth.uid())
    and c.status = 'pending'
    and not exists (
      select 1 from public.blocked_users b
      where b.blocker_id = (select auth.uid()) and b.blocked_id = p.id
    );
$$;

create or replace function public.campus_member_count()
returns integer
language sql stable security definer set search_path = public as $$
  select case when count(*) >= 5 then count(*)::int end
  from public.profiles p
  where p.campus_community is not null
    and p.campus_community = (select me.campus_community from public.profiles me where me.id = (select auth.uid()));
$$;

revoke all on function public.get_member_photos(uuid[]) from public, anon;
revoke all on function public.get_my_blocked_members() from public, anon;
revoke all on function public.get_my_request_senders() from public, anon;
revoke all on function public.campus_member_count() from public, anon;
grant execute on function public.get_member_photos(uuid[]) to authenticated;
grant execute on function public.get_my_blocked_members() to authenticated;
grant execute on function public.get_my_request_senders() to authenticated;
grant execute on function public.campus_member_count() to authenticated;
