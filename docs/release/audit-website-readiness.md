# Website readiness for the stores (29 November 2026)

Question: is the website ready for what Apple and Google will check, and does it match the changes made in the app?

## Result in one line

The website code is ready. The live site is not: it is 682 commits behind `main`, so the pages the stores need are not live yet. Publish after the founder checks the list below.

## Checks that passed

* Website build passes. Tests pass (19 of 19, after two old tests were updated to the no dash copy).
* Crawl of 74 public pages at desktop and phone size: no dead pages, no console errors, no sideways scrolling on a phone, no dashes in the copy, no "undefined" text.
* Pages the stores ask for all render in the new build: `/privacy`, `/terms`, `/delete-account`, `/child-safety`, `/contact` (support URL), `/help`, `/cookies`, `/accessibility`, `/refund-policy`.
* The website is the only place that shows prices and takes payment. The apps show none. Terms 5.6 says so.

## Not live yet (blocks Google and Apple forms)

| Live address today | Result | Needed for |
| --- | --- | --- |
| uniblueprint.ie/delete-account | Page not found | Google account deletion URL, Apple 5.1.1(v) |
| uniblueprint.ie/child-safety | Page not found | Google child safety standards declaration |

Both exist in the code (`src/App.jsx`). They go live when the site is merged into `main` and Netlify deploys.

## Found and fixed in this audit

1. Privacy Policy did not list coach star ratings. Added. Added the same to the Google Data Safety table in `store-listing.md`.
2. Privacy Policy said Android push goes through "Apple or Google". Now names Firebase Cloud Messaging for Android.
3. Two website tests looked for text that had lost its dash. Updated.

## Open items for the founder

* **Coach ratings are readable by any signed in member, user id included.** The rule `anyone_read_coach_ratings` is `select ... using (true)`. The app only reads the member's own rating, and shows no public average. To close it, change the rule to the member's own rows and give the average through the summary view. It needs a database change, so it is held for the founder's go. Until then the policy says only that ratings are linked to the account and help members choose a coach.
* **Verified ticks (O10).** Needs a written sentence for what "Verified by UBP" means and proof for each ticked partner and coach. Without it, remove the ticks.
* **Download page** still says "coming soon" with two store buttons that do not link anywhere. Fine before launch. On launch day, paste the store addresses into the `store_url_ios` and `store_url_android` switches (Tools tab). See `launch-day-and-email-setup.md`.
* **Legal sign-off** on `policy-changes-for-legal.md` (two new rows added today).

## Reviews and ratings: should Lifestyle get the same as coaches?

Not for launch. Written reviews are user generated content. Apple 1.2 and Google need filtering, report, block and a moderation contact on every review, and a partner can object to what is said about them. Coach ratings are stars only, with no text, so the risk is low. Partner cards stay as they are: no ratings, no prices, a percentage offer, a Report a problem line, and a Report this profile line on the partner page. Revisit star only ratings for partners after launch, once the moderation queue has been working for a few weeks.
