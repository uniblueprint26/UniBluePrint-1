# App final audit (S3 polish stream)

Branch: `polish-s3-app`. Scope: `app/src`, JavaScript only, safe to ship over the air (OTA). No change to `app/app.config.js`, `app/eas.json`, native plugins or permissions. Nothing was applied to production. Nothing was pushed.

Inputs: `audit-looks-copy.md`, `audit-functionality.md`, `audit-compliance.md`, `audit-build.md`, `coming-soon-inventory.md`, and a fresh read of `app/src`.

Status words: Fixed (changed in this branch), Explained (left on purpose, reason given), Open (needs a decision or another stream), Not verified (changed but not run on a device).

Nothing here was run on a phone or simulator. Checks that were run are listed at the end.

## A. Fixed in this stream

| Id | File | What was wrong | Fix | Status |
|---|---|---|---|---|
| S3-01 | `constants/userTypes.js`, `CampusConnectScreen`, `CampusBoardsScreen`, `BusySpotsScreen`, `StudyRoomsScreen`, `CommuteBuddyScreen` | Campus Connect wording assumed college ("your campus", "All 18 boards", "Campus ranked" for everyone). | New `communityWords(userType)` helper. College: your campus. Apprentice: your apprentice group. Worker: your industry group. Board count is derived, not typed. "Campus ranked" tile only for college. | Fixed, Not verified on device |
| S3-02 | `CourseConnectScreen` (rebuilt), `constants/courseConnectSoon.js`, `ComposerScreen`, `CourseBoardPickerModal`, `ModuleQAScreen` | Course Connect looked like a course tool list, had hard coded sample discussions, a "Coming soon" block always shown, and a picker bug: the Q and A key opened "Board not found". | Share row (Take, Post, Clip, Live) opens the composer with Course Connect already chosen (`initialAudience`). Real sections only: interests, Ask and answer, Groups, Learning, Pulse, Busiest right now, Popular notes. Coming soon cards sit behind `coming_soon_tiles`. Picker bug fixed. "Module Q&A" is now "Q and A". Unused `FeatureCard` and `MockContentBanner` deleted. | Fixed, Not verified on device |
| S3-03 | `courseConnectBoards.js` | Titles and taglines said "college", "module", "Cross-Ireland Project Collaboration", "Public College Reviews". | Neutral: Boards, Notes, Past papers, Study groups, Projects, Industry talk, College reviews. Taglines say "across Ireland" and "members". | Fixed |
| S3-04 | `BoardDetailScreen`, `AdBoardBasketScreen` | A failed load showed an empty list with no way to retry. Deals and jobs empty states were plain text. | `ErrorState` with Try again, `EmptyState` with a next step. | Fixed |
| S3-05 | `searchIndex.js`, `SidebarDrawer`, `GlobalSearchScreen` | Search showed Foundation entries when Foundation is off, and had no Marketplace entries. CV chip showed with Foundation off. | Foundation entries follow `foundation_visible`. Marketplace entries added. Chip height 44. | Fixed |
| S3-06 | `OnboardingScreen` | "The five places" shown when Foundation is hidden. | "four places" or "five places" from the flag. | Fixed |
| S3-07 | `WelcomeScreen`, `BlueprintTourScreen` | Course Connect and Campus Connect shared one slide, gold used for non money, typed counts that go stale, dots with no label. | Two slides (Course Connect uses the Irish flag icon, Campus Connect the building). Gold replaced. Plain copy. Dots labelled and 44pt. | Fixed |
| S3-08 | `constants/adBoardContent.js`, `lib/adBoard.js`, `TrialHero.jsx` | Trial hero said "student-founded", no plan names, example cards showed a "€?" price. | Headline "The trial is free." with "All services are half price during the free trial." Plan labels "Pro, monthly" and "Pro, yearly". "Pro is free until {date}" line from the flag. Placeholder prices removed. | Fixed |
| S3-09 | many files | Touch targets under 44pt on close, back and dismiss buttons. | hitSlop or size raised on about 60 controls. `AppHeader` icon buttons reach 44 high. `PageTitle` fits long titles. | Fixed. Header right side buttons are 34 to 40 wide on small phones, height reaches 44 by hitSlop. Explained |
| S3-10 | `SpotlightCarousel`, `WelcomeScreen`, `BlueprintTourScreen`, signup `StepDots`, `PricingScreen` | Pagination dots had no accessible name. | "Show slide N of M", "Step N of M", plan names. | Fixed |
| S3-11 | `useAppFlags.js` | The free Pro period ending only took effect on the next unrelated render. No helper for the checkout date. No list of switches. | `useTickAt` re-renders at the moment. `useProCheckout()`. `SWITCH_CATALOGUE`, `describeSwitch`, `listSwitchStates`. Safe defaults added for new flags. | Fixed |
| S3-12 | `PricingScreen`, `ProUpgradeGate`, `TrialHero` | "Premium" used as a plan name. Gold border, badge and crown for non money. No "when does checkout open" state. Dots unlabelled. | Plans are Free, Pro monthly, Pro yearly. Web buttons read "Opens 1 February" until `pro_checkout_open_at`. No gold is used. Prices are plain text. iPhone and Android still show no prices or buy links. | Fixed |
| S3-13 | `FAQsScreen` | Said "Premium features", assumed college ("Which universities"), long sentences. | Plain copy. New answers for Course Connect, Campus Connect, Verified by UBP, who can join. Pro dates come from the flag. Prices only on web. | Fixed. Legal lines listed in section D |
| S3-14 | `components/ui/VerifiedTick.jsx` | No stated meaning for "Verified by UBP" (compliance G15, O10). | `VERIFIED_MEANING`: "We check the person or business is who they say they are and that they run the service they list." Same wording as the website safety page. Used in the FAQ and as the tick's accessibility hint. | Fixed. Founder and Legal must confirm it is true for every ticked partner and coach |
| S3-15 | `data/blogPosts.js`, `BlogScreen`, `ArticleScreen` | Campus Connect guide assumed college boards (Housing, Carpool). CAO 2026 changes post out of date. No "Posted by UBP". | Both removed from the app copy. "Posted by UBP on {date}" on every article. | Fixed. `BlogRow.jsx` was not touched (restricted), it still shows no label |
| S3-16 | `exploreCatalog.js` | "Societies", "Student discounts", "Freshers guide" and a time capsule line that said "1 January" (the date is a flag). | Clubs and groups, Discounts, Getting started. Capsule line no longer names a date. | Fixed |
| S3-17 | `components/budgeting/*` | Pale hard coded backgrounds (green, red, amber) and navy borders vanished or clashed in dark mode. | Theme colours for success, warning, destructive and borders. | Fixed, Not verified in dark mode on device |
| S3-18 | `SpotlightCarousel`, `SidebarRail`, `homeStyles`, `AboutScreen`, `BoardDetailScreen`, `homeActivityFeed` | Gold used for things that are not money. | Cream or navy. | Fixed. See open list for remaining gold |
| S3-19 | `PartnerStrip` | Kobo card hidden by the coming soon flag, but Kobo moves money and needs its own permission. | Own switch `kobo_visible`, default off. | Fixed |
| S3-20 | `AdBoardBasketScreen` | Example tutors and example listings could not be switched off once real ones exist. | Switches `example_tutors_visible` and `example_listings_visible`, default on (as today). Empty states when off and nothing real. | Fixed |
| S3-21 | `MyBlueprintScreen` | "Live archive" row said "soon" (only with coming soon on) but Live archive is a real screen. Turning coming soon on would have shown a false label. | Row is real, opens the archive. | Fixed, Not verified on device |
| S3-22 | `PostAdModal` | Course Connect was listed second. | Course Connect first. | Fixed. "Across Ireland" still duplicates it, product decision |
| S3-23 | `SwitchesPanel` | Switches that are on by default showed as off. No way to see what the app is really reading. | Shows the effective value. Confirm prompts for risky switches. Founder only "Switches self check". | Fixed |
| S3-24 | `supabase/migrations/20261217000100_app_switch_catalogue_more.sql` | The three new switches needed catalogue rows. | Inserts only, safe to run twice. Tested on a scratch Postgres twice. | Fixed. Not applied to production |

## B. Known items from earlier audits

| Id | File | What was wrong | Fix | Status |
|---|---|---|---|---|
| H5 (looks-copy) | welcome, tour, several screens | College assumptions. | Done above (S3-01, S3-02, S3-07, S3-13). Remaining screens listed in section C. | Mostly fixed |
| M11 (looks-copy) | `PostAdModal.jsx` | Campus Connect offered as an ad place. | The Campus option was already gone. Course Connect now first. | Fixed in part, product decision on "Across Ireland" |
| M12 | Marketplace and older headers | Different header. | Not changed. Structural, needs a device to check. | Open, left on purpose |
| L9, L10 | Welcome card colour, Explore partner pill | Device check, partner art. | Not changed. | Open |
| G15, O10 (compliance) | Verified ticks | No stated meaning. | Sentence written (S3-14). Proof for each ticked partner is a founder task. | Open for founder |
| A14, O13 (compliance) | `ProUpgradeGate` on native | After 31 January a non paying member on iPhone or Android sees a Pro gate with no way forward, by design (no steering). | Message is neutral. See decision 1 in the switch on checklist. | Explained, founder decision |
| Coming soon rows 1 to 20 | see `coming-soon-inventory.md` | Stale after rebuilds. | Status note added to the inventory file. | Fixed (doc) |

## C. Not changed, and why

| Id | File | What | Why | Status |
|---|---|---|---|---|
| S3-X1 | `components/lifestyle/**`, `coachProfile/**`, `ElevationScreen`, `components/elevation/**`, partner data, `lib/roster*`, Weekly Blueprint files, `BlogRow`, `LoadingScreen` | Restricted by the brief. | Other streams own them. | Explained |
| S3-X2 | `LifestyleScreen` clear button (32pt), `AvailabilityScreen` arrow buttons (24pt, staff) | Under 44pt. | First is restricted. Second is staff only. | Fixed 14 Dec: search clear button is now 44pt, the staff time arrows keep their look and get a 44pt touch area (hitSlop). Not verified on device |
| S3-X3 | `PartnerMap.jsx`, `FeedKit.jsx` `AvatarRing`, `FormControls.jsx` accent pill, `PartnerTierBadge`, `FoundingPartnerBadge`, `priorityTheme.js`, rating stars | Gold on things that are tier, rating or brand art rather than money. | Needs a design call. Dark mode contrast for navy on pin colours needs a device. Priority has its own theme on purpose. | Open |
| S3-X4 | Budgeting `GOLD` constants in `ExploreScreen`, `MyBlueprintScreen`, `ExploreBundleScreen`, `SplitBillScreen`, `NotificationsScreen` | Gold on money rows only. | This is the allowed use. | Explained |
| S3-X5 | `lib/walletStore.js` `SENSOR_SECRETS_ON = false` | Hidden code switch in Lifestyle. | Restricted. Needs a native permission anyway. | Explained |
| S3-X6 | Adjacent arrow pairs (`EditHomeSheet`, `ImageStrip`, notification steppers, rating stars) | Targets next to each other, enlarging would overlap. | Left as is. | Explained |
| S3-X7 | Splash | `navigation/index.jsx` `SplashScreen` mounts `LoadingScreen` with no `onDone`, so while the session loads after the App.jsx intro, the full animation can play a second time. | `LoadingScreen` is restricted. Needs a short mode there or a plain navy screen in `navigation/index.jsx`. Report only. | Already fixed in commit a00958d: `SplashScreen` uses `LoadingScreen still`, and the intro does not replay |
| S3-X8 | `app.config.js` (read only) | Camera permission is declared (Live). Microphone is blocked on Android and off on iPhone. Live is photo only (`mute`, `mode="picture"`), so nothing is missing. A Live that records sound would need a new build. | No change. | Explained |
| S3-X9 | Remaining "student" wording in older screens (for example College reviews, some Explore lists, Module and Freshers in data) | Still college flavoured. | They sit in college specific tools. Not Course Connect or Campus Connect headings. | Fixed 14 Dec for the national Course Connect boards: Notes tagline, study group labels (Subject or topic, Year or stage). Field keys unchanged. The rest is college only on purpose (College reviews, student rates, student counselling, Erasmus) |
| S3-X10 | Pro checkout function `create-checkout` | Does not read `pro_checkout_open_at`. The app and website show the closed state, the server does not enforce it. | Closed in code by the website stream: `create-checkout-session` now reads `pro_checkout_open_at` and returns 403 before it. Not deployed yet. | Open until the function is deployed, see checklist |

## D. Legal sensitive lines touched

For Legal to read. None of these is new legal wording. Each was kept or only reworded for plain English.

1. `constants/adBoardContent.js` `PLACEMENTS_INTRO`: the sentence that the placements are unpaid is kept as is. Only "student-founded" was replaced with "UniBlueprint was founded by young people in Ireland." Legal to confirm both.
2. `FAQsScreen` refund answer: contact within 48 hours of delivery. Not changed. Must match the Terms 5.5 and the Refund Policy being aligned by the website stream.
3. `FAQsScreen` data answer: "we never sell or share your personal data with third parties". Not changed. Confirm against the Privacy Policy.
4. `FAQsScreen` and `VerifiedTick`: the Verified by UBP sentence (new).
5. `FAQsScreen` Pro line (web only): "6.99 euro a month or 49.99 euro a year. All services are half price during the free trial, and the trial is free."
6. `PricingScreen` footnote: not VAT registered (unchanged), Pro bought on the website.
7. `PostAdModal`: "reviewed within 24 hours" promise (unchanged).

## E. Checks run

See the bottom of `switch-on-checklist.md` for the exact results of lint, build, vitest and the Android export.
