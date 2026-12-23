// The issue layout: the ordered list of pages for an issue, saved in weekly_issue_content under the
// page_key `layout`. When an issue has a layout, it decides the page order. Without one, the app
// builds the classic page list exactly as before (see weeklyData.js buildPages).
//
// A layout looks like this (everything but pages is optional):
//   {
//     "version": 1,
//     "accent": "#1E3A5F",              the issue colour, used for tints and some pages
//     "series": "S01 / E01",
//     "sections": [ { "key", "title", "accent" } ],      only for Wrapped style pages
//     "pages": [
//       { "id": "p1", "kind": "cover", ... },
//       { "id": "p2", "kind": "standard", "key": "contents" },
//       { "id": "p3", "kind": "blocks", "blocks": [ ... ] },
//       { "id": "p4", "kind": "story", "section": "sport", "heading": "...", "body": "..." }
//     ]
//   }
//
// Page kinds: cover, blocks, standard, and every Wrapped kind (story, stat, quote and so on, see
// wrappedClean.js). Any other kind is dropped here, so an older or newer page can never crash the
// reader. Pure JavaScript, used by the app and the website editor.

import { DEFAULT_ACCENTS, WRAPPED_KINDS, cleanPage } from '../wrappedClean.js'
import { arr, cap, cleanId, isHex, isObj, oneOf, wordCount } from './text.js'
import { cleanBackdrop, cleanCover } from './cover.js'
import { cleanBlocks, PAGE_LAYOUTS, PAGE_TONES, blockWordCount } from './blocks.js'
import { STANDARD_KEYS, standardAvailable, standardInfo } from './standard.js'

export const LAYOUT_VERSION = 1
export const MAX_PAGES = 200
export const MAX_SECTIONS = 40
export const DEFAULT_ACCENT = '#1E3A5F'

export const NEW_KINDS = ['cover', 'blocks', 'standard']
export const PAGE_KINDS = [...NEW_KINDS, ...WRAPPED_KINDS]

function cleanToc(v) {
  if (v === false) return false
  const t = cap(v, 40)
  return t || undefined
}

function cleanBlocksPage(raw, opts = {}) {
  return {
    tone: oneOf(raw.tone, PAGE_TONES, 'paper'),
    layout: oneOf(raw.layout, PAGE_LAYOUTS, 'stack'),
    title: cap(raw.title, 80),
    backdrop: cleanBackdrop(raw.backdrop),
    blocks: cleanBlocks(raw.blocks, { keepEmpty: !!opts.keepEmpty }),
  }
}

// Clean one page entry. Returns null for a page that cannot be drawn. With keepEmpty (the editor)
// pages that are still being filled in are kept.
export function cleanLayoutPage(raw, index, opts = {}) {
  if (!isObj(raw)) return null
  const kind = typeof raw.kind === 'string' ? raw.kind.trim().toLowerCase() : ''
  if (!PAGE_KINDS.includes(kind)) return null
  const base = { id: cleanId(raw.id) || `p${index + 1}`, toc: cleanToc(raw.toc) }
  if (kind === 'standard') {
    if (!STANDARD_KEYS.includes(raw.key)) return null
    return { ...base, kind, key: raw.key }
  }
  if (kind === 'cover') return { ...base, kind, cover: cleanCover(raw) }
  if (kind === 'blocks') {
    const p = cleanBlocksPage(raw, opts)
    if (!opts.keepEmpty && p.blocks.length === 0) return null
    return { ...base, kind, ...p }
  }
  // A Wrapped kind: cleaned by the same code the Wrapped pages use.
  const w = cleanPage(raw)
  if (!w) return opts.keepEmpty ? { ...base, kind: 'wrapped', wkind: kind, w: null } : null
  return { ...base, kind: 'wrapped', wkind: kind, w }
}

// Clean a whole layout. Returns null when there is nothing usable, so the classic page list is used.
export function normaliseLayout(raw, opts = {}) {
  try { return normaliseLayoutUnsafe(raw, opts) } catch { return null }
}

function normaliseLayoutUnsafe(raw, opts) {
  if (!isObj(raw)) return null
  const pages = []
  const ids = new Set()
  arr(raw.pages).slice(0, MAX_PAGES).forEach((p, i) => {
    let page = null
    try { page = cleanLayoutPage(p, i, opts) } catch { page = null }
    if (!page) return
    let id = page.id
    while (ids.has(id)) id = `${id}x`
    ids.add(id)
    pages.push({ ...page, id })
  })
  if (pages.length === 0 && !opts.keepEmpty) return null

  const declared = arr(raw.sections).map(s => (isObj(s) && typeof s.key === 'string' && s.key.trim()) ? ({
    key: cap(s.key, 40), title: cap(s.title, 40) || cap(s.key, 40), accent: isHex(s.accent) ? s.accent : null,
  }) : null).filter(Boolean).slice(0, MAX_SECTIONS)
  const seen = []
  pages.forEach(p => { if (p.kind === 'wrapped' && p.w && p.w.section && !seen.includes(p.w.section)) seen.push(p.w.section) })
  const sections = seen.map((key, i) => {
    const d = declared.find(s => s.key === key)
    return {
      key,
      title: d ? d.title : key.charAt(0).toUpperCase() + key.slice(1).replace(/[-_]+/g, ' '),
      accent: (d && d.accent) || DEFAULT_ACCENTS[i % DEFAULT_ACCENTS.length],
    }
  })

  const accent = isHex(raw.accent) ? raw.accent : DEFAULT_ACCENT
  return {
    version: LAYOUT_VERSION,
    accent,
    series: cap(raw.series, 24),
    sections,
    pages,
  }
}

// ── From layout to the pages the reader swipes through ──────────────────────

// Returns the list of page objects the magazine screen draws, in order. Each has a `type`:
//   a standard key ('deals-1'), 'cover-v2', 'blocks', 'wrapped', 'contents'.
// Standard pages with nothing to show are left out, and the two Foundation pages are left out
// while Foundation is closed. The contents page lists every page that has a contents label.
export function buildLayoutPages(layout, { content, foundationOpen = true } = {}) {
  if (!layout) return []
  const out = []
  const entries = []
  const sectionSeen = new Set()
  // Sections of a laid out issue: a page with a contents label (that is not the cover) opens a new one.
  const secTotal = layout.pages.filter(p => (p.kind === 'blocks' || p.kind === 'standard') && p.toc).length
  let secNo = 0
  let secTitle = ''
  const secFor = p => {
    if ((p.kind === 'blocks' || p.kind === 'standard') && p.toc) { secNo += 1; secTitle = p.toc; return { no: secNo, title: secTitle, total: secTotal, first: true } }
    return secNo ? { no: secNo, title: secTitle, total: secTotal, first: false } : null
  }
  layout.pages.forEach(p => {
    const at = out.length
    const sec = secFor(p)
    if (p.kind === 'standard') {
      if (!standardAvailable(p.key, content, foundationOpen)) return
      if (p.key === 'contents') { out.push({ type: 'contents', id: p.id, entries }); return }
      out.push({ type: p.key, id: p.id, sec })
      const info = standardInfo(p.key)
      const label = p.toc === false ? '' : (p.toc || (info && info.toc) || '')
      if (label) entries.push({ label, page: at })
      return
    }
    if (p.kind === 'cover') { out.push({ type: 'cover-v2', id: p.id, cover: p.cover }); if (p.toc) entries.push({ label: p.toc, page: at }); return }
    if (p.kind === 'blocks') { out.push({ type: 'blocks', id: p.id, page: p, sec }); if (p.toc) entries.push({ label: p.toc, page: at }); return }
    if (p.kind === 'wrapped' && p.w) {
      const section = layout.sections.find(s => s.key === p.w.section) || null
      out.push({ type: 'wrapped', id: p.id, w: p.w, n: at, section })
      if (p.toc) entries.push({ label: p.toc, page: at })
      else if (p.toc !== false && section && !sectionSeen.has(section.key)) {
        sectionSeen.add(section.key)
        entries.push({ label: section.title, page: at, accent: section.accent })
      }
    }
  })
  return out
}

// ── Reading time ────────────────────────────────────────────────────────────

const WORDS_PER_MINUTE = 200
const STANDARD_SECONDS = 25
const PICTURE_SECONDS = 6

function wrappedWords(w) {
  if (!w) return 0
  let n = 0
  ;['kicker', 'heading', 'body', 'statLabel'].forEach(k => { n += wordCount(w[k]) })
  arr(w.bullets).forEach(b => { n += wordCount(b) })
  arr(w.items).forEach(it => {
    if (typeof it === 'string') n += wordCount(it)
    else if (isObj(it)) ['title', 'blurb', 'text', 'heading', 'body', 'line', 'question', 'note'].forEach(k => { n += wordCount(it[k]) })
  })
  arr(w.categories).forEach(c => { n += wordCount(c.title); arr(c.nominees).forEach(nm => { n += wordCount(nm.name) + wordCount(nm.why) }) })
  return n
}

// Whole minutes, at least one. Counts words on the pages, a little time per standard page and per picture.
export function estimateReadingMinutes(layout) {
  if (!layout) return 0
  let seconds = 0
  layout.pages.forEach(p => {
    if (p.kind === 'standard') { if (p.key !== 'contents' && p.key !== 'closing') seconds += STANDARD_SECONDS; return }
    if (p.kind === 'cover') { seconds += 5; return }
    if (p.kind === 'blocks') {
      let words = 0
      p.blocks.forEach(b => {
        words += blockWordCount(b)
        if (b.type === 'photo') seconds += PICTURE_SECONDS
        if (b.type === 'gallery' || b.type === 'photoStrip' || b.type === 'photoPair') seconds += PICTURE_SECONDS * Math.max(1, arr(b.photos).length)
      })
      seconds += (words / WORDS_PER_MINUTE) * 60
      return
    }
    if (p.kind === 'wrapped') seconds += (wrappedWords(p.w) / WORDS_PER_MINUTE) * 60 + 4
  })
  return Math.max(1, Math.round(seconds / 60))
}

// Every picture in the layout with where it is used, for credits and checks.
export function collectPictures(layout) {
  const out = []
  if (!layout) return out
  layout.pages.forEach((p, i) => {
    const add = (photo, where) => { if (photo && photo.url) out.push({ page: i, pageId: p.id, where, photo }) }
    if (p.kind === 'cover') p.cover.photos.forEach((ph, j) => add(ph, `Cover photo ${j + 1}`))
    if (p.kind === 'blocks') {
      if (p.backdrop) p.backdrop.photos.forEach((ph, j) => add(ph, `Backdrop photo ${j + 1}`))
      p.blocks.forEach((b, j) => {
        if (b.photo) add(b.photo, `Block ${j + 1} photo`)
        arr(b.photos).forEach((ph, k) => add(ph, `Block ${j + 1} photo ${k + 1}`))
      })
    }
  })
  return out
}

// The first cover photo, for the archive card and the Ad Board hero.
export function coverThumb(layout) {
  if (!layout) return ''
  const cover = layout.pages.find(p => p.kind === 'cover')
  const photo = cover && cover.cover.photos.find(Boolean)
  return photo ? photo.url : ''
}
