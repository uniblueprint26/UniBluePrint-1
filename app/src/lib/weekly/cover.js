// The cover page and the faded collage behind inner pages.
//
// The look follows the founder's carousel: a dark photo collage fills the whole page, the UBP mark
// with an underline sits top left, a small series code top right, a small spaced label above a huge
// white serif title, an italic subtitle, SWIPE bottom left and a page counter bottom right.
//
// This file is the pure part: cleaning the data and the text fitting. The app draws it in
// components/weeklyBlueprint/CoverPage.jsx and the website editor draws the same thing in HTML.

import { arr, bool, cap, capBody, clampNum, isObj, oneOf, pad2 } from './text.js'
import { DEFAULT_LAYOUT, cleanPhotoList, validLayoutId } from './collage.js'

export const COVER_LIMITS = {
  label: 40,
  title: 60,
  subtitle: 220,
  series: 24,
  maxTitleLines: 3,
}

export const DEFAULT_OVERLAY = { strength: 62, tint: 'navy' }

function cleanOverlay(o) {
  const x = isObj(o) ? o : {}
  return {
    strength: Math.round(clampNum(x.strength, 0, 100, DEFAULT_OVERLAY.strength)),
    tint: oneOf(x.tint, ['navy', 'issue'], DEFAULT_OVERLAY.tint),
  }
}

// A cover page, cleaned. Never throws. A cover with nothing in it still draws (a tint collage and
// the mark), so it never shows a blank page.
export function cleanCover(raw) {
  const r = isObj(raw) ? raw : {}
  const layout = validLayoutId(r.layout, DEFAULT_LAYOUT)
  return {
    label: cap(r.label, COVER_LIMITS.label),
    title: capBody(r.title, COVER_LIMITS.title * 2).replace(/\n{2,}/g, '\n'),
    subtitle: cap(r.subtitle, COVER_LIMITS.subtitle),
    series: cap(r.series, COVER_LIMITS.series),
    layout,
    photos: cleanPhotoList(r.photos),
    overlay: cleanOverlay(r.overlay),
    caps: bool(r.caps, true),
    mark: bool(r.mark, true),
    swipe: bool(r.swipe, true),
    counter: bool(r.counter, true),
    titleAt: oneOf(r.titleAt, ['middle', 'bottom'], 'middle'),
    // 'collage' is the dark photo cover. 'newspaper' is the front page on cream paper.
    style: oneOf(r.style, ['collage', 'newspaper'], 'collage'),
  }
}

// The collage behind a blocks page.
export const DEFAULT_BACKDROP = { fade: 78, tone: 'dark', tint: 'navy' }

export function cleanBackdrop(raw) {
  if (!isObj(raw)) return null
  const photos = cleanPhotoList(raw.photos)
  // A backdrop with no picture at all is switched off, so a half made one never shows a plain tint.
  if (!photos.some(Boolean)) return null
  return {
    layout: validLayoutId(raw.layout, DEFAULT_LAYOUT),
    photos,
    fade: Math.round(clampNum(raw.fade, 0, 100, DEFAULT_BACKDROP.fade)),
    tone: oneOf(raw.tone, ['dark', 'light', 'auto'], DEFAULT_BACKDROP.tone),
    tint: oneOf(raw.tint, ['navy', 'issue'], DEFAULT_BACKDROP.tint),
  }
}

// The veil over a backdrop. fade 0 shows the photos as they are, 100 hides them nearly completely.
export function veilAlpha(fade) {
  return Math.round((clampNum(fade, 0, 100, DEFAULT_BACKDROP.fade) / 100) * 0.96 * 100) / 100
}

// Resolve tone 'auto' with the reader's mode. Returns 'dark' or 'light'.
export function backdropTone(tone, isDark) {
  if (tone === 'auto') return isDark ? 'dark' : 'light'
  return tone === 'light' ? 'light' : 'dark'
}

// ── Title fitting ───────────────────────────────────────────────────────────
// The title is huge and the editor types anything from one word to a sentence. fitTitle picks the
// biggest size at which the words wrap into at most three lines that all fit the width.
// Widths are estimates from an average letter width, so the app also lets each line shrink if it
// has to (adjustsFontSizeToFit) and never relies on this alone.

const CHAR_W_CAPS = 0.7
const CHAR_W_MIXED = 0.56

function wrapWords(words, size, width, charW) {
  const lines = []
  let cur = ''
  for (const w of words) {
    const next = cur ? `${cur} ${w}` : w
    if (next.length * size * charW <= width || !cur) cur = next
    else { lines.push(cur); cur = w }
  }
  if (cur) lines.push(cur)
  return lines
}

export function fitTitle(text, opts = {}) {
  const {
    width = 300, maxLines = COVER_LIMITS.maxTitleLines, maxSize = 64, minSize = 22, caps = true,
  } = opts
  const src = typeof text === 'string' ? text : ''
  const shown = caps ? src.toUpperCase() : src
  const forced = shown.split('\n').map(s => s.replace(/\s+/g, ' ').trim()).filter(Boolean)
  if (forced.length === 0) return { lines: [], fontSize: maxSize, lineHeight: Math.round(maxSize * 1.05) }
  const charW = caps ? CHAR_W_CAPS : CHAR_W_MIXED
  const groups = forced.slice(0, maxLines).map(l => l.split(' '))
  for (let size = maxSize; size >= minSize; size -= 1) {
    const lines = []
    for (const words of groups) lines.push(...wrapWords(words, size, width, charW))
    if (lines.length <= maxLines && lines.every(l => l.length * size * charW <= width)) {
      return { lines, fontSize: size, lineHeight: Math.round(size * 1.06) }
    }
  }
  // Nothing fits even at the smallest size: keep the first lines, put the rest on the last one.
  const all = groups.flatMap(words => wrapWords(words, minSize, width, charW))
  const lines = all.length > maxLines ? [...all.slice(0, maxLines - 1), all.slice(maxLines - 1).join(' ')] : all
  return { lines, fontSize: minSize, lineHeight: Math.round(minSize * 1.06) }
}

// The small text under the title, shrunk a little when it is long.
export function subtitleSize(text, width = 300) {
  const n = typeof text === 'string' ? text.length : 0
  if (n <= 70) return 15
  if (n <= 130) return 13.5
  return 12.5
}

// The series code at top right: what the editor typed, else "ISSUE 004" from the issue number.
export function seriesText(cover, issueNumber) {
  const typed = cover && cover.series ? cover.series : ''
  if (typed) return typed.toUpperCase()
  const num = Number(issueNumber)
  return Number.isFinite(num) && num > 0 ? `ISSUE ${String(Math.floor(num)).padStart(3, '0')}` : ''
}

// "03/12" from the real page position (first page is 1).
export function counterText(index, total) {
  const t = Math.max(1, Math.floor(Number(total) || 1))
  const i = Math.min(t, Math.max(1, Math.floor(Number(index) || 0) + 1))
  return `${pad2(i)}/${pad2(t)}`
}

// A readable description of the cover for screen readers.
export function coverSummary(cover, issueNumber) {
  const bits = []
  const series = seriesText(cover, issueNumber)
  if (series) bits.push(series)
  if (cover.label) bits.push(cover.label)
  if (cover.title) bits.push(cover.title.replace(/\n/g, ' '))
  if (cover.subtitle) bits.push(cover.subtitle)
  return bits.join('. ')
}

// Alt texts for the pictures in a collage, for screen readers. Empty ones are skipped.
export function altList(photos) {
  return arr(photos).map(p => (p && p.alt) || '').filter(Boolean)
}
