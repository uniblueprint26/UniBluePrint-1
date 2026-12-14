-- LAUNCH CLEANUP REVIEW. READ ONLY UNTIL YOU DECIDE OTHERWISE.
--
-- Written 14 December 2026 for the 26 December 2026 launch.
-- NOT a migration. It lives in supabase/seed so migration tools never run it.
-- It has NOT been run. It has NOT been run against production.
--
-- How to use it:
--   1. Open the Supabase SQL editor on the live project.
--   2. Run the SELECT sections (A to F) one at a time. They only read.
--   3. Look at every row. Decide, row by row, what is real and what is test or fake.
--   4. For anything you want gone, copy the matching DELETE from section G into a new
--      query, replace the placeholder ids with the real ids from step 3, and run it
--      inside a transaction (begin; ... check the row count ... commit; or rollback;).
--
-- Every DELETE and UPDATE in this file is commented out on purpose. Do not uncomment
-- a whole section. Never run a delete without a where clause that lists ids you have read.
-- Real partners, coaches, societies and people must not be removed.
--
-- The app is under store review. The review account (appreview@uniblueprint.ie) and its
-- complimentary plan must stay until both stores have finished. Nothing here removes them.
-- See docs/release/seed-and-reviewer.md and supabase/seed/remove_launch_seed.sql.

-- ---------------------------------------------------------------------------
-- A. Partners. Prod had 28 on 26 November 2026.
-- Look for names you do not recognise, no contact email, an example.com or test
-- address, or a partner that never agreed to be listed. Kobo and Orbits are real partners.
-- ---------------------------------------------------------------------------
select p.*
from public.partners p
order by p.created_at nulls last, p.name;

-- Partners with no contact email, or a placeholder looking one.
select p.id, p.name, p.type, p.contact_email, p.active, p.created_at
from public.partners p
where p.contact_email is null
   or btrim(p.contact_email) = ''
   or p.contact_email ilike '%example.%'
   or p.contact_email ilike '%test%'
   or p.contact_email ilike '%placeholder%'
   or p.name ilike '%test%'
   or p.name ilike '%example%'
   or p.name ilike '%demo%'
   or p.name ilike '%coming soon%';

-- What hangs off each partner. A partner with deals or followers is probably in use.
select p.id, p.name,
       (select count(*) from public.deals d where d.partner_id = p.id) as deals,
       (select count(*) from public.partner_follows f where f.partner_id = p.id) as followers
from public.partners p
order by deals desc, followers desc, p.name;

-- ---------------------------------------------------------------------------
-- B. Societies and clubs. Prod had 4 on 26 November 2026.
-- Anything made by the team to fill the screen, or with a placeholder name.
-- ---------------------------------------------------------------------------
select c.*,
       (select count(*) from public.society_members m where m.society_id = c.id) as members
from public.clubs_societies c
order by c.created_at;

select c.id, c.name, c.category, c.status, c.created_by, c.created_at
from public.clubs_societies c
where c.name ilike '%test%'
   or c.name ilike '%example%'
   or c.name ilike '%demo%'
   or c.description ilike '%lorem%'
   or c.created_by is null;

-- ---------------------------------------------------------------------------
-- C. Coaches. Prod had 14 coach_profiles on 26 November 2026.
-- A coach row with no bio, a test specialisation, or an account that looks like a test account.
-- ---------------------------------------------------------------------------
select cp.*, u.email
from public.coach_profiles cp
left join auth.users u on u.id = cp.user_id
order by cp.created_at;

select cp.id, cp.user_id, u.email, cp.specialisation, cp.available, cp.created_at
from public.coach_profiles cp
left join auth.users u on u.id = cp.user_id
where u.id is null
   or cp.bio is null
   or btrim(cp.bio) = ''
   or cp.specialisation ilike '%test%'
   or cp.bio ilike '%lorem%'
   or u.email ilike '%example.%'
   or u.email ilike '%+test%'
   or u.email ilike 'test%';

-- ---------------------------------------------------------------------------
-- D. Test accounts. Looks for sign-ups that are clearly not members.
-- The review account is listed so you can see it, and must be kept.
-- ---------------------------------------------------------------------------
select u.id, u.email, u.created_at, u.last_sign_in_at,
       (lower(u.email) = 'appreview@uniblueprint.ie') as is_store_review_account
from auth.users u
where u.email ilike '%@example.%'
   or u.email ilike '%+test%'
   or u.email ilike 'test%'
   or u.email ilike '%demo%'
   or u.email ilike '%@mailinator.%'
   or u.email ilike '%@tempmail.%'
order by u.created_at;

-- Business and university enquiries that came from test addresses.
-- These tables hold form submissions, not accounts. Use * so a missing column cannot break the query.
select 'business_enquiries' as tbl, t.* from public.business_enquiries t
where t.email ilike '%@example.%' or t.email ilike '%test%'
order by t.created_at;

select 'university_enquiries' as tbl, t.* from public.university_enquiries t
where t.email ilike '%@example.%' or t.email ilike '%test%'
order by t.created_at;

select 'general_enquiries' as tbl, t.* from public.general_enquiries t
where t.email ilike '%@example.%' or t.email ilike '%test%'
order by t.created_at;

-- ---------------------------------------------------------------------------
-- E. Staff chatter posts. Prod had 8 on 26 November 2026, written by staff accounts
-- with their real names, so Home shows them as member posts. One mentions a "50th partner deal".
-- Seed posts written by UBP have user_id null and ids that start a5eed000, so they are excluded here.
-- Decide per post. Staff can also delete their own in the app.
-- ---------------------------------------------------------------------------
select f.id, f.user_id, u.email, f.post_type, f.mood, left(f.body, 120) as body_start, f.audience, f.created_at
from public.feed_posts f
left join auth.users u on u.id = f.user_id
where f.user_id is not null
  and lower(coalesce(u.email, '')) <> 'appreview@uniblueprint.ie'
  and (u.email ilike '%@uniblueprint.ie' or u.email ilike '%@uniblueprint.com')
order by f.created_at;

-- Any post that mentions placeholder wording, from anyone.
select f.id, f.user_id, left(f.body, 120) as body_start, f.created_at
from public.feed_posts f
where f.body ilike '%lorem%'
   or f.body ilike '%test post%'
   or f.body ilike '%50th partner%'
   or f.body ilike '%coming soon%';

-- The review account's Takes. These stay until review is over. Both stores must have finished first.
select f.id, f.audience, left(f.body, 80) as body_start
from public.feed_posts f
join auth.users u on u.id = f.user_id
where lower(u.email) = 'appreview@uniblueprint.ie';

-- ---------------------------------------------------------------------------
-- F. Counts to check before and after any cleanup.
-- ---------------------------------------------------------------------------
select 'partners' as tbl, count(*) from public.partners
union all select 'deals', count(*) from public.deals
union all select 'coach_profiles', count(*) from public.coach_profiles
union all select 'clubs_societies', count(*) from public.clubs_societies
union all select 'feed_posts', count(*) from public.feed_posts
union all select 'explore_content', count(*) from public.explore_content
union all select 'auth.users', count(*) from auth.users;

-- ===========================================================================
-- G. THE DELETES. ALL COMMENTED OUT. NOTHING BELOW RUNS.
-- Paste one into a new query, put real ids in, wrap in begin/rollback to see the count first.
-- Deleting a partner also needs its deals and follows handled, because of the foreign keys.
-- ===========================================================================

-- begin;
--   delete from public.partner_follows where partner_id in ('PARTNER-ID-1', 'PARTNER-ID-2');
--   delete from public.deals           where partner_id in ('PARTNER-ID-1', 'PARTNER-ID-2');
--   delete from public.partners        where id         in ('PARTNER-ID-1', 'PARTNER-ID-2');
-- rollback;  -- change to commit; only when the row counts are what you expect

-- begin;
--   delete from public.clubs_societies where id in ('SOCIETY-ID-1');  -- society_members cascade
-- rollback;

-- begin;
--   -- Hides a coach without deleting the account. Prefer this to a delete.
--   update public.coach_profiles set available = false where id in ('COACH-PROFILE-ID-1');
-- rollback;

-- begin;
--   delete from public.feed_posts where id in ('POST-ID-1', 'POST-ID-2');
-- rollback;

-- Test accounts: delete them in the Supabase dashboard (Authentication, Users), not in SQL.
-- Everything they own is removed with them because the foreign keys cascade.
-- Check each one is not a real member, a partner login or a coach login first.
