# Team alerts for new forms and applications

When someone sends a form on the website, the people on the alert list get a notification in the app and a push on their phone. It runs in the database, so it does not depend on the visitor's browser.

## What it covers
Team applications, partnership enquiries (including the College placements call form), general questions, business, university, handler, coach and ambassador forms, and contributor submissions.

## How it works
1. A row is saved in the form table.
2. A trigger (`trg_form_alert`) writes one row in `notifications` for each person in `form_alert_recipients` (category `team_form`).
3. The existing push trigger sends it to their phone. It also shows on the notifications screen.
4. If an alert fails for any reason, the form is still saved.

The email to the team inbox (function `notify-team-submission`) still runs as well. It now covers general questions too. It needs the `RESEND_API_KEY` secret to send. Check the key is set when you deploy.

## Who gets alerts
Starts with desmond@uniblueprint.ie. To change the list, sign in as founder, co-director, admin or operations and run in the SQL editor, or call these from the portal later:
- `select * from list_form_alert_recipients();`
- `select add_form_alert_recipient('name@uniblueprint.ie');`
- `select remove_form_alert_recipient('name@uniblueprint.ie');`

A person only gets a phone push if they are signed in on the phone app and have allowed notifications.

## To switch on
1. Apply `20261218000100_form_alerts.sql` (needs `20261213100000` first). Safe to run twice.
2. Redeploy `notify-team-submission` (adds general questions to the email).
3. Test: send a test form on the website and check the phone and the inbox.

## Seen on 14 December 2026 (before this existed)
Two people were waiting with no alert: a College placements call request (Finance, 11 December) and a general question about a finance role (8 December). Team applications total 9, the last on 3 December. No email notification arrived in the team inbox for the 8 or 11 December forms.
