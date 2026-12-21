-- More switches for the Tools tab and the phone portal Switches panel.
-- Changes: adds three rows to public.app_flag_defs (the catalogue) and gives each a starting
-- value in public.app_flags. kobo_visible (default on, Kobo is a confirmed partner) puts the Kobo card on Explore.
-- example_tutors_visible and example_listings_visible (default on, as today) show the labelled
-- example tutors and example listings on the Ad Board baskets.
-- Destructive: no (inserts only). Never changes a value the founder has already set.
-- Undo: delete from public.app_flag_defs where key in ('kobo_visible','example_tutors_visible','example_listings_visible');
-- Idempotent: safe to run more than once.
-- Needs: 20261213100000_switchboard_and_foundation_queue.sql (app_flag_defs) applied first.

insert into public.app_flag_defs (key, kind, label, help, grp, sort_order) values
  ('kobo_visible', 'bool', 'Kobo card on Explore',
   'On shows the Kobo waitlist card on the Explore partner strip. Kobo has its own switch and is not part of the coming soon switch. The card says it is a waitlist and test money only, as Kobo''s own site does.', 'App', 40),
  ('example_tutors_visible', 'bool', 'Example tutors on the Ad Board',
   'On shows the labelled example tutors under the real ones. Turn off once there are enough real tutors.', 'App', 50),
  ('example_listings_visible', 'bool', 'Example listings on the Ad Board',
   'On shows the labelled example listings in Buy and sell. Turn off once there are enough real listings.', 'App', 60)
on conflict (key) do nothing;

insert into public.app_flags (key, value) values
  ('kobo_visible', 'true'::jsonb),
  ('example_tutors_visible', 'true'::jsonb),
  ('example_listings_visible', 'true'::jsonb)
on conflict (key) do nothing;
