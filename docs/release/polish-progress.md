# Final polish: where we are (Fri 18 Dec 2026, evening)

Branch: `claude/website-build-ouh47r`. Nothing is applied to production. Apple review is still in progress.

## Standing rules
Talk first, build on an explicit go. Gmail drafts only. No em-dashes. Light and dark both work. Apply nothing to production (no migrations, no edge function deploys, no merge to main, no over-the-air publish) until Apple approves. Merge to main only on "merge it".

## Done and pushed
| Area | What | Commit |
|---|---|---|
| Course Connect | Hub reshaped, goal spaces, "For you right now", national library | 2a to 2c |
| Library filters | Trade or sector and county filters (held migration, switch off) | e00326f |
| Community boards | 18 boards for apprentices, workers, gap year (held migration, switch off) | 2d |
| Starter posts | From UBP posts on goal spaces, 18 community boards, and 9 existing campus boards | b76c4cb to a later commit |
| College links | About 79 of 94 colleges link straight to a verified page | 47fc801 |
| Accessibility | Button and tab roles, selected states, switch role, headings, image labels, 4.5:1 contrast, bigger tap areas | 07aef8c, 1f9e944, 7482561, 8b8dd8a |
| Run sheet | Order of work after Apple approves | 3586c0a |

## Open, waiting for the founder
1. College display names: about 11 names in `institutions.js` do not match real colleges (see `institution-list-check.md`). Recommended: rename display names only, keep ids.
2. Accessibility still to do: Weekly Blueprint voice player and captions (new build, talk first). Run a light and dark check on a real phone.
3. Founder decisions: F1 Foundation half price vs standard checkout, Pro gate after 31 Jan, Verified tick proof, child safety page email, website dark mode.
4. New ideas from the interviews: the founder will send them. Set each up one at a time.
5. Not yet checked: Greenhills, Sallynoggin, Tipperary, Ballina, Carrick-on-Shannon and LSB links.

## After Apple approves
Follow `post-approval-run-sheet.md`.

## Interviews (Fri 18 Dec)
Efstathios, Khoi, Gabriel, Michael, Ben, Hamna, Keelan, Martin, Grace. The founder gives notes in one batch. Log and score then. Efstathios made a very strong impression (founder, 18 Dec). Pairing board: https://claude.ai/artifact/4CKVWDyuaieTAJ92t2wnzy
Open: Keelan asked for confirmation the placement is fully remote. Ben's personal email spelling. Michael's zip and SharePoint link not opened. Eligibility checks with Maynooth: Daragh, Harold, Rakib, Hamna, Lloyd, Namitha, Khoi.

## Finishing pass (Mon 21 Dec 2026, night)
JS only. Nothing applied to production, no OTA publish, no merge to main. Apple review untouched (build 6).

| Step | What | Where |
|---|---|---|
| Press feel | Ten different press fades unified: 0.8 for cards and buttons, 0.7 for text links. 0.96 and 1 left alone on purpose | 124 files |
| Photo edges | The faint ring (`photoEdge`) now draws round avatar photos. It was defined but never used | `components/directory/Avatar.jsx` |
| Smooth corners | The smooth iOS corner added to the error, file upload, Pro notice, Pro gate and map cards. Card and Button already had it | `components/ui` |
| Radius audit | Odd corner radii (5, 7, 9, 11, 13, 15, 17, 19, 21, 23) moved up by 1px to the even family. Up only, so small circles stay round | 71 files |

Not done: the signed in screens were not looked at on a screen, only the sign in and sign up screens, in light and dark. The web bundle builds. Do a light and dark check on a real phone before publishing this over the air after Apple approves.
Still open from the radius audit: 14 (115 uses) and 18 (77) and 22 (35) are common literals outside the token family (card 16, button 12, badge 8, pill 20). Pull them into the tokens in a later pass, with a screen check.
