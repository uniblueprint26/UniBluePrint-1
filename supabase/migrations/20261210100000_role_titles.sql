-- Role names shown on each team dashboard ("Campus Growth Lead", "Team member").
-- A plain nullable text column on user_roles. Reads are already limited to your own rows by the
-- existing row level security, so nobody can read another person's title through this.
alter table public.user_roles add column if not exists role_title text;

comment on column public.user_roles.role_title is
  'Display name for this person in this team, for example Campus Growth Lead. Shown on their dashboard.';
