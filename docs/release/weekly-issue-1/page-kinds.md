# Weekly Blueprint: page kinds

Every page of an issue is one of the kinds below. The team never needs a new app build to add a page: a page is data, and every new idea is a new arrangement of existing kinds and blocks.

## Safety rules (apps in the stores today follow them)

- A page kind the app does not know is skipped quietly. It never crashes the reader and never shows an error.
- A page with missing or wrong data is skipped (or drawn plainly) and the pages around it are unaffected. One bad page cannot take the issue down.
- Text is cut to the limits below. Pictures must be `https` addresses. Anything else is treated as empty.
- An older app build ignores the `layout` row entirely and shows the issue the classic way. A build with this code reads the layout.

## Where pages live

An issue has rows in `weekly_issue_content`, one per `page_key`:

| page_key | What it is |
|---|---|
| `layout` | The new page list: cover, blocks, standard pages and Wrapped style pages in any order. The website editor writes this. |
| `wrapped` | The original Ireland Wrapped page list (issue 1). Still read exactly as before. |
| `campus_events`, `student_spotlight`, `campus_guide`, `team`, `money_moves`, `coach_board`, `ubp_board`, `week_ahead`, `blueprint_feature`, `founders_note` | The ten editorial rows used by the standard pages. |

If an issue has a valid `layout`, the layout decides the page order. If not, the classic order is used (cover, contents, Wrapped pages if any, the standard pages).

## Kinds that a layout can hold

### `standard`

```json
{ "kind": "standard", "key": "deals-1" }
```

Draws one of the classic pages from live data. Keys: `contents`, `deals-1`, `deals-2`, `deal-room`, `coach-1`, `coach-2`, `foundation-1`, `foundation-2`, `campus-events-1`, `campus-events-2`, `off-campus`, `student-spotlight-grid`, `student-spotlight-featured`, `campus-guide`, `lifestyle-edit`, `blog`, `marketplace`, `team`, `money-moves`, `coach-board`, `ubp-board-week-ahead`, `ad-board`, `blueprint-feature`, `founders-note`, `closing`. A page with nothing to show is left out. The Foundation pages are left out while Foundation is closed.

### Wrapped kinds

`section`, `story`, `stat`, `list`, `quote`, `collage`, `tribute`, `credits`, `top10`, `month`, `quiz`, `county`, `awards`, `playlist`, `ubp`, `moment`, `capsule`, `recap`, `timeline`, `finale`. Fields and limits are in `wrapped-schema.md`.
