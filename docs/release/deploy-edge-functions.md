# Deploy the 8 Foundation generator functions

These eight functions now read the new detail answers (`additional_detail`). They are edited in the repo but not yet live. Deploy them once. Their JWT check stays on (the default).

Functions: generate-application-answers, generate-cover-letter, generate-cv, generate-interview-prep, generate-job-search-support, generate-linkedin, generate-personal-statement, generate-portfolio-plan.

## Easiest: GitHub Codespaces (works from a browser)
1. Open the repo on GitHub, switch to the branch `claude/website-build-ouh47r`, click Code, then Codespaces, then Create codespace on this branch.
2. Make a Supabase access token at https://supabase.com/dashboard/account/tokens (name it deploy, copy it).
3. In the Codespaces terminal run:

```
export SUPABASE_ACCESS_TOKEN=PASTE_TOKEN_HERE
for f in generate-application-answers generate-cover-letter generate-cv generate-interview-prep generate-job-search-support generate-linkedin generate-personal-statement generate-portfolio-plan; do
  npx --yes supabase@latest functions deploy $f --project-ref ozpeofkvnpikhopkgcxc --use-api
done
```

4. Check https://supabase.com/dashboard/project/ozpeofkvnpikhopkgcxc/functions : each shows a new version today.
5. Delete the access token afterwards and delete the codespace.

## Or: your own computer
Install the CLI (https://supabase.com/docs/guides/local-development/cli/getting-started), clone the repo, check out the branch, and run the same loop. `--use-api` means Docker is not needed.

Never paste the access token into chat.

---

# Deploy admin-create-login (partner and coach logins)

This function lets the Founder and Operations portals create a login (email and generated password) for a partner or a coach. It is new, so it is not live until you deploy it. Its JWT check stays on (the default). It needs no extra secrets.

Apply the three roster migrations first (see `docs/release/roster-and-logins.md`), then deploy:

```
export SUPABASE_ACCESS_TOKEN=PASTE_TOKEN_HERE
npx --yes supabase@latest functions deploy admin-create-login --project-ref ozpeofkvnpikhopkgcxc --use-api
```

Check it: https://supabase.com/dashboard/project/ozpeofkvnpikhopkgcxc/functions shows `admin-create-login` with a version today.

Only a signed in user with the founder, operations, co_director or admin role can call it. Everyone else gets 403. Passwords are returned once in the response and are never logged or stored.

---

# Deploy the website functions (written 14 December 2026, not deployed)

Three functions changed. Nothing here has been deployed. Deploy them after applying migration `20261214000100` and before launch day. Keep each function's current JWT setting (check it in the dashboard first). The website calls the two form functions with the public key and no signed in user.

* `create-checkout-session`: Pro checkout. Now refuses with 403 before `pro_checkout_open_at` (falls back to 1 February 2027 if the switch is missing). Plan names are "Pro, monthly" and "Pro, yearly". No trial price.
* `notify-team-submission`: now accepts `team_application` and `partnership_enquiry`, escapes the text, and only sends if a matching row was saved in the last 15 minutes.
* `send-form-confirmation`: new plain wording, no em dashes, no early access template, and only sends to an address saved in the last 15 minutes.

Both form functions import `_shared/formSubmissions.ts`, which the deploy command picks up from the repo. All three need `SUPABASE_SERVICE_ROLE_KEY`, which Supabase adds to every function by itself. Do not paste it anywhere. The email functions also need `RESEND_API_KEY` (see `launch-day-and-email-setup.md`).

```
export SUPABASE_ACCESS_TOKEN=PASTE_TOKEN_HERE
for f in create-checkout-session notify-team-submission send-form-confirmation; do
  npx --yes supabase@latest functions deploy $f --project-ref ozpeofkvnpikhopkgcxc --use-api
done
```

Check: the dashboard shows a new version for each. Then call `create-checkout-session` with a test account before 1 February 2027 and expect 403 with a message that Pro is free until 31 January 2027. Delete the token afterwards.

Migrations from this stream, in order, after the earlier unapplied ones: `20261214000100_launch_store_link_switches.sql`, then `20261214000200_launch_text_cleanup.sql` (apply `20261121500100` before it). Both are idempotent. Neither has been applied.

