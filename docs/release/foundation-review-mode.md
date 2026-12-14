# Foundation in review mode

Decision (founder): Foundation stays fully built in the iPhone and Android apps for store review. The envelopes, the letter paper questions, the review screen, the example library and the industry guides all stay. What goes is anything that sells. Ordering opens on the website on 26 December and production starts in January. The app never takes payment, at any time.

## What changes on iOS and Android

Everything below is driven by `useFoundationOrdering()` in `app/src/hooks/useAppFlags.js` and `NATIVE_NEUTRAL_BILLING` in `app/src/constants/platformPolicy.js`. On native, ordering is always off, whatever the remote flag says. The web build is unchanged.

| Place | On iOS and Android |
| --- | --- |
| Foundation hub, envelope letter | No tier prices, no Standard or Premium, no delivery timings, no "Ordering opens in January", no "Continue on uniblueprint.ie", no "Order another". The last step of "How it works" says answers are saved to the Blueprint. Button is "Start your answers", then "View and edit your answers" once saved. The envelope shows "Saved". The "Get in touch" email link is hidden. |
| All eight builders | The Standard or Premium delivery step is removed. The last step is "Check your answers" with a "Save to my Blueprint" button. No payment modal, no document row, no generator call, no review queue. |
| End of every builder | New saved page: "Your answers are saved to your Blueprint". Next steps: view and edit the answers, open the example library, read an industry guide, back to Foundation. |
| Example library, Industry guides | New read only screens. They read `example_library` and `industry_intelligence`. Rows UBP wrote carry "From UBP", other rows name their source. |
| Help, FAQs, Pricing, blog | Foundation help has no order, tier, timing or revision items. The FAQ answer has no timings. The Pricing plan lists no Foundation pay per service line or discount. The article "Foundation Blueprint: What It Is and How It Works" (tiers and prices) is left out. |
| Outputs empty state | "You can start your answers in Foundation now. They are saved to your Blueprint." |
| Notifications | The "Foundation ordering is open" notification is hidden in the list and does not route. |
| Output page for an expired document | No Pro wording. |

Search, Home and Explore cards only open Foundation. They carry no price (Spotlight already hid it).

Web build: while `foundation_ordering_enabled` is false it shows "Ordering opens in January" (Pricing, Foundation page, FAQ) and every builder saves answers instead of ending on a dead end. When the flag is true it shows prices and the order flow. The website reads the flag and the production start date live (`src/lib/foundationOrder.js`), so a change in the Tools tab reaches the site within about a minute with no deploy. The website takes payment. The app never does.

## Where answers are stored

On the phone, in AsyncStorage, per account: `foundation_draft:<service>:<user id>` (the answers, autosaved as the member goes) and `foundation_saved:<service>:<user id>` (the time they finished). Answers reopen in the same builder. They do not sync between devices and are lost if the app is deleted. If you want them to follow the member to the website for the January order, that needs a table and a migration (not done here).

## Remote flags (`app_flags`)

| Key | Default | Effect |
| --- | --- | --- |
| `foundation_visible` | true | Foundation shows in the app. Set false to hide it entirely on iOS and Android (Home, sidebar, search, deep links go to Home). |
| `foundation_ordering_enabled` | false | Opens ordering on the WEB build only. Native ignores it. The Foundation checkout function also reads it, so the server refuses an order while it is false. |
| `foundation_production_starts_at` | set in the Tools tab | Orders paid before this time are held in a queue and released automatically when it passes. The website says "Orders paid before production starts are queued. They start on {date}." |

## Switching ordering on for 26 December and production in January

All three switches are in the phone portal, Tools tab, Switches (Founder, Co-director, Admin and Operations). The `update public.app_flags` SQL still works but is no longer needed. Migration `20261213100000` must be applied first (it creates the catalogue and the held queue).

1. Before store submission: leave `foundation_visible` true and `foundation_ordering_enabled` false. Nothing else to do. If you would rather the reviewer never sees Foundation, set `foundation_visible` to false (see `store-readiness.md`, item 35).
2. Set `foundation_production_starts_at` to the first production day in January (to confirm). Orders paid before then are held and released by the database on that day.
3. 26 December, website: switch `foundation_ordering_enabled` on in the Tools tab. The website shows prices, the queue line and the order flow. The apps do not change.
4. Do not run `select public.broadcast_foundation_open();` for the whole member base as written. Its text is "Order your CV, cover letter or interview prep now" and it would reach iOS and Android phones as a push. Email the announcement instead, or change the text first so it does not tell people to order.
5. January, production: the handler pipeline and edge functions are unchanged and run on orders placed on the website. Orders show in the app under Outputs and on the hub envelope as "In progress" and "Delivered". Viewing them is fine on native.
6. To roll back: switch `foundation_ordering_enabled` off. The website returns to "Ordering opens in January".

Open founder decision: the Foundation checkout function (`create-foundation-checkout-session`) charges the standard prices. The website says all services are half price during the free trial. Decide whether the half price applies to Foundation orders and, if so, what the function should charge. This stream did not change it.

## Store review doubts

- The letter still says a Campus Handler checks documents and a finished document arrives in Outputs. That describes the service, with no price or purchase action, but a reviewer may ask how a member gets one. The answer is the website, which the app does not mention.
- Reference Desk still opens coursecompass.ie in the browser for some third party tools (already noted in `store-readiness.md`).
- Delivered documents from website orders can be opened in the app. That is viewing something already obtained elsewhere, which is allowed.
