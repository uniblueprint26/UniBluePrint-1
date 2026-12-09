# Launch day switch and email setup

Two jobs that only the founder can finish, written as short steps.

## 1. Website launch day switch (26 December)

Do this after the app is really in the stores, not before. The site never shows a broken button, but a link to a page that is not live yet is still a bad first impression.

1. Google: press Publish in Play Console (Publishing overview). Wait until the app page opens at `https://play.google.com/store/apps/details?id=com.uniblueprint.app`.
2. Apple: press Release on the approved version in App Store Connect (the release setting is manual). Wait until the page opens, then copy its address, `https://apps.apple.com/ie/app/...`.
3. Edit `src/config/launch.js` only:
   * `stage: 'live'`
   * `android.store`: the Play address above
   * `ios.store`: the App Store address
4. If only one store is live, fill only that one. The other badge keeps saying coming soon.
5. Merge to `main`. Netlify deploys from `main`.
6. Check the home page, Download, Footer and Weekly Blueprint. Every button should now say Download the app.

## 2. Email setup (Resend)

The code is already written (`send-form-confirmation`, `notify-team-submission`). It waits for a key. Until the key is set, no confirmation or team emails go out.

1. Resend: add the domain `uniblueprint.ie` and add the DNS records it shows at the domain provider. Wait until the domain says Verified.
2. Resend: create an API key with sending access.
3. Supabase, Edge Functions, Secrets: add `RESEND_API_KEY` (the key). Optional: `CONFIRMATION_FROM_ADDRESS` set to `UniBlueprint <hello@uniblueprint.ie>`.
4. Supabase, Authentication, SMTP settings: turn on custom SMTP. Host `smtp.resend.com`, port `465`, user `resend`, password the same API key, sender `hello@uniblueprint.ie`. This is what sends the verification and password reset emails to members.
5. Supabase, Authentication, Rate limits: raise the email limit once custom SMTP is on.
6. Test: sign up with a new email address and confirm the verification email arrives and is not in spam. Then send a test through the website contact form.

Never paste the API key into chat or a file in the repository.
