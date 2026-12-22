-- Changes: adds feed_posts.pinned (boolean, default false). A pinned post is shown at the top of the
-- first page of the Home feed, above newer posts. Existing rows are not changed.
-- Destructive: no. Undo: alter table public.feed_posts drop column pinned;
alter table public.feed_posts add column if not exists pinned boolean not null default false;
