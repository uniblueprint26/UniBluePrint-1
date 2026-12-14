-- Launch text cleanup: neutral, college-free wording for text that lives in the database.
-- Changes: (1) the welcome notification now reads "Welcome to UniBlueprint" with the body
-- "Say hello on Course Connect, or pick a place from Home." for new members, and the same text is
-- applied to existing welcome notifications that still hold the old seeded text. The push uses the
-- notification row, so it follows. (2) The five Home spotlight captions that were seeded by UBP are
-- neutral and undated. (3) The Campus Pulse prompts that were seeded by UBP lose "campus", "course"
-- and dashes. (4) Two notification texts say "your community" instead of "your campus" (new campus
-- event, study room hand over). This is new text only: it patches the live function bodies, so it
-- works whether or not 20261121500100 has been applied, and it never changes any logic.
-- (5) The app review account's two test Takes are set to friends only, so no real member sees them.
-- Destructive: no (text only). Every update is guarded by the exact old text, so anything the team
-- has edited since is left alone.
-- Undo: restore the old strings from 20260606150000, 20260914150001, 20261015105828, 20261120700000,
-- 20261121500100 and 20261125200200. Reviewer Takes back to course: update public.feed_posts set audience = 'course'
-- where audience = 'friends' and body like 'Test member post.%' and user_id = (reviewer id).
-- Idempotent: safe to run more than once.
-- Note on order: if 20261121500100 is still waiting to be applied, apply it before this file, because
-- that file recreates the study room function with the older wording.

-- 1. Welcome notification ----------------------------------------------------------------------
do $do$
declare
  fn regprocedure := to_regprocedure('public.handle_new_profile_notification()');
  src text;
begin
  if fn is not null then
    src := pg_get_functiondef(fn);
    if position('Welcome to UniBluePrint' in src) > 0 or position('Your Blueprint is ready. Explore your dashboard to get started.' in src) > 0 then
      src := replace(src, 'Welcome to UniBluePrint', 'Welcome to UniBlueprint');
      src := replace(src, 'Your Blueprint is ready. Explore your dashboard to get started.', 'Say hello on Course Connect, or pick a place from Home.');
      execute src;
    end if;
  end if;
end
$do$;

update public.notifications
   set title = 'Welcome to UniBlueprint',
       message = 'Say hello on Course Connect, or pick a place from Home.'
 where category = 'welcome'
   and title = 'Welcome to UniBluePrint'
   and message = 'Your Blueprint is ready. Explore your dashboard to get started.';

-- 2. Home spotlight captions -------------------------------------------------------------------
do $do$
begin
  if to_regclass('public.featured_content') is not null then
    update public.featured_content set caption = 'Meet people across Ireland on the same journey'
     where content_type = 'course_board' and ref_id = 'course-boards' and caption = 'Talk to your course, wherever you study';
    update public.featured_content set caption = 'Find your people in your own community'
     where content_type = 'campus_board' and ref_id = 'clubs' and caption = 'Find your people this term';
    update public.featured_content set caption = 'Meet a coach and ask your question'
     where content_type = 'coach' and ref_id = '1' and caption = '500+ points, proven results';
    update public.featured_content set caption = 'A partner picked by UBP'
     where content_type = 'lifestyle_partner' and ref_id = 'mpfitness' and caption = 'Founder''s pick this month';
  end if;
end
$do$;

-- 3. Campus Pulse prompts ----------------------------------------------------------------------
do $do$
begin
  if to_regclass('public.campus_pulse_prompts') is not null then
    update public.campus_pulse_prompts set prompt_text = 'How is your week going? The good, the bad, the painfully mid.'
     where prompt_text = 'What''s campus actually like this week? The good, the bad, the painfully mid.';
    update public.campus_pulse_prompts set prompt_text = 'Best (or worst) thing you ate this week, and where?'
     where prompt_text = 'Best (or worst) thing you ate on or near campus this week — and where?';
    update public.campus_pulse_prompts set prompt_text = 'What is the one thing everyone around you is talking about right now?'
     where prompt_text = 'What''s the one thing everyone on your course is talking about right now?';
    update public.campus_pulse_prompts set prompt_text = 'Which spot near you deserves way more credit than it gets?'
     where prompt_text = 'Which spot on campus deserves way more credit than it gets?';
    update public.campus_pulse_prompts set prompt_text = 'What is one small win you had this week, at work, in training, in study or anywhere else?'
     where prompt_text = 'What''s one small win you had this week — academic or otherwise?';
    update public.campus_pulse_prompts set prompt_text = 'How is the deadline stress sitting with you right now, honestly?'
     where prompt_text = 'How''s the deadline/exam stress sitting with you right now, honestly?';
  end if;
end
$do$;

-- 4. Notification wording: "campus" becomes "community" ----------------------------------------
do $do$
declare
  item record;
  fn regprocedure;
  src text;
begin
  for item in select * from (values
    ('public.notify_campus_event()',          'New on your campus: ',                          'New in your community: '),
    ('public.notify_on_study_room_change()',  'Someone in your campus group claimed ',         'Someone in your community claimed '),
    ('public.notify_on_study_room_change()',  'Finish the hand over in the campus booking system.', 'Finish the hand over in the booking system.')
  ) as t(sig, old_text, new_text)
  loop
    fn := to_regprocedure(item.sig);
    if fn is not null then
      src := pg_get_functiondef(fn);
      if position(item.old_text in src) > 0 then
        execute replace(src, item.old_text, item.new_text);
      end if;
    end if;
  end loop;
end
$do$;

-- 5. App review account: its test Takes are friends only ---------------------------------------
-- The two Takes were written as Course Connect posts. Set them to friends so real members do not see
-- test posts. The reviewer still sees its own posts. To remove them instead, use section 3 of
-- supabase/seed/remove_launch_seed.sql.
do $do$
begin
  if to_regclass('public.feed_posts') is not null then
    update public.feed_posts
       set audience = 'friends'
     where audience <> 'friends'
       and body like 'Test member post.%'
       and user_id in (select id from auth.users where lower(email) = 'appreview@uniblueprint.ie');
  end if;
end
$do$;
