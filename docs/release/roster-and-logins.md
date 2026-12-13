# Partners, coaches and logins from the portal

The team can add a Lifestyle partner or an Elevation coach, change one, hide one and make a login for one, all from the web portal. No app build and no code change.

Where: Founder or Operations portal, Tools tab, the "Partners and coaches" card (tabs Partners, Coaches, Logins).

## What the founder must do once

Nothing here is live until these are done. All of it is safe to run twice.

1. Apply these three migrations in order (SQL editor or `supabase db push`):
   - `20261215000100_roster_tables.sql` adds the tables `roster_partners` and `roster_coaches`, who can read and write them, and the triggers that keep `partners` and `coach_profiles` in step.
   - `20261215000200_roster_admin_functions_storage.sql` adds the private contact functions, the logins list and the `roster-media` picture bucket.
   - `20261215000300_roster_seed.sql` adds the missing `partners` and `coach_profiles` rows and five draft partners and two draft coaches (names only, hidden from members).
2. Deploy the edge function `admin-create-login`. Steps are in `docs/release/deploy-edge-functions.md`.
3. Nothing to set. No new secret, no app update, no store submission.

Until step 1 is done the card says the tables are not set up. Until step 2 is done, Create login fails with a clear message.

## Add a partner

1. Tools, Partners, Add a partner.
2. Fill in the name. Everything else is optional, but a good card has a group, what they do, county, tagline, offer line, description, price list and a logo.
3. Pick a status.
   - Draft: saved, members cannot see it. Use this while setting up.
   - Live: full card.
   - Coming soon: a card with the name hidden.
4. Contact details (email, phone, Instagram, TikTok, website) are private. Members only see them after tapping Get in touch.
5. Save. Live and Coming soon partners appear in the iPhone, Android and web apps the next time the app refreshes its list, which is when it opens or comes back to the front, and at most every ten minutes.

## Add a coach

Same steps, in the Coaches tab. A new coach gets an id from 1000 up. Prices you type are shown to members, but nothing is charged online for a coach that is edited here. Members send an enquiry and the coach arranges payment. This is on purpose: the payment service only trusts prices it holds itself.

## Change or hide an existing partner or coach

Partners and coaches that are built into the app also show in the list (marked "In the app"). Edit changes only the fields you change. Everything else stays as the app has it. Hide removes the entry from the apps. Show puts it back. Pictures built into the app stay unless you upload a new one.

## Make a login

Tools, Logins.

- Create login on a row makes an account for that partner or coach. The email is the name or id at `uniblueprint.ie` (for example `zainab-adeyemi@uniblueprint.ie`). The password is generated for you.
- Create all missing logins does every live and draft partner and every coach without one. Coming soon and hidden partners are made one at a time.
- Reset password makes a new password and the old one stops working at once.

The password is shown once, with a Copy button. It is not saved anywhere and cannot be shown again. Copy it into the team password manager, then send it to the partner or coach in a safe way, not in a group chat. Closing the box without copying asks you to confirm.

Only the founder, operations, co-director and admin roles can do this. The server checks the role on every call.

## Who has no login yet

Checked against the repo. The Logins tab is the source of truth, because it reads the live database.

| Who | Where | Note |
| --- | --- | --- |
| Energie Fitness, JMC Fitness, Whip Wizardz, Pouvoirs Gallery, Island Sips, Styled by Bene | In the app | Live partners without an account |
| Tuam Fitness, Orbits, Dylan Power, Second Nature, N-joy | Draft rows from the seed | Not in the app list yet. Fill them in and make them Live to show them |
| 500+ with Eman (coach 1), Emanuel Tolic (coach 6) | Draft rows from the seed | The Eman listing was removed from the app on purpose. It stays hidden until you set it Live |
| Coming soon partners | In the app | Have no partner account by design. Make one when they are onboarded |

Existing accounts (about 20 partners such as `camila@uniblueprint.ie` and 11 coaches such as `zainab-adeyemi@uniblueprint.ie`) show as Has login. Their passwords are not touched unless you press Reset password.

## What needs an app update

Nothing. The apps read the roster tables when they open. Old builds that cannot read them keep showing the built-in lists, so nothing breaks.

If someone changes the built-in lists in the app code (`PARTNERS` or `COACHES`), run `node scripts/export-roster-base.mjs` to refresh `src/data/rosterBase.json`, which the portal reads. A test fails if it is out of date.

## What is not here

- The public website does not list individual partners or coaches. That was a deliberate decision, so the website pages are unchanged. It can be turned on later from the same tables.
- Partners and coaches cannot yet edit their own card from their login. Their login can read their own draft entry only.
- Phone portals do not have these tools. Use the web portal.

## If something looks wrong

- Hide the entry. It leaves the apps at the next refresh. Show brings it back.
- To undo the whole feature, set every row to Hidden or Draft. Nothing in the app code is removed.
