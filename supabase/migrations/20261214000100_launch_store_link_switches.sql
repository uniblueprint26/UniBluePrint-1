-- Store link switches for launch day.
-- Changes: adds two rows to public.app_flag_defs (the catalogue behind the Tools tab):
-- store_url_ios and store_url_android, text switches in the group Launch. The website Download page,
-- the footer and every store badge read them from public.app_flags. On launch day the founder pastes
-- each store link into the Tools tab and the badges go live with no deploy. Empty means the
-- "coming soon" look. Also gives the Pro checkout switch a clearer help line.
-- Destructive: no (inserts and one text update on a catalogue row). Never changes a value the team has set.
-- Undo: delete from public.app_flag_defs where key in ('store_url_ios','store_url_android');
-- Idempotent: safe to run more than once.
-- Needs: 20261213100000_switchboard_and_foundation_queue.sql (app_flag_defs) applied first.

insert into public.app_flag_defs (key, kind, label, help, grp, sort_order) values
  ('store_url_ios', 'text', 'App Store link',
   'Paste the full App Store link (it starts with https://apps.apple.com/). When set, the iPhone badge on the website links to it. Leave empty until the app is live.', 'Launch', 10),
  ('store_url_android', 'text', 'Google Play link',
   'Paste the full Google Play link (it starts with https://play.google.com/). When set, the Android badge on the website links to it. Leave empty until the app is live.', 'Launch', 20)
on conflict (key) do nothing;

update public.app_flag_defs
   set help = 'Before this moment the website says "Free until 31 January" and the server refuses to start a Pro checkout. Dublin time.'
 where key = 'pro_checkout_open_at'
   and help = 'Before this moment the website and apps say Pro is free and no checkout can start.';
