// Pure helpers the Weekly Blueprint editor uses to change an issue layout. Every function returns a
// new object and never changes its input, so React state and undo stay simple. No React, no network.
//
// The layout the editor holds is the raw saved JSON ({ version, accent, series, sections, pages }),
// not the cleaned copy, so nothing the editor does not know about is lost on save. The cleaned copy
// (app/src/lib/weekly/layout.js) is made on the fly for the preview and the checks.

import { newId, isObj, arr } from '../../../../app/src/lib/weekly/text.js'
import { blockDefaults, MAX_BLOCKS, BLOCK_SPECS } from '../../../../app/src/lib/weekly/blocks.js'
import { MAX_PAGES, normaliseLayout, estimateReadingMinutes, coverThumb } from '../../../../app/src/lib/weekly/layout.js'
import { layoutById, MAX_PHOTOS, cleanFocus } from '../../../../app/src/lib/weekly/collage.js'
import { standardInfo } from '../../../../app/src/lib/weekly/standard.js'

export const DEFAULT_ACCENT = '#1E3A5F'

export function emptyLayout() {
  return { version: 1, accent: DEFAULT_ACCENT, series: '', sections: [], pages: [] }
}

// Accepts whatever came from the database. A layout row that is missing or broken gives an empty one.
export function layoutFrom(raw) {
  if (!isObj(raw) || !Array.isArray(raw.pages)) return emptyLayout()
  const pages = raw.pages.filter(isObj).map((p, i) => ({ ...p, id: typeof p.id === 'string' && p.id ? p.id : newId('p') + i }))
  return { ...emptyLayout(), ...raw, pages }
}

// Ids must be unique inside a layout. Pages and blocks get new ones when copied.
function freshIds(page) {
  const copy = JSON.parse(JSON.stringify(page))
  copy.id = newId('p')
  if (Array.isArray(copy.blocks)) copy.blocks = copy.blocks.map(b => ({ ...b, id: newId('b') }))
  return copy
}

const clampIndex = (i, len) => Math.max(0, Math.min(len, i))

export function addPage(layout, page, at) {
  if (layout.pages.length >= MAX_PAGES) return layout
  const pages = layout.pages.slice()
  const index = at === undefined ? pages.length : clampIndex(at, pages.length)
  pages.splice(index, 0, freshIds(page))
  return { ...layout, pages }
}

export function removePage(layout, index) {
  if (index < 0 || index >= layout.pages.length) return layout
  return { ...layout, pages: layout.pages.filter((_, i) => i !== index) }
}

export function movePage(layout, from, to) {
  const n = layout.pages.length
  if (from < 0 || from >= n || to < 0 || to >= n || from === to) return layout
  const pages = layout.pages.slice()
  const [p] = pages.splice(from, 1)
  pages.splice(to, 0, p)
  return { ...layout, pages }
}

export function duplicatePage(layout, index) {
  if (index < 0 || index >= layout.pages.length || layout.pages.length >= MAX_PAGES) return layout
  const pages = layout.pages.slice()
  pages.splice(index + 1, 0, freshIds(layout.pages[index]))
  return { ...layout, pages }
}

// patch is an object merged into the page, or a function (page) => page.
export function updatePage(layout, index, patch) {
  if (index < 0 || index >= layout.pages.length) return layout
  const pages = layout.pages.slice()
  const next = typeof patch === 'function' ? patch(pages[index]) : { ...pages[index], ...patch }
  pages[index] = { ...next, id: pages[index].id }
  return { ...layout, pages }
}

// ── Blocks ──────────────────────────────────────────────────────────────────

export function addBlock(page, type, at) {
  const blocks = arr(page.blocks)
  if (!BLOCK_SPECS[type] || blocks.length >= MAX_BLOCKS) return page
  const next = blocks.slice()
  const block = { ...blockDefaults(type), id: newId('b') }
  next.splice(at === undefined ? next.length : clampIndex(at, next.length), 0, block)
  return { ...page, blocks: next }
}

export function removeBlock(page, index) {
  return { ...page, blocks: arr(page.blocks).filter((_, i) => i !== index) }
}

export function moveBlock(page, from, to) {
  const blocks = arr(page.blocks).slice()
  if (from < 0 || from >= blocks.length || to < 0 || to >= blocks.length || from === to) return page
  const [b] = blocks.splice(from, 1)
  blocks.splice(to, 0, b)
  return { ...page, blocks }
}

export function duplicateBlock(page, index) {
  const blocks = arr(page.blocks).slice()
  if (index < 0 || index >= blocks.length || blocks.length >= MAX_BLOCKS) return page
  blocks.splice(index + 1, 0, { ...JSON.parse(JSON.stringify(blocks[index])), id: newId('b') })
  return { ...page, blocks }
}

export function updateBlock(page, index, patch) {
  const blocks = arr(page.blocks).slice()
  if (index < 0 || index >= blocks.length) return page
  blocks[index] = { ...blocks[index], ...patch, id: blocks[index].id }
  return { ...page, blocks }
}

// ── Photos ──────────────────────────────────────────────────────────────────

// The photo list for a collage always has as many places as the layout has slots, so photo 3 stays in
// place 3 when photo 2 is empty. Empty places are null.
export function photoPlaces(layoutId, photos) {
  const def = layoutById(layoutId)
  const n = Math.min(MAX_PHOTOS, def ? def.slots.length : MAX_PHOTOS)
  const out = []
  for (let i = 0; i < n; i += 1) out.push(isObj(arr(photos)[i]) ? photos[i] : null)
  return out
}

export function setPhotoAt(photos, index, photo) {
  const list = arr(photos).slice()
  while (list.length <= index) list.push(null)
  list[index] = photo
  // Trailing empty places are dropped, so the saved list is short.
  while (list.length && list[list.length - 1] === null) list.pop()
  return list
}

export function swapPhotos(photos, a, b) {
  const list = arr(photos).slice()
  const n = Math.max(a, b) + 1
  while (list.length < n) list.push(null)
  const t = list[a]; list[a] = list[b]; list[b] = t
  while (list.length && list[list.length - 1] === null) list.pop()
  return list
}

// A click at (x, y) within an image box (0..width, 0..height) becomes a focus point in percent.
export function focusFromClick(x, y, width, height) {
  if (!(width > 0) || !(height > 0)) return { x: 50, y: 50 }
  return cleanFocus({ x: Math.round((x / width) * 100), y: Math.round((y / height) * 100) })
}

// ── Names and numbers for the page list ─────────────────────────────────────

const KIND_LABELS = { cover: 'Cover', blocks: 'Blocks page' }

export function pageKindLabel(page) {
  if (!page) return ''
  if (page.kind === 'standard') {
    const info = standardInfo(page.key)
    return info ? info.label : 'Standard page'
  }
  return KIND_LABELS[page.kind] || `Wrapped ${page.kind}`
}

// A short line for the page list: the title or first words.
export function pageTitle(page) {
  if (!page) return ''
  if (page.kind === 'cover') return String(page.title || '').replace(/\s+/g, ' ').trim() || 'Cover'
  if (page.kind === 'blocks') {
    if (page.title) return String(page.title)
    const first = arr(page.blocks).find(b => b && (b.text || b.question || b.value || b.label || b.name))
    const t = first && (first.text || first.question || first.value || first.label || first.name)
    return t ? String(t).replace(/\s+/g, ' ').slice(0, 60) : 'Blocks page'
  }
  if (page.kind === 'standard') return pageKindLabel(page)
  return String(page.heading || page.kicker || page.kind || 'Page').slice(0, 60)
}

// What goes to the database on a save, worked out from the layout: the reading time and cover picture.
export function saveExtras(layout) {
  const clean = normaliseLayout(layout, { keepEmpty: false })
  if (!clean) return { readingMinutes: null, coverUrl: '' }
  return { readingMinutes: estimateReadingMinutes(clean) || null, coverUrl: coverThumb(clean) || '' }
}

// Next Monday from a date, as YYYY-MM-DD (the usual week_of for a new issue).
export function nextMonday(from = new Date()) {
  const d = new Date(Date.UTC(from.getUTCFullYear(), from.getUTCMonth(), from.getUTCDate()))
  const add = ((8 - d.getUTCDay()) % 7) || 7
  d.setUTCDate(d.getUTCDate() + add)
  return d.toISOString().slice(0, 10)
}

// A copy of an issue's layout for "Duplicate issue": new page and block ids, same content.
export function duplicateLayout(layout) {
  const l = layoutFrom(layout)
  return { ...l, pages: l.pages.map(freshIds) }
}
