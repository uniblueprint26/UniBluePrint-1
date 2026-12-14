# Website final audit

Written 14 December 2026 by the website stream (S4) on branch `polish-s4-web`. Nothing here has been deployed or applied to production. The app was not touched.

Method: read the code of every routed page, then crawled 71 public routes at 1280 px and 390 px with Playwright against a production build (console errors, sideways scroll, broken internal links, images without alt text, heading count, banned words and dashes in visible text). The crawl read visible text only, so text inside collapsed FAQ items was checked by searching the source instead.

Status words: Fixed (in this branch, goes live when merged), Pending (fixed in code, needs a deploy or migration by hand), Open (not fixed, reason given), Founder (needs a decision).

| Id | Page | What is wrong | Fix | Status |
| --- | --- | --- | --- | --- |
| W1 | Download, Footer, Home, Waitlist, banner | Store links were edited in code on launch day | Store addresses are now switches `store_url_ios` and `store_url_android` read live. Empty means waitlist. Date text "26 December 2026" in one place | Fixed. Pending migration `20261214000100` |
| W2 | Pricing, Pro checkout | Plans named inconsistently, a trial price in the function and a "Payments Coming Soon" popup | Plans are "Pro, monthly" and "Pro, yearly". Buttons read "Free until 31 January" before the date. The function returns 403 before `pro_checkout_open_at`. Gold only on prices | Fixed. Pending function deploy |
| W3 | Pricing, Foundation page, FAQ | Foundation ordering copy was fixed text | Driven by `foundation_ordering_enabled` and `foundation_production_starts_at` | Fixed |
| W4 | Pricing | "Premium" read like a plan | Premium is only the same day delivery tier, said once on the page | Fixed |
| W5 | Home, Free trial, Join, Contributors, Help, Search, Blog | "On your course", "same course" and campus only wording | Neutral wording. Course Connect is nationwide. Campus Connect says community or place | Fixed |
| W6 | Ad Board | Order was wrong, a "not one of the five pillars" pill, fake example listings, Campus Connect items inside | Order is Weekly Blueprint magazine, this week's blogs, Post a listing, Marketplace baskets (Deals, Jobs, Tutors, Buy and sell, From UBP). Campus Connect items removed. Blogs marked "Posted by UBP" | Fixed |
| W7 | Help | Page held no real answers | Rewritten with real questions, a working search and links | Fixed |
| W8 | FAQs | Search box did nothing | Working search. New item on when Foundation can be ordered | Fixed |
| W9 | About | Team tiles out of the required order and an internal note showed | Teams in order Outreach, Marketing, Finance, Tech, Legal. Note removed | Fixed. Founder to confirm grouping (see F2) |
| W10 | Refund Policy | Section 3 did not match Terms 5.5 | Section 3 rewritten ("Free Period and Free Trial"), "Last updated: December 2026" | Fixed. Legal to read (see L list) |
| W11 | Blog | CAO 2026 post out of date, en dash in a number, Campus Connect post wording | Post retired with a redirect to the CAO 2027 guide. "Posted by UBP" byline. Wording neutral | Fixed. Apprenticeship and graduate 2026 posts still published (see O3) |
| W12 | Safety, Lifestyle | Pages linked to themselves | Real targets | Fixed |
| W13 | Whole site | A launch gate with a hard coded access code was in the bundle | `LaunchGate` removed | Fixed |
| W14 | Whole site | Focus ring weak on light and dark backgrounds | Two tone focus ring | Fixed |
| W15 | Sitemap, robots | Hand written sitemap, out of date. Private routes not blocked | Sitemap built from the route list and blog posts (51 URLs, one home entry). Robots disallows handler, foundation, contributor and ticket routes. `/coming-soon` redirects to `/waitlist` (also in `_redirects`) | Fixed |
| W16 | `index.html` | Theme colour off brand. A site search markup pointed at a page that may not read it | Navy theme colour, light colour scheme meta. Search markup removed | Fixed |
| W17 | `public/app-screens` | Five outdated app mockups, unused by code, risk of use in store listing | Deleted. Docs updated | Fixed |
| W18 | Form emails (`notify-team-submission`, `send-form-confirmation`) | Anyone could trigger an email to any address. Text not escaped. Em dashes. Team applications and partnership enquiries were not covered | Both require a form row saved in the last 15 minutes, escape text, cap length, use plain wording | Fixed. Pending function deploy |
| W19 | Database text | Welcome notification, featured captions, Campus Pulse prompts and two notification functions assumed college | Migration `20261214000200_launch_text_cleanup.sql`: guarded updates, safe twice | Pending apply |
| W20 | Review account | Its Takes were visible to everyone | Same migration sets them to friends only | Pending apply |
| W21 | Data cleanup | Staff chatter posts, test partners and accounts may still be in production | `supabase/seed/launch_cleanup_review.sql`: selects first, every delete commented out. Not run | Founder to review |
| W22 | Release docs | Flag names mixed up, no single status table, fixed submit date | Reconciled. One status table with "to confirm" cells. Store listing claims softened | Fixed |
| F1 | Foundation checkout | `create-foundation-checkout-session` charges standard prices. The site says services are half price in the free trial | Not changed | Founder |
| F2 | About | Grouping of Daniel, Ethan, Aidan and Zafir by team is a guess | Not changed | Founder |
| O1 | All public pages | The website has no dark mode. CLAUDE.md says light and dark must both work | Not done: a site wide theme is too large for this pass. Light colour scheme is declared so browsers do not half dark it | Open |
| O2 | `/priority`, `/join` ambassador | Still say "coming soon" | Left. They describe real unfinished features | Open |
| O3 | Blog | 2026 apprenticeship and graduate posts remain | Left for the founder to retire or refresh | Open |
| O4 | Child safety, contact | A personal address (desmond@uniblueprint.ie) is on public pages | Left. The checklist names it as the moderation address. Consider a role address | Founder |
| O5 | Forms | Forms read against table columns by eye, not run against a live backend | Not verified | Open |
| O6 | Edge functions | Read twice, not executed (no Deno here) | Not verified | Open |

## Legal sensitive lines touched

For Legal to read: Refund Policy section 3 and its date. Pricing FAQ answers on cancel and refund. FAQ "Can I cancel?". Help answers on cancel, refund and payment (cancel in Account Settings, card, Apple Pay or Google Pay through Stripe, contact us within 7 days of a charge). The email confirmation texts. The Verified by UBP sentence ("a blue tick means UBP checked who the partner or coach is before they were listed").
