# Switch on checklist

Everything that is hidden for store review, and how to turn it on safely. Written for the founder.

How switches work: each one is a row in `public.app_flags`. Change them in the phone portal, Tools, Switches (Founder, Co-director, Admin and Operations can). The app reads them on open and every 10 minutes at most, so a change reaches phones within about 10 minutes, no new build. If the database cannot be reached the app uses the safe default in the "Off" column. Founders also get a **Switches self check** at the bottom of the panel that shows what the app is actually reading.

Before you turn anything on, apply the migrations it needs (they have not been applied to production by this stream). A migration list is at the end.

Dates here are for reference. I have not invented any submission or review dates. Where a store date matters it says "to confirm".

## 1. Coming soon tiles (`coming_soon_tiles`, default off)

What it is: one switch for every "coming soon" tile, sheet and label.

Members see, off: none of them. On: the items below, each with the copy "Stay tuned. Coming soon."

| Where | What shows when on |
|---|---|
| Course Connect | A "Coming soon" section: six tools (Writing help, Referencing, Weekly planner, Assignment tracker, Research skills, Academic honesty) and four across Ireland cards (Graduate network, CAO course guide, Apprenticeship connect, Industry pathways). Names live in `constants/courseConnectSoon.js`. |
| Campus Connect boards | Erasmus and Life as an International Student tiles, greyed. Hidden from the post picker either way. |
| Explore | A "Coming soon" bundle: Alumni, Campus Radio, Trivia night, Campus Bingo. Each opens a sheet. |
| Ad Board, Deals | A "More deals coming soon" notice. |
| Ad Board partner ads | "Contact details coming soon" on partner ads with no contact details. |
| Lifestyle | Near me chip, Map button, map teaser, grey pins on the map, "More partners joining soon" group of 27 locked cards. |
| Lifestyle collection tiles | "Photo coming soon" tag where a partner has no image. |
| Coach profile | A booking note that says "coming soon" shows instead of being hidden. |
| Weekly Blueprint | The fashion page heading can read "Coming soon". That file belongs to the Weekly stream and was not checked against this switch. |

Must be true first:
- The 27 locked Lifestyle cards currently show the real brand name (the masked name helper exists but the card no longer uses it). Turning this on names 27 brands as "joining soon". Get each brand's permission first, or ask the Lifestyle stream to mask the names. This is a founder decision.
- Every sheet and row should be something you are happy to promise.

Test after turning on (use a test account, force close and reopen, wait for the 10 minute cache or use the self check):
1. Course Connect: scroll to the bottom, the Coming soon section appears. Tap a card, nothing breaks.
2. Explore: Coming soon bundle appears, each row opens a sheet.
3. Campus Connect: Erasmus tile is greyed and does not open a board.
4. Lifestyle: Near me, Map and the locked group appear.
5. Turn it off again and confirm they all disappear.

Light and dark both need a look.

## 2. Foundation (`foundation_visible`, `foundation_ordering_enabled`, `foundation_production_starts_at`)

- `foundation_visible` (default on): Foundation shows in the apps. Off hides it everywhere, search, onboarding wording (four places instead of five), blog and FAQ lines included.
- `foundation_ordering_enabled` (default off): web only. Off: the website says "Ordering opens in January". On: members can pay on the website. The apps never take payment.
- `foundation_production_starts_at`: orders paid before this wait in a queue. Read by the database.

Must be true first: migration `20261213100000` applied, Stripe Foundation checkout tested, handlers ready. The Foundation checkout function reads the switch, so the server enforces it.

Test: with ordering on, place a test order on the website. Confirm the Switches panel summary line shows it in the queue. Confirm iPhone and Android show no price or order button.

## 3. Pro free period and checkout (`pro_free_until`, `pro_checkout_open_at`)

- `pro_free_until` default 2027-01-31. Every signed in account counts as Pro until the end of that day (UTC).
- `pro_checkout_open_at` default 2027-02-01 00:00 UTC. Decided: Pro checkout stays closed until 1 February 2027. It is a switch, not hard coded.

What members see:
- Until 31 January: "Pro is free for everyone until 31 January 2027" on Pricing and the Ad Board trial card.
- The free period ends while the app is open: the app re-checks at the moment it ends, so Pro gates close without a restart.
- Web, 1 February onwards: Pricing buttons read "Get Pro, monthly" and "Get Pro, yearly". Before then they read "Free until 31 January" and do nothing. The website reads the switch live. Plans are named Free, Pro monthly, Pro yearly. "Premium" is not a plan name any more.
- iPhone and Android: never any price or buy link, before or after. After the free period a member without a paid plan sees the Pro screens as locked with a plain message and no way to buy. This is the store rule (`constants/platformPolicy.js`). It is also the biggest decision below.

Must be true first:
- **Server enforcement (closed in code, deploy needed).** The Pro checkout function is `create-checkout-session`. It now reads `pro_checkout_open_at` with the service role and returns 403 before that time, with the date in the reply. If the switch row is missing it falls back to 1 February 2027. This is written but NOT deployed. Redeploy `create-checkout-session` (see `deploy-edge-functions.md`). Until it is deployed, a direct call to the old function would still work.
- **Free period and checkout line up.** The free period ends at the end of 31 January UTC and checkout opens at 00:00 on 1 February UTC, so there is no gap. Dublin time is the same as UTC in winter.
- Stripe prices 6.99 euro a month and 49.99 euro a year exist in live mode.

Test (use a test account on web): set `pro_checkout_open_at` to a time two minutes ahead, open Pricing, watch the buttons change without a reload. Then set `pro_free_until` to yesterday on a test copy of the data and confirm gated screens lock. Reset both.

Founder decisions:
1. What should an iPhone or Android member who is not paying see after 31 January on a Pro screen? Today: a neutral line and nothing else. Apple and Google both allow this. Option: a plain "Manage your plan on the website" line, which Apple may not allow. To confirm with store guidance.
2. Pro costs money from 1 February on the web only. Members who signed up on a phone only will find out from email or the website. Plan the email.

## 3b. Download page store links (`store_url_ios`, `store_url_android`)

Two text switches in the Launch group of the Tools tab (new migration `20261214000100_launch_store_link_switches.sql`). Empty means "not live": the website says "Coming to iOS and Android on 26 December 2026" and shows the waitlist. On launch day paste each store address (https only) into the switch. The Download page, home, footer and waitlist then show real store buttons within about a minute, with no deploy. If only one is filled, only that badge goes live. This replaces editing `src/config/launch.js`. Clear the value to roll back.

## 4. Follow on partner and coach profiles (`partner_follow_enabled`, default off)

Off: no Follow button. On: Follow shows on partner and coach profiles, with notifications when a followed partner posts.

Must be true first: migrations `20261015110030_partner_follows`, `20261015140500_partner_follow_notifications`, `20261127100000_partner_coach_follows` applied.

Test: follow a partner and a coach with two test accounts, unfollow, check the follower count and the notification. Check that blocked users cannot follow.

## 5. Priority events (`priority_enabled`, default off)

Off: no Priority tiles on Explore or Campus Connect. On: Priority events, tiers and Get tickets (opens the website, never pays in the app, so it is allowed on iPhone and Android).

Must be true first: migrations `20261119120000`, `20261121200000` (Stripe Connect), `20261121500000` applied. Priority terms signed off by Legal. A real Stripe Connect account for the organiser. At least one real event row added by staff.

Test: open an event, tap Get tickets, buy on the website with a Stripe test card, confirm the ticket email. On iPhone and Android confirm no price shows in the tier list and that tickets still open on the website. Cancel the event and confirm refund text.

## 6. Kobo card (`kobo_visible`, default on, new)

Default on, because Kobo is a confirmed partner. Off: no Kobo card on the Explore partner strip. On: the Kobo waitlist card.

Founder confirmed the partnership (13 Dec 2026). The card keeps Kobo's own wording (waitlist, test money only). Migration `20261217000100` applied (adds the switch).

Test: open Explore, the strip shows Kobo, tapping opens the Kobo screen. Turn off and confirm it goes.

## 7. Example tutors and example listings (`example_tutors_visible`, `example_listings_visible`, default on, new)

These keep today's behaviour. They show clearly labelled examples ("From UBP") on Ad Board baskets until there are real ones. Turn each off when there are enough real tutors or listings. If off and there is nothing real, members see an empty state with a way to post.

Test: turn tutors off, open Tutors, you see only real tutors or the empty state. Same for Marketplace Buy and sell.

## 8. UBP Awards (`awards_voting_opens`, `awards_voting_closes`, `awards_results_visible`)

- Voting is open only between the two timestamps. A missing value means closed. The database checks the window again, so the app cannot be tricked.
- Results are for Founder and Operations until `awards_results_visible` is on.

Enter the times in the Switches panel as `2027-01-04 09:00` in Dublin time. Test: set a window around now with a test account, vote, close the window, vote again (should be refused), then switch results on and check a member sees them.

## 9. Time Capsule (`capsule_open_at`)

The "Note to your 2027 self" screen. Notes are locked until this moment. The app asks the database (`my_time_capsule()`), so a phone with the wrong clock cannot open it early. The Explore row no longer names a date.

Must be true first: migration `20261124100000` applied and the value set.

Test: write a note on a test account, check it will not show before the time, move the time to the past on a test copy, check it opens.

## 10. Live (not a switch)

Live is on. It takes photo moments only (no sound, no video) with the camera permission that the submitted builds already declare. Composer Live, Live archive (Profile and My Blueprint), viewer and compose screens are registered. Nothing to turn on. A Live that records sound needs a new build with a microphone permission and a store privacy update. That is not part of this release.

## 11. Things that must NOT be flipped

These use `IS_NATIVE` or `NATIVE_NEUTRAL_BILLING` (`app/src/constants/platformPolicy.js`). They are store rules, not copy.

Must stay as is on iPhone and Android: `ProUpgradeGate`, `PricingScreen`, `FoundationCheckoutModal`, `CoachCheckoutModal`, `BoardListingCheckoutModal`, `PostAdModal` paid ads, `PostListingSheet`, `PostFormModal` paid options, `CoachProfileScreen` pricing and booking (only in person coaching keeps a booking link), `featuredContent` price labels, `partnerCards` price text, `TrialHero` and the Ad Board lead card, Pro lines in `FAQsScreen`, `OutputDetailScreen`, `PageContent` (Weekly), the launch pricing blog article, `foundation_open` notifications.

Safe copy and layout only: `BlueprintTourScreen`, `WelcomeScreen`, `HelpScreen`, `ProfileScreen` wording, `plainCopy`.

Priority tickets are the one planned exception: tickets are real world events and are never bought in the app.

## 12. Migrations to apply, in order, before switching

| File | What it does | Needed for |
|---|---|---|
| `20261015110030_partner_follows` and `20261015140500_partner_follow_notifications` | Follow tables and notifications | Section 4 |
| `20261119090000_app_flags`, `20261120001100_app_flags_seeds`, `20261120600000_release_flags_pro_free_trading_removal` | Flags table and seeds | all |
| `20261119120000_priority_ticketing`, `20261121200000_priority_stripe_connect`, `20261121500000_priority_event_cancelled_status` | Priority | Section 5 |
| `20261124100000_time_capsule_notes` | Time capsule | Section 9 |
| `20261127100000_partner_coach_follows` | Follow on coaches | Section 4 |
| `20261213100000_switchboard_and_foundation_queue` | Switch catalogue, Foundation queue | Sections 2, 3 and the Switches panel |
| `20261214000100_launch_store_link_switches` (website stream) | Catalogue rows for the two store link switches, empty by default. Inserts only. | Section 3b |
| `20261214000200_launch_text_cleanup` (website stream) | Reworded welcome notification, featured captions, Campus Pulse prompts, campus wording in two notification functions, review account Takes set to friends only. Guarded updates, safe to run twice. Apply `20261121500100` first. | Neutral wording |
| `20261217000100_app_switch_catalogue_more` (new, this stream) | Adds catalogue rows and starting values for `kobo_visible`, `example_tutors_visible`, `example_listings_visible`. Inserts only, never changes a value you already set, safe to run twice. Tested on a scratch Postgres. | Sections 6 and 7 |
| `20261218000200_library_filters` (new, held) | Adds optional `sector` and `county` columns to `shared_notes` and `past_papers`, plus the switch `library_filters_enabled` (starts off). Additive only. Apply after Apple approves, then turn the switch on in the phone portal. | Library filters |
| `20261218000300_community_boards` (new, held) | Creates `community_posts` for the apprentice, worker and gap year boards, with row level security (own community only), a text guard and the switch `community_boards_enabled` (starts off). Tested twice on a scratch Postgres: community isolation, UBP rows visible to all, text guard, bad board key and spoofed user all blocked. Apply after Apple approves, add the starter posts, then turn the switch on. | Community boards |

Undo for the new one: `delete from public.app_flag_defs where key in ('kobo_visible','example_tutors_visible','example_listings_visible');`

## 13. Checks run on this branch

Run in the worktree on branch `polish-s3-app`.

| Check | Result |
|---|---|
| `npx eslint --no-ignore` on the 91 changed app files, from the repo root | 12 errors, 24 warnings. Four errors are the expected `require()` image asset errors. The other six errors are in lines that this branch did not write (ScreenHeader 127, useAppFlags 114, BoardDetailScreen 378 and 428, HomeScreen 199, ModuleQAScreen 261, checked with git blame). Warnings are hook dependency and fast refresh notes. |
| `npx eslint` on changed src files (without `--no-ignore`) | Every app file is ignored by the root config, so it checks nothing. The `--no-ignore` run above is the real check. |
| `npm run build` (website) | Passes. |
| `npx vitest run` | 14 files, 150 tests, all pass. These are website tests. The app has no unit tests. |
| `npx expo export --platform android` | Passes, one Android bundle, 12MB. Output folder deleted. |
| Migration `20261217000100` on a scratch Postgres | Run twice, no error, rows as expected. Scratch database dropped, scratch server stopped. |

Not run: a real device or simulator, the card gallery with flags on, a dark mode review on a phone, any production system.
