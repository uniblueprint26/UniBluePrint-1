# College list check (18 Dec 2026)

Checked against public sources. Nothing in `app/src/data/institutions.js` was changed, because every college id is stored on members' profiles and in their community. Changing a name or an id is your decision.

## Links added
Shannon College (University of Galway welfare page), Pulse College, Senior College Dún Laoghaire (now Blackrock Further Education Institute, bfei.ie student support), Ballsbridge College (ballsbridgecollege.com).

## Names in our list that do not match a real college, or have changed
| Our id | Our name | What I found |
|---|---|---|
| `scdl` | Senior College Dún Laoghaire | Now Blackrock Further Education Institute (bfei.ie), also called Dublin College Blackrock. A separate college, Dún Laoghaire Further Education Institute (dfei.ie), is on Cumberland Street. |
| `bcfe` | Ballsbridge College of Further Education | Now City of Dublin FET College Ballsbridge. Same site, new name. |
| `killester_cfe` | Killester College of Further Education | Now listed as Cathal Brugha FET Campus (City of Dublin ETB). Its own site (killestercollege.ie) would not open, so no link added. |
| `pearse_cfe` | Pearse College of Further Education | pearsecollege.ie redirects to Crumlin College of Further Education. |
| `navan_cfe` | Navan College of Further Education | No college with this name found. Louth and Meath ETB runs further education in Navan. |
| `westcork_cfe` | West Cork College of Further Education | No college with this name. The real one is Cork College of FET West Cork Campus, Skibbereen. |
| `roscommon_cfe` | Roscommon College of Further Education | Real name is Roscommon Further Education Centre (Galway and Roscommon ETB). |
| `sligo_cfe` | Sligo College of Further Education | Real name is Sligo College of Further Education and Training (Mayo, Sligo and Leitrim ETB), merged in 2024. |
| `tullamore_cfe` | Tullamore College of Further Education | Real name is Tullamore Further Education and Training Centre (Laois and Offaly ETB). |
| `kilkenny_cfe` | Kilkenny College of Further Education | Real name is College of FET Kilkenny, Ormonde Road (also called Ormonde College), Kilkenny and Carlow ETB. |
| `wexford_cfe` | Wexford College of Further Education | Real name is Wexford College of Further Education and Training. Selskar College is a separate school. |

Not yet checked: `greenhills_cfe` (greenhillscollege.ie is a community college, not a further education college), `sallynoggin_cfe`, `tipperary_cfe`, `ballina_cfe`, `carrickonshannon_cfe`, `lsb` (no result from search).

## Choices for you
1. Leave names as they are and keep search links for these (safe, nothing changes for members).
2. Rename the display names only, keep the ids. Members keep their community and see the real name. This is the cleanest fix.
3. Merge duplicates later (for example Pearse into Crumlin) with a database step. Do not do this before Apple approves.
