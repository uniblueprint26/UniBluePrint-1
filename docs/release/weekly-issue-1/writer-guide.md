# Weekly Blueprint: writer guide

For anyone who builds an issue: Outreach, Marketing, Finance, Tech, Legal, and the founder. You do not need a developer. You do not need an app update. Everything on this page happens in the website.

Where: the Tools tab of the team portal, card "The Weekly Blueprint", button "Open the editor". Only the founder and Operations see that card.

## The short version

1. New issue, pick a template, create a draft.
2. Design the cover. Add pages. Fill in the blocks.
3. Read the Checks tab. Fix every error. Look at every warning.
4. Ask for a review. A second person approves it. (The founder can approve their own work.)
5. Choose a date and time (Dublin time) and press Schedule. Or press Publish now.
6. If something looks wrong after it is live, open it and press Unpublish. Members stop seeing it straight away.

## 1. Start an issue

Press New issue. Pick what to start from:

| Template | Use it for |
|---|---|
| Weekly standard | The usual weekly issue: cover, contents, a feature and the classic pages |
| Magazine feature | One big story with a large photo |
| Episode | A series style issue with a faded collage behind the text |
| Wrapped | A Wrapped style issue (story, stat, top 10, recap and so on) |
| Campus roundup | What is happening across the Campus Connect communities |
| Money moves special | A money themed issue |
| Partner spotlight | One partner, their offer and a button |
| Coach spotlight | One coach and their card |
| Q and A | Questions and answers |
| Event guide | A list of events with dates and places |
| Letter from the founder | A single letter with a byline |
| Blank | Only a cover |

Any issue can become a template: open it and press "Save as template". The next person starts from it. Templates you save can be deleted again. The built in ones cannot be changed.

Set "Week of" and the theme (the headline members see in the notification). Press Create draft. Nothing is visible to members yet.

## 2. The cover

The cover is the first thing readers see, so spend time on it.

1. Pick a collage layout. There are 17. The picker shows the shape and how many photos it takes. The layout that suits your number of photos is a good start.
2. Add photos. Upload a picture (JPEG, PNG or WebP, up to 8 MB) or paste an https address. Click the picture to choose which part stays in view (the focus point).
3. Write the small label, the title (up to three lines, press Enter for a new line), the subtitle and the series code.
4. Use the overlay slider. Higher is darker, so the white title is easy to read. Look at both light and dark mode in the preview before you decide.
5. An empty place in the collage shows a colour block. The Checks tab tells you when that happens.

Every photo needs alt text (a few words that describe it, read out by screen readers) and a credit (who took it, or where it is from). The Checks tab warns when either is missing.

## 3. Add pages and blocks

Press "Add a page" and pick a preset: blank, feature with a big photo, text over a faded collage, pull quote, big number, gallery, offers, question and answer, events, poll, letter from the founder, partner, or a cover. You can also add a classic page (contents, deals, coaches, Foundation, campus events, blog, marketplace and so on) which draws live data, and Wrapped pages.

Inside a blocks page, press "Add a block". The blocks are in five groups: Text, Pictures, Numbers and lists, Offers and buttons, Extras. The full list with limits is in `page-kinds.md`. Rules of thumb:

- Short headlines (14 words or fewer). Short paragraphs (under 120 words). A page under about 280 words.
- Use **double stars** for bold and *single stars* for italic inside a paragraph.
- A button needs a label and either an app screen name or an https web address.
- A poll needs a question and at least two answers (up to five).
- A partner slot must say "Partner" or "From UBP". It is never an unlabelled advert.
- Seeded content is labelled "From UBP" or "Posted by UBP". Use the "From UBP tag" block.
- Course Connect is a nationwide network, so do not write "your course". Campus Connect wording must not assume college.
- No dashes in anything readers see. Use a full stop, a comma or the word "to". The Checks tab blocks the publish if it finds one.
- Template text such as "Your headline here" must be replaced. The Checks tab blocks the publish if any is left.

Move pages with Up, Down or by dragging. Copy duplicates a page. Delete removes it. Blocks work the same way.

"Advanced JSON" on a page shows the raw data. Use it only if you are comfortable with it. It is checked before it is saved.

## 4. Preview

The right hand side shows the page in a phone frame, in light and dark mode at once (or one at a time). It is drawn on the website from the same layout tables as the app, so spacing and fonts can differ a little from a real phone. Before the first publish of a new kind of page, open it on a real phone as a team member (see "Preview only" below).

## 5. Checks, review and approval

The Checks tab lists problems. Errors stop publishing. Warnings do not, but read them.

Errors: no pages, a dash in a text, template text left in, a cover with no title, an empty page, a block missing what it needs, a button with nowhere to go, a poll with fewer than two answers, a partner slot with no label.

Warnings: no cover, no contents page, missing alt text or credit, empty photo places, a very long title that shrinks, long headlines or paragraphs, a countdown in the past.

Review: on the Publish tab press "Ask for a review". The issue shows as "Ready for review". Someone else opens it, reads it and presses "Approve". The approver cannot be the person who asked, except the founder who may approve their own work. Changing the pages after approval puts the issue back to draft, so what is approved is always what goes live.

## 6. Schedule and publish

On the Publish tab:

- **Publish at (Dublin time)**: pick a date and time and press Schedule. The issue goes live at that minute. The notification "The Weekly Blueprint is out" is sent at the same time, once.
- **Publish now**: goes live straight away, and sends the notification once.
- **Publish without a notification**: tick it first if you do not want a notification. You can send it later with "Send the notification now".
- **Preview only**: tick it to let the team read the issue in the app without members ever seeing it. A preview only issue cannot be published. Untick it when you are ready.
- **Unpublish**: members stop seeing the issue. The notification is never sent a second time, even if you publish again.

Times are Europe/Dublin. The editor shows the time you chose back to you in words, so check it.

## 7. If something looks wrong

1. Open the issue and press Unpublish. Members see the previous issue again.
2. Fix the page in the editor.
3. Open the History tab. It keeps the last 20 saves. Restore puts an earlier one back. "Save a version" makes a named save you can return to.
4. Ask for a review, approve and publish again.

Saves happen on their own a moment after each change ("All changes saved"). If two people edit the same issue, the second save is refused with a message so nobody overwrites the other. Reload to see the latest.

## 8. The extras

| Extra | What it does |
|---|---|
| a. Past issues archive | Readers open "Past issues and saved pages" from the contents page or the Weekly Blueprint card on the Ad Board and read earlier issues. |
| b. Share a page | The Share button shares a picture of the page with a short message and a link to the website's download page (`SITE_URL` plus `/download`). There is no web page for each issue yet, so the link goes to the download page. If the picture cannot be made it shares the message alone. |
| c. Page analytics | The Reading tab shows how many readers, the most read pages and where readers stopped. Numbers are anonymous (a one way hash, never a name). Editors are not counted. |
| d. Save a page | Readers can save a page and find it again under "Saved pages" in the archive. |
| e. Reading time | Worked out from the word count and shown on the issue card ("6 min read"). |
| f. Alt text and Dynamic Type | Every photo has alt text. Text follows the phone's text size setting. Buttons are at least 44 points high. |
| g. Partner slot | The "Partner slot" block, always labelled "Partner" or "From UBP". |
| h. Letter from the founder | A template and a page preset: label, serif text and a byline. |
| i. Approval | "Ready for review" and "Approved by" as described above. |
| j. Preview only | An issue the team can read in the app that members never see. |

## 9. What the founder must do by hand (once)

These need the Supabase dashboard and cannot be done from the website:

1. Apply the four migrations in order in the SQL editor (or `supabase db push`):
   - `20261216000100_weekly_scheduling_review.sql`
   - `20261216000200_weekly_templates_versions_media.sql`
   - `20261216000300_weekly_engagement.sql`
   - `20261216000400_weekly_builtin_templates.sql`
2. Check pg_cron is on (Database, Extensions). The first migration registers a job `weekly-notify-due-issues` that runs every minute. If pg_cron is off, scheduled issues still go live on time, but the notification is not sent until you run `select public.weekly_notify_due_issues();` or press "Send the notification now".
3. Ship the app update (OTA) that reads the new layouts. Older apps keep showing the classic issue.

No secrets and no edge functions are involved.

## 10. Legal lines

No terms, privacy or pricing text was changed. The only fixed wording that readers can see from this work: "From UBP", "Posted by UBP", "Partner", the share link and the notification title "The Weekly Blueprint is out". Legal should read the partner slot label rule if partner pages are used.
