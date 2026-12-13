# Launch day: publish issue 1 and retire the preview

Issue 1 ("Ireland 2026 by UniBlueprint, Issue 001") goes live on 26 December 2026. Until then a temporary Preview edition is what members see.

## How the app chooses the issue

`get_current_weekly_issue()` returns the published issue with the latest `week_of`. Nothing else decides it. I read the live function on 25 November and it matches `20260829160000_weekly_blueprint.sql`. The live database had no issues at that time.

| Issue | issue_number | week_of | published |
|---|---|---|---|
| Ireland 2026 Preview | 0 | 2026-11-23 | true (shows now) |
| Ireland 2026 | 1 | 2026-12-21 | false (locked) |

So the preview shows now. The moment issue 1 is set to published, its later `week_of` wins and it takes over. Setting the preview to unpublished is tidy up, not a requirement.

Two things can break this, so check them first:
- Any other issue published with a `week_of` after 2026-11-23 will beat the preview. Any other issue published with a `week_of` after 2026-12-21 will beat issue 1.
- The seed files never change `published` on a second run, so re-running them cannot bring the preview back after you retire it.

## Before launch day (any time from 14 December)

1. Check the state. In the Supabase SQL editor:

```sql
select issue_number, week_of, theme, published,
       (select jsonb_array_length(c.content -> 'pages')
        from public.weekly_issue_content c
        where c.issue_id = wi.id and c.page_key = 'wrapped') as pages
from public.weekly_issues wi
order by week_of desc;
```

You should see issue 1 unpublished and issue 0 published.

2. Finish the pages in the Founder Dashboard, Weekly Blueprint editor, issue 1, "Wrapped pages (JSON)". Tap Save, the editor checks the JSON and tells you what is wrong. Refresh the December page on the Months pages first: it was written on 23 November and says "is already in the diary", and 1 to 5 December and 9 December will be past by 26 December.
3. Run the checker on the file, and on a copy of what is in the editor:

```
node docs/release/weekly-issue-1/validate-issue.mjs docs/release/weekly-issue-1/issue-1-locked.json
```

4. Add the awards page. It is not in the seed. Open `docs/release/weekly-issue-1/launch-day-add-awards.sql`, check the nominees, run it in the SQL editor. It is safe to run twice. Make sure the voting window flags are set, as in `awards-voting.md`:

```sql
select key, value from public.app_flags where key like 'awards_%' or key = 'capsule_open_at';
```

5. Look at issue 1 as a founder. Issue 1 is unpublished, so the normal Weekly Blueprint screen will not show it. Use the editor to read the pages. Do not publish it early as a test: publishing sends the notification to every member. With the new migrations applied, the editor's "Open as a reader" button opens any issue, published or not, for founder and Operations, in the app's real reader.

## Recommended: schedule it for 26 December, 09:00 Dublin time

This needs the four weekly migrations applied first (see `writer-guide.md`, section 9). Then issue 1 can be set up days ahead and goes live by itself at 09:00 Dublin time on 26 December 2026 (09:00 UTC, because Ireland is on winter time then).

How it works:
- Setting `published = true` with a `publish_at` in the future does not show the issue yet. Until `publish_at` passes, `get_current_weekly_issue()` and the member read rules still return the Preview edition (issue 0). At 09:00 issue 1 takes over without any other change.
- A job (`weekly-notify-due-issues`, pg_cron, every minute) sends "The Weekly Blueprint is out" within a minute of `publish_at`. The issue records `notified_at` in the same statement that claims it, so the notification can never go out twice, even if you unpublish and publish again, or two things run at once.
- Issues that were already published when the migration ran are marked as notified, so nothing is re-sent for them.

In the website editor (Tools tab, The Weekly Blueprint, issue 1): ask for a review, approve (the founder can approve their own work), then on the Publish tab choose 26/12/2026 09:00 and press Schedule. The status pill reads "Scheduled". The editor refuses a time in the past and any issue with check errors.

Or in the SQL editor, which is the same thing and skips the approval step (the approval rule applies to people using the website, not to the database owner):

```sql
update public.weekly_issues
   set publish_at = '2026-12-26 09:00:00 Europe/Dublin',
       published  = true
 where issue_number = 1;
```

Check it:

```sql
select issue_number, published, publish_at, notified_at, preview_only
from public.weekly_issues order by issue_number;
-- issue 1: published true, publish_at 2026-12-26 09:00:00+00, notified_at null until 09:00.
-- Before 09:00 this still returns the Preview (issue 0):
select issue_number from public.get_current_weekly_issue();
```

Silent launch: set `notified_at` before publishing and nobody is notified (the job and the trigger both skip an issue that has `notified_at`).

```sql
update public.weekly_issues set notified_at = now() where issue_number = 1;
```

To send it later anyway, use "Send the notification now" in the editor, or clear it: `update public.weekly_issues set notified_at = null where issue_number = 1;` and the next minute's job sends it (only if the issue is live).

Check pg_cron is on: `select jobname, schedule, active from cron.job where jobname = 'weekly-notify-due-issues';` It must return one active row. If it returns nothing (pg_cron off), the issue still goes live on time but the notification does not send. Run `select public.weekly_notify_due_issues();` after 09:00, or press "Send the notification now".

To cancel before 09:00: `update public.weekly_issues set published = false, publish_at = null where issue_number = 1;` (or Unpublish in the editor). Members never saw it.

The manual switch below still works exactly as before and is the fallback if the schedule has a problem (for example if the migrations could not be applied in time). With the new migrations in place the manual switch also respects `notified_at`: the notification is sent once, at that moment.

## The switch by hand (fallback)

Run this in the Supabase SQL editor. It is one transaction, so members never see a gap.

```sql
begin;
  update public.weekly_issues set published = true  where issue_number = 1;
  update public.weekly_issues set published = false where issue_number = 0;
commit;
```

Publishing issue 1 sends every member the "The Weekly Blueprint is out" notification, with the body "Ireland 2026". That is wanted on launch day. If you want it silent, set `notified_at` first (works with and without the new migrations once they are applied):

```sql
update public.weekly_issues set notified_at = now() where issue_number = 1;
```

Before the new migrations are applied, the only silent route is to switch the trigger off, run the block, and switch it back on:

```sql
alter table public.weekly_issues disable trigger trg_notify_weekly_issue_published;
begin;
  update public.weekly_issues set published = true  where issue_number = 1;
  update public.weekly_issues set published = false where issue_number = 0;
commit;
alter table public.weekly_issues enable trigger trg_notify_weekly_issue_published;
```

## Check it

1. In SQL:

```sql
select issue_number, week_of, theme, jsonb_array_length(content -> 'wrapped' -> 'pages') as pages
from public.get_current_weekly_issue();
```

It must return one row, issue_number 1, theme "Ireland 2026", and the page count you expect.

2. In the app: open the Weekly Blueprint. Pull to refresh (the app can cache for a few minutes). You should see:
   - The cover "Ireland 2026, by UniBlueprint, ISSUE 001" and the snippet tiles.
   - The contents page with every section.
   - On the Months timeline, tap a row. It must jump to the matching two month page.
   - A Top 10 page, a recap page and a stacked page (Croke Park summer). Give your take opens a Take with the tag "Ireland Wrapped 2026".
   - The UBP Awards section and, from 26 December, the Vote button (it only shows when voting is open).
   - No "Preview" wording anywhere.
3. Check light and dark mode on one story page and one recap page.

## If something is wrong, roll back

```sql
begin;
  update public.weekly_issues set published = false where issue_number = 1;
  update public.weekly_issues set published = true  where issue_number = 0;
commit;
```

Members go straight back to the preview. Fix the pages in the editor and switch again. With the new migrations, the notification fires only once per issue (`notified_at`), so a rollback and a second switch stay quiet by themselves. Without them, each time an issue goes from unpublished to published the notification fires again, so wrap the block in the disable trigger and enable trigger lines above.

## Known app points to settle before the freeze

- The cover shows "ISSUE" plus the issue number padded to three digits, and a zero or missing number shows 001. So the Preview (issue_number 0) shows "ISSUE 001" on its cover, and the header strip of the Weekly Blueprint screen reads "ISSUE 0". The preview cover byline is "A preview by UniBlueprint". If that is not enough, the app can show "PREVIEW" when the issue number is 0.
- The recap page has no Add your memory button yet (see `section-format.md`).
