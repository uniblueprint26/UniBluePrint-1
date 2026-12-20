# Build order after the Home decision

Status on 20 Dec 2026. Nothing here is live. Everything is JS only unless it says native. Work goes to the branch claude/website-build-ouh47r only. Nothing is applied to production, merged or published until Apple approves.

Decided on 20 Dec: navy #0E1C34 becomes the dark mode for the whole app. Home is the "blend": icons only in a frosted box inside the hero, Next up bar with a drop down arrow that opens the old Today digest and fades the names in, names hide after 14 days (time only), hero a little tighter with a rounded bottom edge, menu and search left, calendar and bell right, no Budgeting in the top bar. Mockups: Home, my blend, and Other screens.

## 1. Shared tokens (first)
- Navy #0E1C34 page, card tint about 5 to 6 percent white, sheets one step lighter, hairlines, warm off-white text, muted blue-grey.
- Spacing scale 4, 8, 12, 16, 24. 16 at the sides, 10 between cards, 20 between sections.
- One radius rule (inner radius = outer radius minus padding). borderCurve continuous on cards and buttons.
- Two-layer soft shadows in light mode. One set of motion timings and one spring.

## 2. Home
- Hero with blueprint grid, light blue option in light mode, frosted icon box (dense tint, grid hidden inside).
- Next up bar, empty state ("Nothing coming up. Add a goal"), digest of five rows at most, one From UBP line.
- Names timer: 14 days from first launch, always shown while Next up is open.
- Posts: avatar, name and audience centred, text under.

## 3. Other screens in the same system
- Ad Board (Weekly Blueprint, blogs, Post a listing, Marketplace baskets), Messages, Profile (completion ring, nudges), Campus Connect (ride shares and Lost and found live here).

## 4. Finishing pass on every screen
- Smooth corners, faint edge on photos and avatars, two-layer shadows, true hairlines.
- Soft press on cards, tab icons that respond, lists ease in, one set of screen transitions.
- Success tick, undo after deleting, no layout jumps, no white flash in dark mode (splash, transitions, status bar).
- Token audit: replace one-off colours, spacing and font sizes.

## 5. Picked in Look and Feel, not built yet (JS only)
- Loaders: pillar dots, stamp ring, underline sweep. Skeleton placeholders on feeds and lists.
- Branded pull to refresh. Light taps switch in Settings (helper exists, no switch yet).
- Live now ring on avatars. Share your profile with a QR (QR component exists). Explain before asking for permissions.
- First post moment. Gentle profile nudges. Easier report and block. Long-press shortcuts. Screen reader walkthrough.
- Card shapes as one set of tokens. Dark mode polish pass (done with the new navy).

## 6. Weekly Blueprint softback page curl (JS only, update safe)
- Update-safe curl built from thin strips, softback first. Mockup: Magazine page turn artifact.
- Test on a real phone. If it is not smooth, keep the current hinge page turn. Reduced motion keeps the fade.
- The smooth curl needs a graphics library, so it waits for a native build (section 8).

## 7. Needs Apple approval first (database or held migrations)
- Quiet hours for alerts, saved collections, notifications grouped by blueprint, plus the 14 held migrations and 6 edge functions.

## 8. Next native build (after Apple, one January build)
- Real blur (expo-blur) for the glass box, menu and sheets.
- Smooth page curl (graphics library).
- Show card at the till (screen brightness), dark and tinted app icons.
- Listen mode and paper sound (audio library).
- Not yet: home screen widget, Apple and Google Wallet pass.

## Not decided
- Maybes from Look and Feel: pick your blueprints, bottom sheets for pickers, three-screen welcome, share a deal as an image, share into UBP, your week in UBP, one-hand check.

## Progress, 20 Dec 2026
Built (JS only, on the branch, not on production): shared navy tokens and no shine; Home hero, Next up drop-down, frosted pillar box, audience tabs, composer, tighter feed top; navy page titles on every screen; Weekly Blueprint as a book on the Ad Board; Profile completion ring; smooth corners on shared cards and buttons; soft press; tab icon response; feed skeleton; first-run hint on Next up; navigator and loading screen use the new navy.
Left: loaders (pillar dots, stamp ring, underline sweep), branded pull to refresh, Light taps switch, Live now ring, profile QR share, success tick, list ease-in, softback page curl, then items needing Apple or a native build (splash colour to #10213A, real blur).

## Progress, later on 20 Dec 2026
Also built: pillar-dot loader on page and section loads, Light taps switch in Settings, invite QR code on Profile, success tick after posting, feed cards ease in, Campus Connect shows a Share something strip then Boards first, splash colour, notification colour and app icon in the new navy (native build only), cream chip behind title buttons in light mode, softback bend on the Weekly Blueprint page turn (JS only, still needs a real phone test).
Not built: Live now ring, branded pull to refresh, stamp-ring and underline-sweep loaders, tint/dark app icons, real blur and smooth curl (next native build).

## 20 Dec 2026: feed spacing and grants
- Home feed: UBP Takes now sit between real posts, never together, one after every three posts (every one or two when posts are few). Posts outnumber Takes.
- Budgeting grants page: 9 more verified schemes (tuition fees tax relief, Rent Tax Credit, Local Enterprise Office, FETCH courses, apprenticeship supports, St Vincent de Paul, Galway, DCU and UL scholarships). Every scheme now has steps to apply, filter chips for Students, Apprentices and Workers, and expandable guidance. Facts taken from the official pages on 20 Dec 2026.

## 20 Dec 2026: coaches, bookings, partners and Priority (all JS only, held until Apple approves)
Built in the app:
- Coach tools hub (Coach Studio card and menu): packages, exercise library with starters, clients, programme builder, check-ins with weekly repeat, weekly availability, time off, bookings inbox. Members get My coaching (sessions, join link, add to calendar, check-ins, plan tick-off, opt-in reminders).
- Booking: the coach booking screen now shows real open slots for the next 14 days when the coach has set availability, and falls back to the old request flow when not. Payment for coach packages stays a request (no card step) until the checkout edge function is updated.
- Partners: menu section, Offer codes screen (percent, amount, freebie, end date, max uses, on/off, stats), Scan a member pass screen, member side "Member codes" on a partner profile with a QR pass that expires after 10 minutes and works once.
- Priority: tickets now draw their QR in the app, add to calendar, a reminder two hours before doors (opt in), perks list, Door check-in screen for door staff (menu and Priorities page). Tickets are still bought on the website.
- Menu: new sections show only to the right people (coach, partner, door staff).

Held, apply in this order after Apple approves and the priority ticketing migration (20261119120000) is applied:
1. supabase/migrations/20261220000100_coach_toolkit.sql
2. supabase/migrations/20261220000200_partner_codes_and_door_scan.sql
Both were tested on a scratch Postgres. Until applied, the new screens show "Switching on soon" and nothing breaks.

Next native build: the camera permission text in app.config.js (CAMERA_TEXT) says the camera is only for Live. Change it to also cover scanning QR codes. The scanner has a typed fallback and the camera only starts after a tap.
Later: update create-coach-checkout-session so coach packages can be paid in the app.
Needs a real phone test: QR scanning, reminders, add to calendar.

## 20 Dec 2026: placement hub (JS only, held migration)
Built: Placement hub in the app (home with green online button, streaks, charts, projects with 75 ideas and an in-progress view, sprint board, learning paths, skills map, evidence bank with CV summary, buddy and pair view, toolkit with templates and AI shelf and numbers and ways of working, Friday check-in, industry lockers, team view for leaders). Menu section "Placement" for placement students, founder and operations. Details, ideas bank and switch on steps: docs/release/placement-programme.md.
Held: supabase/migrations/20261220000300_placement_hub.sql (apply after 20261220000200). Until then data stays on each phone.
Native build prep done in config: the camera permission text now covers scanning QR codes.
Native build still to do in January: install expo-blur and expo-brightness, real frosted blur, smooth page curl, tinted and dark app icons. Not done now because new native modules cannot ship over the air and the app is under review.
