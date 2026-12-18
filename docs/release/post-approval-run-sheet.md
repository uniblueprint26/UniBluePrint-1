# Run sheet: after Apple approves

Nothing in this sheet is done yet. Do none of it until Apple shows "Ready for Sale" or "Approved".

Why the wait: the build under review reads the same database and the same update channel (production) as everything below. Changing either early could change what the reviewer sees.

Date written: Fri 18 Dec 2026. Launch: Sat 26 Dec 2026.

## 0. Before you start

1. Apple status is Approved. Write the time here: ______
2. Take a database backup point (Supabase dashboard, Database, Backups). Note the time: ______
3. Do not change the review login (appreview@uniblueprint.ie).
4. Work in this order. Stop at the first thing that fails and check it before going on.

## 1. Check what is really pending (read only)

File names do not match production versions, because some migrations were applied inside bundled release batches. Compare by name and by what exists, not by version number.

Checked on 18 Dec 2026, read only:

| Already in production | Evidence |
|---|---|
| App flags table and 7 flag rows | `app_flags` exists, 7 rows |
| Partner follows | `partner_follows` exists |
| Campus text guard, `my_institution()` | functions exist, 44 guard triggers |
| Audience aware read policies | policy exists |
| Time capsule, calendar, split the bill, campus toolkit, portal person display | tables exist |
| Min age and DOB required | trigger exists |

| Not in production (truly pending) | Evidence |
|---|---|
| Priority events, tickets, orders | `priority_events`, `priority_tickets`, `priority_orders` missing |
| Awards voting | `award_votes` missing |
| Coach and partner follows for coaches | `partner_coach_follows` missing |
| Switch catalogue and change log | `app_flag_defs`, `app_flag_changes` missing |
| Roster | `roster_coaches`, `roster_partners` missing |
| Weekly Blueprint templates, versions, engagement | `weekly_issue_templates`, `weekly_issue_versions`, `weekly_page_views`, `weekly_poll_votes`, `weekly_saved_pages` missing, and `weekly_issues.publish_at` missing |
| Form alerts | `form_alert_recipients` missing |
| Community boards | `community_posts` missing |
| Library filters | `sector` and `county` columns not present |

Still to check on the day (not confirmed either way): `20261121500100` campus toolkit community and study room notifications, `20261125300100` weekly issue 1 locked seed (production has 1 issue row), `20261209160000` audit performance fixes, `20261210100000` to `20261210300000` role titles and portal team and live tasks. Run each file's own object check first. If the objects exist, skip it.

## 2. Apply the held migrations, in this order

Apply one at a time with the Supabase SQL editor or `apply_migration`. After each, run the check in the right-hand column. Every file is written to be safe to run twice.

| Step | File | Check afterwards |
|---|---|---|
| 1 | `20261213100000_switchboard_and_foundation_queue` | `app_flag_defs` and `app_flag_changes` exist |
| 2 | `20261214000100_launch_store_link_switches` | two store link rows in `app_flag_defs`, empty values |
| 3 | `20261214000200_launch_text_cleanup` | welcome notification wording, review account Takes friends only |
| 4 | `20261217000100_app_switch_catalogue_more` | `kobo_visible`, `example_tutors_visible`, `example_listings_visible` in the catalogue |
| 5 | `20261119120000_priority_ticketing` | `priority_events` exists |
| 6 | `20261121200000_priority_stripe_connect` (after 5 only) | new Stripe columns present |
| 7 | `20261121500000_priority_event_cancelled_status` (after 5 only) | cancelled status accepted |
| 8 | `20261124000000_award_votes` | `award_votes` exists |
| 9 | `20261127100000_partner_coach_follows` | `partner_coach_follows` exists |
| 10 | `20261215000100`, `20261215000200`, `20261215000300` roster tables, admin functions, seed | `roster_coaches`, `roster_partners` exist |
| 11 | `20261216000100` to `20261216000400` weekly scheduling, templates, engagement, built-in templates | `weekly_issues.publish_at` exists, templates listed |
| 12 | `20261218000100_form_alerts` | `form_alert_recipients` exists |
| 13 | `20261218000200_library_filters` | `sector` and `county` on `shared_notes` and `past_papers`, switch row added (off) |
| 14 | `20261218000300_community_boards` | `community_posts` exists with row level security on, switch row added (off) |

Then run Supabase advisors (security and performance) and read the results. Fix nothing in a hurry. Note anything new.

Undo for the two new ones is in each file header. Both are additive, so leaving them in place is harmless.

## 3. Deploy the six changed edge functions

Changed in the repo and not yet live: `_shared/formSubmissions.ts` (deploy every function that imports it), `admin-create-login`, `create-checkout-session`, `create-foundation-checkout-session`, `notify-team-submission`, `send-form-confirmation`.

Steps are in `docs/release/deploy-edge-functions.md` (Codespaces or your own computer, access token never pasted into chat). Delete the token afterwards.

Check: the functions list shows a new version time for each. Send one test form on the website and one test checkout in Stripe test mode.

## 4. Publish the app update (over the air)

The polish package changes only JavaScript and assets. `app.config.js`, `eas.json` and `package.json` are unchanged against `main`, so it does not need a store review.

1. Merge is NOT needed for this step. Publish from the branch `claude/website-build-ouh47r`.
2. Publish to the `production` channel with runtime version 1.0.0.
3. Open the app on your own phone, force close it twice (the first open downloads, the second runs it). Confirm the new Course Connect (For you right now, Goal spaces) and the new college links appear.
4. Check light and dark.
5. Check the review login still works.

If anything looks wrong: republish the previous update (EAS dashboard, Updates, roll back).

## 5. Turn the switches on (phone portal, Tools, Switches)

All start off or empty. Turn on one at a time, test on your phone, then the next.

| Switch | When | Test |
|---|---|---|
| `library_filters_enabled` | After step 13 and the app update | Add a resource with a county, filter by it |
| `community_boards_enabled` | After step 14 and the app update | Apprentice, worker and gap year test accounts each see their own boards, starters show "From UBP", a post shows only inside its own community |
| `store_url_ios`, `store_url_android` | Launch day, once the store pages are live | Download page buttons open the right store |
| `partner_follow_enabled`, `priority_enabled`, awards switches, `coming_soon_tiles` | Only if you decide to. See `switch-on-checklist.md` sections 1 to 9 | As listed there |

Do not flip anything in section 11 of the switch-on checklist (store rules).

## 6. Website (launch day)

1. Set the store link switches (step 5).
2. Merge to `main` only when you say "merge it". Netlify deploys `main`.
3. Website launch switch is `src/config/launch.js`. Confirm it is set the way the launch day doc says.
4. Check the home page, download page, Foundation page, child safety page, on a phone.

## 7. TestFlight

Not before steps 1 to 5 are done and checked. Then add the team. One group at a time.

## 8. Decisions that are still yours

| | Decision |
|---|---|
| F1 | Foundation checkout charges standard prices while the site says half price in the free trial. Fix the checkout or change the wording before ordering opens. |
| Pro gate | What happens to free Pro members on the iPhone app after 31 Jan 2027. |
| Verified tick | What proof is needed before a tick shows. |
| Child safety page | Whether a personal email goes on it. |
| Website dark mode (O1) | Build it or leave it. |
| Workplace rights starters | Legal sign-off given in chat on 18 Dec. Keep a note of it. |
| 19 colleges with no verified link | They fall back to a search link. Check against the real college list. Also check the Ballsbridge and Ballyfermot mismatch for `bcfe`. |

## 9. Go and no-go

Go when: Apple approved, migrations 1 to 14 checked, functions deployed, update published and tested on a real phone, review login still works, advisors read.

No-go (stop and ask) if: a migration errors, the review login stops working, the update shows a blank screen, or the advisors show a new security warning.
