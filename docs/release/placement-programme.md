# Placement programme: design, ideas and switch on

Students start 1 Feb 2027. Internal. Plain and factual. No sensitive personal circumstances in any note, dashboard or sheet.

## 1. Calls: Webex or something else?
Short answer: use whatever the team already lives in, and keep the hub tool agnostic. The hub has a "Team call link" field and a Join button, so you can change tool any time with no update.

My pick: **Google Meet**. You already use Google Calendar, Drive and Gmail, so a call link sits in the calendar invite, there is nothing new to sign up for, and live captions are built in. Use captions by default, since the hub treats them as an option for everyone.

When Webex is the better pick: if the placement college or ETB already gives students Webex or asks for it, or you want its translation captions. If the college mandates Teams or Zoom, use that for the college check-ins and keep Meet (or Webex) for UBP.

Rules whatever you choose: one link per team, pinned in the hub; camera optional; captions on; notes shared after; record only with consent, said out loud first; one place for quick questions (team chat) and one for files (shared drive).

## 2. How students grow, not just get experience
One loop for everything: **See it, do it, teach it.**
- **See it:** a short lesson (20 to 30 minutes) in the Learn page. Seven core modules for everyone, four more for each team.
- **Do it:** each lesson has something to try on real work.
- **Teach it:** every lesson ends with a teach-back to a buddy. Teaching is the top skill level (New, Learning, Doing, Confident, Teaching). You are not done with a skill until you can teach it.

Across teams, not only inside one:
- **Buddy pairs** (A and B) inside a team, with a Thursday ten minute teach-back and a Friday "two stars and a wish".
- **Team swaps:** a half day with another team each month. Outreach visits Marketing, Marketing visits Finance, Finance visits Tech, Tech visits Legal, Legal visits Outreach. Logged in the hub and counts as a milestone.
- **Industry lockers:** fifteen industries, six shelves each. Students claim one and research it with sources and dates. This teaches research method, not just facts.
- **Two projects each:** one in skills they are comfortable with, one in a skill they want to build, plus add-ons. The Skills page suggests them from the student's own ratings.
- **Friday demo day:** each pair shows what shipped in five minutes. Rotating chair.
- **Principles with numbers:** a personal principle, one number, a weekly target. Quants thinking, in plain form.
- **AI shelf:** safe use rules and examples. The rule is learn first, then ask AI to check or challenge.
- **Evidence bank to CV:** one tap makes a short summary to paste into a CV or form.

## 3. What the hub does (all built, JS only)
Hub home: green "I am online" button with streak and eight week grid, next step, hours charts, sprint, learning and skills rings, two projects check, team call, milestones, weekly rhythm.
Projects: mine, 75 ideas to start from, and "in progress" across UBP. Sprint: week board with task cards (label, hours, sign off, move, log hours) and charts. Learn: core and team paths with lesson, try it and teach it. Skills: map plus levels. Evidence bank with charts and CV summary. Buddy: pair view, shared projects, teach-backs, handover notes, kudos. Toolkit: eight templates, AI shelf, numbers, ways of working (extra time, plain briefs, captions, quiet hours, nudges, call link). Friday check-in with mood chart. Lockers. Team view for leaders and the founder (online today, hours, tasks, learning, who needs a nudge).
Works today on the phone with no signal. Sample data button shows how it looks after six weeks.

## 4. Switch on (after Apple approves)
1. Apply `supabase/migrations/20261220000300_placement_hub.sql` (after the earlier held ones). Tested on a scratch database: students see their own, buddies see limited parts, leaders see their team without private settings or principles, founder and operations see everyone without private settings. The table itself is closed. Settings (ways of working) are never shared.
2. Add students: `select placement_assign('<student id>', 'marketing', false, '<buddy id>')`. Team keys: outreach, marketing, finance, tech, legal. Set the third value true for a team leader. The buddy link is mirrored.
3. Students sign in and see Placement in the menu. Founder and operations see it and the Team view without being added.
Until then, the founder sees it in the app with sample data, and students' data stays on their phone.

## 5. Ideas bank
### Built around UBP
Outreach
1. Partner of the week spotlight, written and approved by the partner.
2. A town by town partner map with a gap list.
3. Priority door staff training, with a mock scan night.
4. A coach discovery night: five coaches, ten minute each, students run it.
5. Freshers week stall kit and a scavenger hunt that sends people to partners.
6. Ambassador scheme pilot at one college.
7. Partner "how it went" check in after 30 days with three numbers.
Marketing
8. "From UBP" Take series by industry, one a day for a month.
9. Student takeover of the UBP account for a day.
10. Weekly Blueprint cover vote.
11. Before and after story: a member's first month, with consent.
12. Short video series: "Explain it in 20 seconds".
13. Campus poster competition across colleges.
14. A newsletter written by students for students.
Finance
15. Cost per sign up dashboard fed by real campaign spend.
16. Pricing explainer: Pro monthly against yearly in plain euro.
17. Priority night profit and loss template.
18. Grant watch: check every scheme twice a year and log changes.
19. Student budget challenge with real numbers.
20. Partner offer value report: what members saved.
Tech
21. Accessibility sprint: ten screens, large text, contrast, labels.
22. Search tuning from "no result" searches.
23. Release checklist and a mystery shop of every release.
24. Data dashboard: sign ups, actives, posts a day.
25. Notification timing study.
26. Test plans for booking, tickets and offer codes.
27. Starter content link checker, monthly.
Legal
28. Plain language Terms and Privacy cards.
29. Competition rules template.
30. Image and music permissions register.
31. Safeguarding walk through for each new feature.
32. Data request log and a ten minute drill.

### Built around their skills
33. Skills swap board: "I can teach X, I want to learn Y". Matches pairs.
34. Lightning talks: five minutes, any topic, Friday.
35. Skills passport: a printable one page of levels and evidence.
36. Reverse mentoring: students teach leaders one tool.
37. Writing clinic: peer edits on UBP docs.
38. Spreadsheet gym: weekly puzzle for Finance and everyone.
39. Pitch practice: two minute partner pitch, filmed with consent.
40. Interview practice with a buddy using their own evidence bank.
41. Public speaking ladder: pair, team, whole cohort.
42. Portfolio week: turn evidence into a one page case study.

### Development across the five teams
43. Team swap days (built as suggestions).
44. Cross team squads: one student from each team on a three week mission, for example "launch a Priority night".
45. Shadow a leader for a day.
46. Ask me anything with a coach, a partner or a founder, monthly.
47. Teach the next cohort: students write the "what we wish we knew" guide.
48. Mini case competitions: each team gets a real UBP question, five minute pitch, judged by leaders.
49. Retro at the end of each month: what to keep, change, try.
50. Pair rotation every four weeks so everyone works with someone new.

### An experience like no other
51. Day one welcome kit: personal doc, buddy, first sprint, a UBP hoodie or badge.
52. Milestones with small real rewards (hub shows twelve).
53. A real launch: every student owns one visible thing that ships and is credited "Posted by UBP, built by" with their consent.
54. Demo night: invite partners and coaches to see the work.
55. Reference letter from Desmond built from the evidence bank, with consent.
56. Alumni channel and a yearly meet up.
57. Wellbeing: quiet hours, no pings after finish time, a "park it" button for blocked tasks.
58. Weekly wins wall in the hub (kudos from buddies).
59. A "first time" list: first call, first pitch, first launch. Tick them off.
60. End of placement showcase and a one page "what I built" for each student.

### More metrics for the dashboard (next versions)
61. Time to unblock: hours from blocked to moving.
62. Estimate accuracy: planned against logged hours, by person, trending.
63. Teach-back rating trend.
64. Cross team reach: how many teams each student has worked with.
65. Evidence quality score: has a number, has a skill, has a link.
66. Learning velocity: modules per week against the plan.
67. Projects shipped per team and the time each took.
68. Mood and workload together, with an alert if both drop.
69. Locker coverage: industries researched, sources per shelf, age of newest source.
70. Calls: attendance and notes shared within a day.

## 6. Rules to keep
- No sensitive personal circumstances in candidate notes, dashboards or the hub.
- Support options (ways of working) are never labelled or shown to anyone else. The database strips them from every shared view.
- Recording calls needs consent, said first.
- No IBANs, PPS numbers or phone numbers in shared sheets or the hub.
- Website content pages are placement work and stay for students to fill in.
