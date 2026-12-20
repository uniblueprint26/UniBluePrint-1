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
