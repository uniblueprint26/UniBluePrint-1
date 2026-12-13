// The standard fixed pages of a Weekly Blueprint issue, as data. Each one is drawn by the app from
// live data (deals, coaches, Foundation, ads) or from the ten editorial content rows. A layout can
// list them in any order with { "kind": "standard", "key": "deals-1" }.
//
// This file is shared by the app (page building and cleaning) and the website editor (the page
// picker and the content forms). Pure JavaScript.

import { arr, cap, capBody, isObj } from './text.js'

// Order here is the order of the "Weekly standard" template.
export const STANDARD_PAGES = [
  { key: 'contents', label: 'Contents', note: 'Lists every page that has a contents label.' },
  { key: 'deals-1', label: 'Deals and discounts', toc: 'Deals & Discounts', note: 'Live partner deals, first half.' },
  { key: 'deals-2', label: 'More deals', note: 'Live partner deals, second half.' },
  { key: 'deal-room', label: 'The Deal Room', note: 'Pro and the deals it unlocks.' },
  { key: 'coach-1', label: 'Coach spotlight one', toc: 'Coach Spotlights', note: 'A coach picked from the roster.' },
  { key: 'coach-2', label: 'Coach spotlight two', note: 'A second coach.' },
  { key: 'foundation-1', label: 'Foundation focus one', toc: 'Foundation Focus', note: 'Hidden when Foundation is closed.' },
  { key: 'foundation-2', label: 'Foundation focus two', note: 'Hidden when Foundation is closed.' },
  { key: 'campus-events-1', label: 'Campus Connect events', toc: 'Campus Connect', needs: 'campus_events', note: 'Left out when there are no events.' },
  { key: 'campus-events-2', label: 'More events', needs: 'campus_events2', note: 'Left out with fewer than two events.' },
  { key: 'off-campus', label: 'Around Ireland', needs: 'campus_events', note: 'Events grouped by place.' },
  { key: 'student-spotlight-grid', label: 'Student spotlight cards', toc: 'Student Spotlight', needs: 'student_lines', note: 'Left out when empty.' },
  { key: 'student-spotlight-featured', label: 'Featured student story', needs: 'student_featured', note: 'Left out when empty.' },
  { key: 'campus-guide', label: 'Campus guide', toc: 'Campus Guide', needs: 'campus_guide', note: 'Left out when empty.' },
  { key: 'lifestyle-edit', label: 'The Lifestyle edit', toc: 'Lifestyle Edit', note: 'Live fashion partners.' },
  { key: 'blog', label: 'From the blog', toc: 'Blog', note: 'Latest blog posts.' },
  { key: 'marketplace', label: 'The Marketplace', toc: 'Marketplace', note: 'Live marketplace listings.' },
  { key: 'team', label: 'Meet the team', toc: 'UBP Team', needs: 'team', note: 'Left out when empty.' },
  { key: 'money-moves', label: 'Money Moves', toc: 'Money Moves', needs: 'money_moves', note: 'Left out when empty.' },
  { key: 'coach-board', label: 'The Coach Board', toc: 'Coach Board', needs: 'coach_board', note: 'Left out when empty.' },
  { key: 'ubp-board-week-ahead', label: 'UBP Board and Week Ahead', needs: 'ubp_or_week', note: 'Left out when both are empty.' },
  { key: 'ad-board', label: 'The Ad Board', toc: 'Ad Board', note: 'Live ads.' },
  { key: 'blueprint-feature', label: 'Blueprint feature', needs: 'blueprint_feature', note: 'Left out when empty.' },
  { key: 'founders-note', label: "Founders' note", needs: 'founders_note', note: 'Left out when empty.' },
  { key: 'closing', label: 'Closing page', note: 'That is a wrap.' },
]

export const STANDARD_KEYS = STANDARD_PAGES.map(p => p.key)

export function standardInfo(key) {
  return STANDARD_PAGES.find(p => p.key === key) || null
}

const nonEmpty = v => typeof v === 'string' && v.trim().length > 0
const lineList = v => (isObj(v) && Array.isArray(v.lines) ? v.lines.filter(l => typeof l === 'string' && l.trim()) : [])

// Does this standard page have anything to show? content must already be cleaned.
export function standardAvailable(key, content, foundationOpen = true) {
  const c = isObj(content) ? content : {}
  if (key === 'foundation-1' || key === 'foundation-2') return !!foundationOpen
  const info = standardInfo(key)
  if (!info) return false
  switch (info.needs) {
    case 'campus_events': return lineList(c.campus_events).length > 0
    case 'campus_events2': return lineList(c.campus_events).length >= 2
    case 'student_lines': return lineList(c.student_spotlight).length > 0
    case 'student_featured': return nonEmpty(c.student_spotlight && c.student_spotlight.featuredName)
    case 'campus_guide': return nonEmpty(c.campus_guide && c.campus_guide.title)
    case 'team': return nonEmpty(c.team && c.team.name)
    case 'money_moves': return nonEmpty(c.money_moves && c.money_moves.tip)
    case 'coach_board': return lineList(c.coach_board).length > 0
    case 'ubp_or_week': return lineList(c.ubp_board).length > 0 || lineList(c.week_ahead).length > 0
    case 'blueprint_feature': return nonEmpty(c.blueprint_feature && c.blueprint_feature.title)
    case 'founders_note': return nonEmpty(c.founders_note && c.founders_note.body)
    default: return true
  }
}

// ── Cleaning the ten editorial content rows ────────────────────────────────
// weekly_issue_content rows are freeform jsonb. A row with the wrong shape (a string where a list
// should be, a number where text should be) used to be able to crash a page. After this, every one
// of them has the right shape, even if it is empty.

const LINES = (v) => {
  const src = isObj(v) ? v.lines : null
  const list = Array.isArray(src) ? src : (typeof src === 'string' ? src.split('\n') : [])
  return { lines: list.filter(l => typeof l === 'string').map(l => cap(l, 400)).filter(Boolean).slice(0, 60) }
}

const FIELDS = (spec) => (v) => {
  const o = isObj(v) ? v : {}
  const out = {}
  for (const [k, [kind, n]] of Object.entries(spec)) {
    out[k] = kind === 'body' ? capBody(o[k], n) : cap(o[k], n)
  }
  return out
}

const CONTENT_CLEANERS = {
  campus_events: LINES,
  coach_board: LINES,
  ubp_board: LINES,
  week_ahead: LINES,
  student_spotlight: (v) => ({
    ...LINES(v),
    ...FIELDS({ featuredName: ['line', 80], featuredTeaser: ['body', 600], featuredSlug: ['line', 120] })(v),
  }),
  campus_guide: FIELDS({ title: ['line', 120], body: ['body', 3000] }),
  team: FIELDS({ name: ['line', 80], role: ['line', 80], intro: ['body', 1200] }),
  money_moves: FIELDS({ coachName: ['line', 100], tip: ['body', 2000] }),
  blueprint_feature: FIELDS({ kicker: ['line', 60], title: ['line', 140], body: ['body', 2500] }),
  founders_note: FIELDS({ body: ['body', 4000] }),
}

export const STANDARD_CONTENT_KEYS = Object.keys(CONTENT_CLEANERS)

// Returns a copy of the content object where the ten standard rows have safe shapes. Other rows
// (wrapped, layout) are passed through for their own cleaners.
export function cleanStandardContent(raw) {
  const src = isObj(raw) ? raw : {}
  const out = { ...src }
  for (const key of STANDARD_CONTENT_KEYS) {
    try { out[key] = CONTENT_CLEANERS[key](src[key]) } catch { out[key] = CONTENT_CLEANERS[key](null) }
  }
  return out
}

// The same fields as a form spec, for the website editor. Labels say what the reader sees.
export const STANDARD_CONTENT_FIELDS = {
  campus_events: { label: 'Campus Connect events', fields: [{ key: 'lines', type: 'lines', label: 'One event per line', hint: 'Group or place | Event | Date | Location' }] },
  student_spotlight: { label: 'Student spotlight', fields: [
    { key: 'lines', type: 'lines', label: 'Short story cards', hint: 'Name | Headline | Short teaser' },
    { key: 'featuredName', type: 'text', label: 'Featured story: name' },
    { key: 'featuredTeaser', type: 'textarea', label: 'Featured story: opening hook', hint: 'A few sentences. The full story is a blog post.' },
    { key: 'featuredSlug', type: 'text', label: 'Blog post slug to link to', hint: 'The end of the blog post address, for example back-to-campus-guide' },
  ] },
  campus_guide: { label: 'Campus guide', fields: [
    { key: 'title', type: 'text', label: 'Guide title' },
    { key: 'body', type: 'textarea', label: 'Excerpt shown in the issue' },
  ] },
  team: { label: 'Meet the team', fields: [
    { key: 'name', type: 'text', label: 'Name' },
    { key: 'role', type: 'text', label: 'Role or team' },
    { key: 'intro', type: 'textarea', label: 'Short personal introduction' },
  ] },
  money_moves: { label: 'Money Moves', fields: [
    { key: 'coachName', type: 'text', label: 'Coach name' },
    { key: 'tip', type: 'textarea', label: "This week's tip" },
  ] },
  coach_board: { label: 'The Coach Board', fields: [{ key: 'lines', type: 'lines', label: 'One quote per line', hint: 'Coach name | Their role | Quote' }] },
  ubp_board: { label: 'The UBP Board', fields: [{ key: 'lines', type: 'lines', label: 'One update per line' }] },
  week_ahead: { label: 'The Week Ahead', fields: [{ key: 'lines', type: 'lines', label: 'One item per line' }] },
  blueprint_feature: { label: 'Blueprint feature', fields: [
    { key: 'kicker', type: 'text', label: 'Feature type', hint: 'For example Opportunity of the Week' },
    { key: 'title', type: 'text', label: 'Title' },
    { key: 'body', type: 'textarea', label: 'Body' },
  ] },
  founders_note: { label: "Founders' note", fields: [{ key: 'body', type: 'textarea', label: 'The note, in your own voice' }] },
}

export function linesOf(v) { return arr(isObj(v) ? v.lines : null) }
