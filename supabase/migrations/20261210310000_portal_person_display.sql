-- What each person is greeted as on their dashboard, and a leader's own nickname shown beside the welcome.
create table if not exists public.portal_person_display (
  user_id uuid primary key references auth.users(id) on delete cascade,
  greeting_name text,
  leader_nickname text,
  updated_at timestamptz not null default now()
);
alter table public.portal_person_display enable row level security;
drop policy if exists portal_person_display_own on public.portal_person_display;
create policy portal_person_display_own on public.portal_person_display for select to authenticated
  using (user_id = auth.uid() or public.has_role(auth.uid(), 'founder') or public.has_role(auth.uid(), 'admin'));

insert into public.portal_person_display (user_id, greeting_name, leader_nickname)
select u.id, x.greeting, x.nick
from (values
  ('wami@uniblueprint.ie', 'God''s Favour', 'The Heart'),
  ('basmali@uniblueprint.ie', null, 'The Shield'),
  ('tayyab@uniblueprint.ie', null, 'The Engine'),
  ('bene@uniblueprint.ie', null, 'The Spark'),
  ('elizabeth@uniblueprint.ie', 'Liz', 'The Voice'),
  ('eman@uniblueprint.ie', 'Le Snot', 'The Brain'),
  ('fabz@uniblueprint.ie', 'Mr Good News', 'The Reach'),
  ('daniel@uniblueprint.ie', 'Gough', 'The Right Hand'),
  ('aidan@uniblueprint.ie', null, 'The Innovator'),
  ('sienna@uniblueprint.ie', 'Blondie', 'The Backbone'),
  ('zafir@uniblueprint.ie', null, 'The Foundation'),
  ('ethan@uniblueprint.ie', null, 'The Pulse'),
  ('alex@uniblueprint.ie', null, 'The Instigator'),
  ('rachel@uniblueprint.ie', 'Rachhhhh', 'The Guardian')
) as x(email, greeting, nick)
join auth.users u on u.email = x.email
on conflict (user_id) do update set greeting_name = excluded.greeting_name, leader_nickname = excluded.leader_nickname, updated_at = now();
