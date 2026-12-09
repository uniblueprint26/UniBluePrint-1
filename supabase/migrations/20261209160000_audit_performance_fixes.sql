-- Audit fixes, 9 December 2026. Performance only, no change to who can do what.
-- 1. The two content_reports policies re-checked auth.uid() for every row. Wrapping it in a select runs it once per query.
-- 2. Nine foreign keys had no covering index.

drop policy if exists "Users can read their own reports" on public.content_reports;
create policy "Users can read their own reports" on public.content_reports
  for select to authenticated
  using ((select auth.uid()) = reporter_id);

drop policy if exists "Users can report as themselves" on public.content_reports;
create policy "Users can report as themselves" on public.content_reports
  for insert to authenticated
  with check (((select auth.uid()) = reporter_id) and (status = 'open'::text));

create index if not exists bill_splits_paid_by_idx on public.bill_splits (paid_by);
create index if not exists content_reports_reviewed_by_idx on public.content_reports (reviewed_by);
create index if not exists explore_content_created_by_idx on public.explore_content (created_by);
create index if not exists feed_post_reactions_user_id_idx on public.feed_post_reactions (user_id);
create index if not exists follower_updates_coach_profile_id_idx on public.follower_updates (coach_profile_id);
create index if not exists follower_updates_created_by_idx on public.follower_updates (created_by);
create index if not exists follower_updates_partner_id_idx on public.follower_updates (partner_id);
create index if not exists promoted_placements_created_by_idx on public.promoted_placements (created_by);
create index if not exists studio_goals_created_by_idx on public.studio_goals (created_by);
