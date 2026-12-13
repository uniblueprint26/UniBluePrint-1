// Publishing rules and Dublin time, shared by the website editor and its tests.
//
// An issue row has: published (boolean), publish_at (timestamp or null), preview_only (boolean),
// review_status ('draft' | 'ready' | 'approved'), review_requested_by, approved_by.
// The database enforces the same rules (see supabase/migrations/20261216000100_*). These helpers
// let the editor show the right buttons and explain a refusal in plain words.

import { isObj } from './text.js'

export const TZ = 'Europe/Dublin'

// What the reader sees for an issue, at a moment in time.
//   preview    marked preview only: visible to the team in the app, never to members
//   draft      being written
//   ready      waiting for a second person to look it over
//   approved   signed off, not published yet
//   scheduled  published with a date and time still to come
//   live       members can read it
export function issueStatus(issue, now = Date.now()) {
  const i = isObj(issue) ? issue : {}
  if (i.preview_only) return 'preview'
  if (i.published) {
    const at = i.publish_at ? Date.parse(i.publish_at) : NaN
    return Number.isFinite(at) && at > now ? 'scheduled' : 'live'
  }
  if (i.review_status === 'approved') return 'approved'
  if (i.review_status === 'ready') return 'ready'
  return 'draft'
}

export const STATUS_LABELS = {
  preview: 'Preview only',
  draft: 'Draft',
  ready: 'Ready for review',
  approved: 'Approved',
  scheduled: 'Scheduled',
  live: 'Live',
}

// Can this person approve? A second person must sign off. The founder can approve their own work.
export function canApprove(issue, me) {
  const i = isObj(issue) ? issue : {}
  const m = isObj(me) ? me : {}
  if (i.published) return { ok: false, reason: 'This issue is already published.' }
  if (i.review_status !== 'ready') return { ok: false, reason: 'Ask for a review first.' }
  if (m.isFounder) return { ok: true }
  if (m.id && i.review_requested_by && m.id === i.review_requested_by) {
    return { ok: false, reason: 'A second person needs to approve this. The founder can approve their own work.' }
  }
  return { ok: true }
}

// Can this person publish (now or at a time)? Approved first, unless the founder overrides.
// problems is the list from validateIssue: errors block, warnings do not.
export function canPublish(issue, me, problems = []) {
  const i = isObj(issue) ? issue : {}
  const m = isObj(me) ? me : {}
  if (i.preview_only) return { ok: false, reason: 'Turn off "Preview only" first.' }
  if (problems.some(p => p && p.level === 'error')) return { ok: false, reason: 'Fix the errors in the checks first.' }
  if (i.review_status !== 'approved' && !m.isFounder) return { ok: false, reason: 'A second person needs to approve it first.' }
  return { ok: true }
}

// ── Dublin time ─────────────────────────────────────────────────────────────

function tzOffsetMinutes(ms, tz) {
  const f = new Intl.DateTimeFormat('en-GB', { timeZone: tz, hour12: false, year: 'numeric', month: '2-digit', day: '2-digit', hour: '2-digit', minute: '2-digit', second: '2-digit' })
  const p = Object.fromEntries(f.formatToParts(new Date(ms)).map(x => [x.type, x.value]))
  const asUtc = Date.UTC(+p.year, +p.month - 1, +p.day, +p.hour % 24, +p.minute, +p.second)
  return Math.round((asUtc - ms) / 60000)
}

// "2026-12-26T09:00" typed as Dublin time becomes the right instant (ISO string, UTC).
export function dublinLocalToIso(local) {
  if (typeof local !== 'string' || !/^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}$/.test(local)) return null
  const guess = Date.parse(`${local}:00Z`)
  if (Number.isNaN(guess)) return null
  // Two passes handle a time near a clock change.
  let ms = guess - tzOffsetMinutes(guess, TZ) * 60000
  ms = guess - tzOffsetMinutes(ms, TZ) * 60000
  return new Date(ms).toISOString()
}

// An instant as "2026-12-26T09:00" in Dublin time, for a datetime-local input.
export function isoToDublinLocal(iso) {
  const t = Date.parse(iso || '')
  if (Number.isNaN(t)) return ''
  return new Date(t + tzOffsetMinutes(t, TZ) * 60000).toISOString().slice(0, 16)
}

export function formatDublin(iso, { dateOnly = false } = {}) {
  const t = Date.parse(iso || '')
  if (Number.isNaN(t)) return ''
  if (dateOnly) return new Date(t).toLocaleDateString('en-IE', { timeZone: TZ, day: 'numeric', month: 'short', year: 'numeric' })
  return new Date(t).toLocaleString('en-IE', { timeZone: TZ, day: 'numeric', month: 'short', year: 'numeric', hour: '2-digit', minute: '2-digit', hour12: false })
}

// A schedule must be in the future. Returns an error message or ''.
export function scheduleProblem(local, now = Date.now()) {
  const iso = dublinLocalToIso(local)
  if (!iso) return 'Choose a date and time.'
  if (Date.parse(iso) <= now + 60000) return 'Choose a time in the future, or use Publish now.'
  return ''
}
