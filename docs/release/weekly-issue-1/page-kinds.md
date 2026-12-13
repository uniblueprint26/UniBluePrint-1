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

### `cover`

The founder carousel look: a dark photo collage fills the page, the UBP mark with an underline top left, a series code top right, a small spaced label above a big white serif title, an italic subtitle, SWIPE bottom left and a page counter bottom right.

```json
{
  "id": "p1", "kind": "cover",
  "label": "THE WEEKLY BLUEPRINT", "title": "Back in\nthe swing", "subtitle": "The structure behind your success.",
  "series": "S01 / E02",
  "layout": "mosaic-8",
  "photos": [ { "url": "https://...", "alt": "Students at a table", "credit": "UBP", "focus": { "x": 40, "y": 30 } } ],
  "overlay": { "strength": 62, "tint": "navy" },
  "caps": true, "mark": true, "swipe": true, "counter": true,
  "titleAt": "middle",
  "toc": "Cover"
}
```

| Field | Rule |
|---|---|
| `label` | up to 40 characters, shown spaced out above the title |
| `title` | up to 120 characters, three lines at most. A new line is a line break. The size shrinks to fit, never below 22 |
| `subtitle` | up to 220 characters, italic |
| `series` | up to 24 characters. Empty uses the issue series, or the issue number |
| `layout` | one of the collage layouts below. An unknown id falls back to `mosaic-6` |
| `photos` | up to 8, https only. Photo 1 goes in place 1. A missing photo shows a colour block |
| `photos[].focus` | `x` and `y` in percent (0 to 100). Which part of the photo stays in view |
| `overlay.strength` | 0 to 100, the darkening over the collage. 62 by default |
| `overlay.tint` | `navy` or `issue` (the issue colour) |
| `caps`, `mark`, `swipe`, `counter` | switch the capital letters, UBP mark, SWIPE hint and page counter on or off |
| `titleAt` | `middle` or `bottom` |
| `toc` | the name in the contents page. Leave out to leave the cover out of the contents. `false` also leaves it out |

A cover with nothing in it still draws (colour blocks and the mark). It never shows a blank page.

### `blocks`

A page made of a stack of blocks. Every new page idea is a new arrangement of blocks, never new app code.

```json
{
  "id": "p3", "kind": "blocks", "title": "Feature", "toc": "The feature",
  "tone": "paper", "layout": "stack",
  "backdrop": { "photos": [ { "url": "https://..." } ], "layout": "mosaic-6", "fade": 78, "tone": "dark", "tint": "navy" },
  "blocks": [
    { "id": "b1", "type": "kicker", "text": "FEATURE" },
    { "id": "b2", "type": "headline", "text": "Why the first week back matters", "size": "l" },
    { "id": "b3", "type": "paragraph", "text": "Write less, say **more**." }
  ]
}
```

| Field | Rule |
|---|---|
| `tone` | `paper` (light, navy in dark mode), `navy` (always navy), `issue` (the issue colour) |
| `layout` | `stack` (from the top), `centred` (vertically centred), `bleed` (first photo edge to edge) |
| `title` | 80 characters, only for the editor page list |
| `backdrop` | optional faded collage behind the text. Ignored if it has no photo |
| `blocks` | up to 40. Unknown types and empty blocks are dropped by the app |

Text in `paragraph`, `callout` and `pullQuote` can use `**bold**` and `*italic*`. Nothing else is read as markup.

#### Blocks

Lengths are in characters, counts are in items. "Needs" is what must be filled in or the app skips the block.

##### Text

| Block | Fields (limit) | Needs |
|---|---|---|
| `headline` Headline | `text` (120), `size` [l/m/s], `align` [left/centre] | `text` |
| `kicker` Small label | `text` (60), `align` [left/centre] | `text` |
| `subhead` Subheading | `text` (160) | `text` |
| `paragraph` Paragraph | `text` (1500), `style` [plain/serif/italic], `align` [left/centre] | `text` |
| `pullQuote` Pull quote | `text` (220), `by` (80) | `text` |
| `callout` Callout | `tone` [info/tip/warn], `title` (60), `text` (400) | `text` |
| `byline` Byline | `name` (80), `role` (80), `date` (40) | `name` |

##### Pictures

| Block | Fields (limit) | Needs |
|---|---|---|
| `photo` Photo | `photo`, `caption` (160), `ratio` [16:9/4:3/3:2/1:1/3:4], `bleed` | `photo` |
| `photoPair` Two photos | `photos` (2), `caption` (160) | `photos` |
| `photoStrip` Photo strip | `photos` (6), `caption` (160) | `photos` |
| `gallery` Gallery (swipe) | `photos` (12), `caption` (160) | `photos` |

##### Numbers and lists

| Block | Fields (limit) | Needs |
|---|---|---|
| `bigStat` Big number | `value` (14), `label` (100) | `value` |
| `statRow` Number row | `stats` (4) | `stats` |
| `checklist` Checklist | `title` (80), `items` (12) | `items` |
| `steps` Numbered steps | `title` (80), `items` (10) | `items` |
| `timeline` Timeline | `title` (80), `items` (10) | `items` |
| `eventList` Event list | `title` (80), `items` (10) | `items` |

##### Offers and buttons

| Block | Fields (limit) | Needs |
|---|---|---|
| `offerCard` Offer card | `partner` (60), `deal` (120), `note` (200), `code` (30), `buttonLabel` (30), `route`, `url` | `partner`, `deal` |
| `sponsor` Partner slot | `label` [Partner/From UBP], `name` (60), `text` (240), `image`, `buttonLabel` (30), `route`, `url` | `name` |
| `coachCard` Coach card | `slug`, `note` (200) | `slug` |
| `partnerCard` Partner card | `slug`, `note` (200) | `slug` |
| `button` Button | `label` (40), `route`, `url` | `label` |
| `linkRow` Link row | `items` (6) | `items` |

##### Extras

| Block | Fields (limit) | Needs |
|---|---|---|
| `countdown` Countdown | `to`, `label` (80), `doneText` (80) | `to` |
| `poll` Poll | `question` (140), `options` (5) | `question`, `options` |
| `divider` Divider | `style` [line/dots] | nothing |
| `spacer` Space | `size` [s/m/l] | nothing |
| `fromUbp` From UBP tag | `label` [From UBP/Posted by UBP] | nothing |
| `share` Share button | `label` (30) | nothing |

`items` lists: `statRow` items are `{value, label}`; `steps` are `{title, text}`; `timeline` are `{date, text}`; `eventList` are `{date, place, title}`; `linkRow` are `{label, route, url}`; `checklist` items are lines of text (one per line in the editor). `photo` is `{url, alt, credit, focus}`. A `route` is an app screen name that already exists in the app, such as `Lifestyle`. A name the app does not have does nothing. A `url` must start with `https://`. `sponsor` must say `Partner` or `From UBP`.

`coachCard` and `partnerCard` take the slug of a coach or partner from the roster tables and read the live card, so they stay up to date.

`poll` votes are kept in `weekly_poll_votes`. A member sees the results only after voting. One vote each.

## Collage layouts

Layouts are data in `app/src/lib/weekly/collage.js`. Each is a list of rectangles in percent of the page (x, y, w, h), filled in order by the photos. Layouts that "fill the page" tile it exactly (a test checks this). "Loose frames" layouts sit on a tinted page with tilted frames.

| Id | Name | Photos | Kind |
|---|---|---|---|
| `hero` | One big photo | 1 | fills the page |
| `split-v` | Two side by side | 2 | fills the page |
| `split-h` | Two stacked | 2 | fills the page |
| `hero-left-2` | Big left, two right | 3 | fills the page |
| `hero-top-2` | Big top, two below | 3 | fills the page |
| `grid-4` | Four in a grid | 4 | fills the page |
| `hero-strip-4` | Big top, three along the bottom | 4 | fills the page |
| `portrait-4` | Four tall photos | 4 | fills the page |
| `mosaic-5` | Mosaic of five | 5 | fills the page |
| `mosaic-6` | Mosaic of six, like the reference | 6 | fills the page |
| `grid-6` | Six in a grid | 6 | fills the page |
| `mosaic-7` | Mosaic of seven | 7 | fills the page |
| `mosaic-8` | Mosaic of eight, the reference | 8 | fills the page |
| `film-strip` | Film strip | 5 | loose frames |
| `polaroid-3` | Three polaroids | 3 | loose frames |
| `polaroid-4` | Four polaroids | 4 | loose frames |
| `polaroid-5` | Five polaroids | 5 | loose frames |

The best layout for the number of photos is suggested in the cover designer. Changing layout keeps the photos in order.

## Adding a new collage layout

No app code changes, only data. It reaches phones in the next OTA update (not by editing the database), because the layout table ships with the app and with the website editor.

1. Open `app/src/lib/weekly/collage.js` and add an entry to `LAYOUTS`:

```js
{ id: 'hero-bottom-3', name: 'Big bottom, three above', count: 4, tiles: true,
  slots: [S(0, 0, 34, 40), S(34, 0, 33, 40), S(67, 0, 33, 40), S(0, 40, 100, 60)] },
```

   `S(x, y, w, h)` is a rectangle in percent. Add `{ r: -6, frame: 'polaroid' }` as the fifth argument for a tilted frame (and `tiles: false`).
2. Use a new, short, lower case `id`. Never change or reuse the id of a layout that issues already use.
3. Run `npx vitest run src/lib/weekly`. The tests check that the id is unique, that `count` matches the slots, that every rectangle stays inside the page, and that every layout with `tiles: true` covers the page exactly once (no gaps, no overlaps).
4. Open the website editor, pick the layout in the cover designer and look at the preview in light and dark mode.
5. Ship the app update as an OTA update. Until members have it, an older app shows an issue that uses the new id with the default layout (`mosaic-6`), so publish a new issue only after the update has had time to reach people.

## When a piece is missing

A layout with no `cover` page shows the classic cover. A layout with no `standard` `contents` page has no contents page. The editor warns about both.
