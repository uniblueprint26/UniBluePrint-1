# Launch day switch and email setup

Two jobs that only the founder can finish, written as short steps.

## 1. Website launch day switch (26 December)

Do this after the app is really in the stores, not before. The site never shows a broken button, but a link to a page that is not live yet is still a bad first impression.

1. Google: press Publish in Play Console (Publishing overview). Wait until the app page opens at `https://play.google.com/store/apps/details?id=com.uniblueprint.app`.
2. Apple: press Release on the approved version in App Store Connect (the release setting is manual). Wait until the page opens, then copy its address, `https://apps.apple.com/ie/app/...`.
3. Phone portal, Tools tab, Switches, Launch group. Paste the store address into `store_url_ios` and `store_url_android` (https only). No deploy and no merge is needed. The website reads them live and updates within about a minute. This needs the migration `20261214000100_launch_store_link_switches.sql` to be applied first.
4. If only one store is live, fill only that one. The other badge keeps saying "Coming to iOS and Android on 26 December 2026".
5. Check the home page, Download, Footer and Weekly Blueprint. Every button should now say Download the app and open the store page. The waitlist page sends visitors to Download once a store is live.
6. To roll back, clear the value in the Tools tab.

## 2. Email setup (Resend)

The code is written (`send-form-confirmation`, `notify-team-submission`, shared helper `_shared/formSubmissions.ts`). Both functions now check the email matches a form row saved in the last 15 minutes before they send, and use the service role key Supabase adds to every function. They must be redeployed once (see `deploy-edge-functions.md`) and they wait for the Resend key. Until the key is set, no confirmation or team emails go out.

1. Resend: add the domain `uniblueprint.ie` and add the DNS records it shows at the domain provider. Wait until the domain says Verified.
2. Resend: create an API key with sending access.
3. Supabase, Edge Functions, Secrets: add `RESEND_API_KEY` (the key). Optional: `CONFIRMATION_FROM_ADDRESS` set to `UniBlueprint <hello@uniblueprint.ie>`.
4. Supabase, Authentication, SMTP settings: turn on custom SMTP. Host `smtp.resend.com`, port `465`, user `resend`, password the same API key, sender `hello@uniblueprint.ie`. This is what sends the verification and password reset emails to members.
5. Supabase, Authentication, Rate limits: raise the email limit once custom SMTP is on.
6. Test: sign up with a new email address and confirm the verification email arrives and is not in spam. Then send a test through the website contact form.

Never paste the API key into chat or a file in the repository.
