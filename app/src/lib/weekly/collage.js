// Collage layouts for covers and for the faded picture behind a page.
//
// A layout is DATA: a list of rectangles in percent of the page (x, y, width, height, each 0 to
// 100). To add a layout later, add one entry to LAYOUTS below. Nothing else changes: the app
// renderer and the website editor both read this table, and the editor's layout picker draws its
// thumbnails from it too.
//
// Slots:
//   x, y, w, h   the rectangle, in percent of the page
//   r            rotation in degrees (scatter layouts only)
//   frame        'polaroid' draws a cream frame around the photo
// Decor (optional, drawn under the photos):
//   { t: 'rect', x, y, w, h, c }     a plain rectangle
//   { t: 'holes', y, h, n, c }       a row of film holes across the page
//
// Tiling layouts (tiles: true) fill the whole page with no gaps and no overlaps. A test checks it.
// Any slot with no photo is drawn as a tint block in the issue colour, never as a broken image.

import { mixHex } from '../wrappedClean.js'
import { clampNum, isHex, isHttps, cap, arr, isObj } from './text.js'

const S = (x, y, w, h, extra) => ({ x, y, w, h, ...(extra || {}) })

export const LAYOUTS = [
  { id: 'hero', name: 'One big photo', count: 1, tiles: true, slots: [S(0, 0, 100, 100)] },
  { id: 'split-v', name: 'Two side by side', count: 2, tiles: true, slots: [S(0, 0, 50, 100), S(50, 0, 50, 100)] },
  { id: 'split-h', name: 'Two stacked', count: 2, tiles: true, slots: [S(0, 0, 100, 50), S(0, 50, 100, 50)] },
  { id: 'hero-left-2', name: 'Big left, two right', count: 3, tiles: true, slots: [S(0, 0, 62, 100), S(62, 0, 38, 50), S(62, 50, 38, 50)] },
  { id: 'hero-top-2', name: 'Big top, two below', count: 3, tiles: true, slots: [S(0, 0, 100, 60), S(0, 60, 50, 40), S(50, 60, 50, 40)] },
  { id: 'grid-4', name: 'Four in a grid', count: 4, tiles: true, slots: [S(0, 0, 50, 50), S(50, 0, 50, 50), S(0, 50, 50, 50), S(50, 50, 50, 50)] },
  { id: 'hero-strip-4', name: 'Big top, three along the bottom', count: 4, tiles: true, slots: [S(0, 0, 100, 68), S(0, 68, 34, 32), S(34, 68, 33, 32), S(67, 68, 33, 32)] },
  { id: 'portrait-4', name: 'Four tall photos', count: 4, tiles: true, slots: [S(0, 0, 25, 100), S(25, 0, 25, 100), S(50, 0, 25, 100), S(75, 0, 25, 100)] },
  {
    id: 'mosaic-5', name: 'Mosaic of five', count: 5, tiles: true,
    slots: [S(0, 0, 30, 64), S(30, 0, 70, 34), S(30, 34, 40, 30), S(70, 34, 30, 30), S(0, 64, 100, 36)],
  },
  {
    id: 'mosaic-6', name: 'Mosaic of six, like the reference', count: 6, tiles: true,
    slots: [S(0, 0, 26, 66), S(26, 0, 52, 33), S(78, 0, 22, 66), S(26, 33, 52, 33), S(0, 66, 78, 34), S(78, 66, 22, 34)],
  },
  { id: 'grid-6', name: 'Six in a grid', count: 6, tiles: true, slots: [S(0, 0, 33.4, 50), S(33.4, 0, 33.3, 50), S(66.7, 0, 33.3, 50), S(0, 50, 33.4, 50), S(33.4, 50, 33.3, 50), S(66.7, 50, 33.3, 50)] },
  {
    id: 'mosaic-7', name: 'Mosaic of seven', count: 7, tiles: true,
    slots: [S(0, 0, 26, 66), S(26, 0, 52, 33), S(78, 0, 22, 66), S(26, 33, 52, 33), S(0, 66, 50, 34), S(50, 66, 28, 34), S(78, 66, 22, 34)],
  },
  {
    id: 'mosaic-8', name: 'Mosaic of eight, the reference', count: 8, tiles: true,
    slots: [S(0, 0, 26, 66), S(26, 0, 52, 33), S(78, 0, 22, 25), S(26, 33, 52, 33), S(78, 25, 22, 41), S(0, 66, 50, 34), S(50, 66, 28, 34), S(78, 66, 22, 34)],
  },
  {
    id: 'film-strip', name: 'Film strip', count: 5, tiles: false,
    decor: [
      { t: 'rect', x: 0, y: 24, w: 100, h: 52, c: '#0A0A0A' },
      { t: 'holes', y: 25.2, h: 2.2, n: 14, c: '#3A3A3A' },
      { t: 'holes', y: 72.6, h: 2.2, n: 14, c: '#3A3A3A' },
    ],
    slots: [S(1.5, 29, 18.4, 42), S(21.1, 29, 18.4, 42), S(40.8, 29, 18.4, 42), S(60.5, 29, 18.4, 42), S(80.1, 29, 18.4, 42)],
  },
  {
    id: 'polaroid-3', name: 'Three polaroids', count: 3, tiles: false,
    slots: [S(6, 7, 48, 33, { r: -6, frame: 'polaroid' }), S(46, 22, 48, 33, { r: 5, frame: 'polaroid' }), S(20, 56, 52, 36, { r: -3, frame: 'polaroid' })],
  },
  {
    id: 'polaroid-4', name: 'Four polaroids', count: 4, tiles: false,
    slots: [S(4, 5, 44, 30, { r: -7, frame: 'polaroid' }), S(52, 9, 44, 30, { r: 6, frame: 'polaroid' }), S(6, 58, 44, 30, { r: 5, frame: 'polaroid' }), S(50, 62, 44, 30, { r: -5, frame: 'polaroid' })],
  },
  {
    id: 'polaroid-5', name: 'Five polaroids', count: 5, tiles: false,
    slots: [S(3, 4, 42, 28, { r: -6, frame: 'polaroid' }), S(55, 6, 42, 28, { r: 6, frame: 'polaroid' }), S(28, 35, 44, 30, { r: -2, frame: 'polaroid' }), S(3, 68, 42, 28, { r: 5, frame: 'polaroid' }), S(55, 68, 42, 28, { r: -5, frame: 'polaroid' })],
  },
]

export const DEFAULT_LAYOUT = 'mosaic-6'
export const MAX_PHOTOS = 8

export function layoutById(id) {
  return LAYOUTS.find(l => l.id === id) || null
}

export function validLayoutId(id, fallback = DEFAULT_LAYOUT) {
  return layoutById(id) ? id : fallback
}

// The layouts that suit this many photos: the exact match first, then the nearest counts.
export function layoutsFor(n) {
  const count = Math.max(1, Math.floor(Number(n) || 1))
  return [...LAYOUTS].sort((a, b) => Math.abs(a.count - count) - Math.abs(b.count - count) || a.count - b.count)
}

export function bestLayoutFor(n) {
  const count = Math.max(0, Math.floor(Number(n) || 0))
  if (count === 0) return DEFAULT_LAYOUT
  const exact = LAYOUTS.filter(l => l.count === count && l.tiles)
  if (exact.length) return exact[exact.length > 1 ? Math.min(1, exact.length - 1) : 0].id
  return layoutsFor(count).find(l => l.tiles).id
}

// ── Photos ──────────────────────────────────────────────────────────────────

// A focus point: where in the photo the crop should centre, in percent. 50, 50 is the middle.
export function cleanFocus(f) {
  const o = isObj(f) ? f : {}
  return { x: Math.round(clampNum(o.x, 0, 100, 50)), y: Math.round(clampNum(o.y, 0, 100, 50)) }
}

// One photo in a collage. Only https pictures count. Anything else is an empty slot.
export function cleanPhoto(p) {
  if (!isObj(p) || !isHttps(p.url)) return null
  return {
    url: p.url.trim(),
    alt: cap(p.alt, 160),
    credit: cap(p.credit, 120),
    focus: cleanFocus(p.focus),
  }
}

// Keeps empty places in the list (null) so photo 3 stays in slot 3 when photo 2 is blank.
export function cleanPhotoList(list, max = MAX_PHOTOS) {
  return arr(list).slice(0, max).map(cleanPhoto)
}

// CSS object-position (and the expo-image contentPosition) from a focus point.
export function focusPosition(focus) {
  const f = cleanFocus(focus)
  return { x: `${f.x}%`, y: `${f.y}%` }
}

// ── Slots ───────────────────────────────────────────────────────────────────

// Fill in order: photo 1 in slot 1 and so on. Photos past the last slot are ignored. A slot with no
// photo gets tint: true, so the page draws a colour block there.
export function resolveSlots(layoutId, photos) {
  const layout = layoutById(layoutId) || layoutById(DEFAULT_LAYOUT)
  const list = arr(photos)
  return layout.slots.map((slot, i) => {
    const photo = cleanPhoto(list[i])
    return { ...slot, index: i, photo, tint: !photo }
  })
}

export function filledCount(layoutId, photos) {
  return resolveSlots(layoutId, photos).filter(s => s.photo).length
}

export function emptySlotCount(layoutId, photos) {
  return resolveSlots(layoutId, photos).filter(s => s.tint).length
}

// The colour of an empty slot: the issue colour, a little lighter or darker each time so a
// page of empty slots still reads as a collage.
const TINT_STEPS = [-0.18, 0.06, -0.32, 0.18, -0.08, 0.28, -0.24, 0.1]
export function slotTint(accent, index) {
  const base = isHex(accent) ? accent : '#1E3A5F'
  return mixHex(base, TINT_STEPS[((index % TINT_STEPS.length) + TINT_STEPS.length) % TINT_STEPS.length])
}

// Do the tiles of a tiling layout cover the page exactly once? Used by the tests, and by anyone
// adding a layout who wants a quick check. Works on a 100 by 100 grid.
export function coverageProblems(layout) {
  const l = typeof layout === 'string' ? layoutById(layout) : layout
  if (!l) return ['unknown layout']
  const grid = Array.from({ length: 100 }, () => new Array(100).fill(0))
  l.slots.forEach(s => {
    for (let y = Math.round(s.y); y < Math.round(s.y + s.h); y += 1) {
      for (let x = Math.round(s.x); x < Math.round(s.x + s.w); x += 1) {
        if (y >= 0 && y < 100 && x >= 0 && x < 100) grid[y][x] += 1
      }
    }
  })
  let gaps = 0
  let overlaps = 0
  grid.forEach(row => row.forEach(v => { if (v === 0) gaps += 1; else if (v > 1) overlaps += 1 }))
  const out = []
  if (gaps) out.push(`${gaps} cells not covered`)
  if (overlaps) out.push(`${overlaps} cells covered twice`)
  return out
}

// ── Overlay ─────────────────────────────────────────────────────────────────

const NAVY_INK = '#0B1A33'

function hexRgb(hex) {
  const n = parseInt(hex.slice(1), 16)
  return [(n >> 16) & 255, (n >> 8) & 255, n & 255]
}

// The darkening layer over a collage. strength 0 to 100; tint 'navy' or 'issue'.
// Returns { color: 'rgba(...)', alpha }.
export function overlayStyle(tint, strength, accent) {
  const base = tint === 'issue' && isHex(accent) ? mixHex(accent, -0.62) : NAVY_INK
  const [r, g, b] = hexRgb(base)
  const alpha = Math.round((clampNum(strength, 0, 100, 60) / 100) * 0.92 * 100) / 100
  return { color: `rgba(${r},${g},${b},${alpha})`, alpha, base }
}
