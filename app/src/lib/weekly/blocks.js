// Blocks: the reusable pieces a `blocks` page is made of. Every future page idea is a new
// arrangement of these blocks, never new app code.
//
// BLOCK_SPECS is the single description of every block: its fields, limits and a sample. It drives
//   * the cleaner below (cleanBlock), which gives every block a safe shape,
//   * the website editor, which builds its forms from the same fields,
//   * the writer guide in docs/release/weekly-issue-1/page-kinds.md.
// To add a block type: add a spec here, draw it in components/weeklyBlueprint/blocks/, done.
//
// Field kinds: text (one line), body (paragraphs), url (https only), image (https only), select,
// bool, number, datetime, route (an app screen name), slug, strings (list of lines),
// items (list of small records, see `sub`), photo (one picture), photos (several).
// Anything outside a limit is cut or replaced by the default. Nothing here ever throws.

import {
  arr, bool, cap, capBody, cleanId, cleanRouteName, clampNum, isHttps, isObj, oneOf, wordCount,
} from './text.js'
import { cleanPhoto, cleanPhotoList } from './collage.js'

export const MAX_BLOCKS = 40

const f = (key, kind, label, extra) => ({ key, kind, label, ...(extra || {}) })

export const BLOCK_GROUPS = [
  { key: 'text', label: 'Text' },
  { key: 'pictures', label: 'Pictures' },
  { key: 'numbers', label: 'Numbers and lists' },
  { key: 'actions', label: 'Offers and buttons' },
  { key: 'extras', label: 'Extras' },
]

export const BLOCK_SPECS = {
  headline: {
    label: 'Headline', group: 'text',
    fields: [
      f('text', 'text', 'Headline', { max: 120, req: true }),
      f('size', 'select', 'Size', { options: ['l', 'm', 's'], labels: ['Large', 'Medium', 'Small'], def: 'l' }),
      f('align', 'select', 'Align', { options: ['left', 'centre'], labels: ['Left', 'Centre'], def: 'left' }),
    ],
    sample: { text: 'Your headline here', size: 'l' },
  },
  kicker: {
    label: 'Small label', group: 'text',
    fields: [
      f('text', 'text', 'Label', { max: 60, req: true, hint: 'A few words, shown small and spaced out.' }),
      f('align', 'select', 'Align', { options: ['left', 'centre'], labels: ['Left', 'Centre'], def: 'left' }),
    ],
    sample: { text: 'Your label here' },
  },
  subhead: {
    label: 'Subheading', group: 'text',
    fields: [f('text', 'text', 'Subheading', { max: 160, req: true })],
    sample: { text: 'Your subheading here' },
  },
  paragraph: {
    label: 'Paragraph', group: 'text',
    fields: [
      f('text', 'body', 'Text', { max: 1500, req: true, hint: 'Use **double stars** for bold and *single stars* for italic.' }),
      f('style', 'select', 'Style', { options: ['plain', 'serif', 'italic'], labels: ['Plain', 'Serif', 'Serif italic'], def: 'plain' }),
      f('align', 'select', 'Align', { options: ['left', 'centre'], labels: ['Left', 'Centre'], def: 'left' }),
    ],
    sample: { text: 'Write two or three short sentences here.' },
  },
  pullQuote: {
    label: 'Pull quote', group: 'text',
    fields: [f('text', 'body', 'Quote', { max: 220, req: true }), f('by', 'text', 'Who said it', { max: 80 })],
    sample: { text: 'Add the quote here.', by: 'Name' },
  },
  callout: {
    label: 'Callout', group: 'text',
    fields: [
      f('tone', 'select', 'Look', { options: ['info', 'tip', 'warn'], labels: ['Note', 'Tip', 'Heads up'], def: 'info' }),
      f('title', 'text', 'Title', { max: 60 }),
      f('text', 'body', 'Text', { max: 400, req: true }),
    ],
    sample: { tone: 'tip', title: 'Good to know', text: 'Write the note here.' },
  },
  byline: {
    label: 'Byline', group: 'text',
    fields: [f('name', 'text', 'Name', { max: 80, req: true }), f('role', 'text', 'Role', { max: 80 }), f('date', 'text', 'Date', { max: 40 })],
    sample: { name: 'Name', role: 'Role' },
  },
  photo: {
    label: 'Photo', group: 'pictures',
    fields: [
      f('photo', 'photo', 'Photo', { req: true }),
      f('caption', 'text', 'Caption', { max: 160 }),
      f('ratio', 'select', 'Shape', { options: ['16:9', '4:3', '3:2', '1:1', '3:4'], labels: ['Wide 16:9', 'Wide 4:3', 'Wide 3:2', 'Square', 'Tall 3:4'], def: '4:3' }),
      f('bleed', 'bool', 'Edge to edge', { def: false }),
    ],
    sample: { ratio: '4:3' },
  },
  photoPair: {
    label: 'Two photos', group: 'pictures',
    fields: [f('photos', 'photos', 'Photos', { max: 2, req: true }), f('caption', 'text', 'Caption', { max: 160 })],
    sample: {},
  },
  photoStrip: {
    label: 'Photo strip', group: 'pictures',
    fields: [f('photos', 'photos', 'Photos', { max: 6, req: true }), f('caption', 'text', 'Caption', { max: 160 })],
    sample: {},
  },
  gallery: {
    label: 'Gallery (swipe)', group: 'pictures',
    fields: [f('photos', 'photos', 'Photos', { max: 12, req: true }), f('caption', 'text', 'Caption', { max: 160 })],
    sample: {},
  },
  bigStat: {
    label: 'Big number', group: 'numbers',
    fields: [f('value', 'text', 'Number', { max: 14, req: true }), f('label', 'text', 'What it is', { max: 100 })],
    sample: { value: '000', label: 'Say what the number is' },
  },
  statRow: {
    label: 'Number row', group: 'numbers',
    fields: [f('stats', 'items', 'Numbers', {
      max: 4, req: true, sub: [f('value', 'text', 'Number', { max: 14, req: true }), f('label', 'text', 'What it is', { max: 60 })],
    })],
    sample: { stats: [{ value: '00', label: 'First' }, { value: '00', label: 'Second' }] },
  },
  checklist: {
    label: 'Checklist', group: 'numbers',
    fields: [f('title', 'text', 'Title', { max: 80 }), f('items', 'strings', 'Items', { max: 12, len: 140, req: true, hint: 'One per line.' })],
    sample: { title: 'Your checklist here', items: ['First thing', 'Second thing'] },
  },
  steps: {
    label: 'Numbered steps', group: 'numbers',
    fields: [f('title', 'text', 'Title', { max: 80 }), f('items', 'items', 'Steps', {
      max: 10, req: true, sub: [f('title', 'text', 'Step', { max: 90, req: true }), f('text', 'body', 'Detail', { max: 240 })],
    })],
    sample: { title: 'How it works', items: [{ title: 'First step', text: '' }, { title: 'Second step', text: '' }] },
  },
  timeline: {
    label: 'Timeline', group: 'numbers',
    fields: [f('title', 'text', 'Title', { max: 80 }), f('items', 'items', 'Entries', {
      max: 10, req: true, sub: [f('date', 'text', 'When', { max: 24, req: true }), f('text', 'text', 'What happened', { max: 110, req: true })],
    })],
    sample: { items: [{ date: 'Monday', text: 'Add the first entry' }] },
  },
  eventList: {
    label: 'Event list', group: 'numbers',
    fields: [f('title', 'text', 'Title', { max: 80 }), f('items', 'items', 'Events', {
      max: 10, req: true, sub: [f('date', 'text', 'Date', { max: 30 }), f('place', 'text', 'Place', { max: 60 }), f('title', 'text', 'Event', { max: 100, req: true })],
    })],
    sample: { items: [{ date: 'Date', place: 'Place', title: 'Your event here' }] },
  },
  offerCard: {
    label: 'Offer card', group: 'actions',
    fields: [
      f('partner', 'text', 'Partner', { max: 60, req: true }),
      f('deal', 'text', 'The offer', { max: 120, req: true }),
      f('note', 'text', 'Small print', { max: 200 }),
      f('code', 'text', 'Code', { max: 30 }),
      f('buttonLabel', 'text', 'Button label', { max: 30, def: 'See the offer' }),
      f('route', 'route', 'Opens a screen in the app', { hint: 'A screen name such as Lifestyle. Only used if the screen exists.' }),
      f('url', 'url', 'Or opens a web address', { hint: 'Starts with https://' }),
    ],
    sample: { partner: 'Partner name', deal: 'Your offer here', buttonLabel: 'See the offer' },
  },
  sponsor: {
    label: 'Partner slot', group: 'actions',
    fields: [
      f('label', 'select', 'Label shown to readers', { options: ['Partner', 'From UBP'], labels: ['Partner', 'From UBP'], def: 'Partner', hint: 'Always shown, so readers can tell it from editorial.' }),
      f('name', 'text', 'Name', { max: 60, req: true }),
      f('text', 'body', 'Text', { max: 240 }),
      f('image', 'image', 'Logo or picture (optional)'),
      f('buttonLabel', 'text', 'Button label', { max: 30 }),
      f('route', 'route', 'Opens a screen in the app'),
      f('url', 'url', 'Or opens a web address'),
    ],
    sample: { label: 'Partner', name: 'Partner name', text: 'Say what they offer here.' },
  },
  coachCard: {
    label: 'Coach card', group: 'actions',
    fields: [f('slug', 'slug', 'Coach slug', { req: true, hint: 'The coach slug from the Coaches list, for example milan-piroska.' }), f('note', 'text', 'Extra line', { max: 200 })],
    sample: { slug: '' },
  },
  partnerCard: {
    label: 'Partner card', group: 'actions',
    fields: [f('slug', 'slug', 'Partner id', { req: true, hint: 'The partner id from the Partners list, for example mpfitness.' }), f('note', 'text', 'Extra line', { max: 200 })],
    sample: { slug: '' },
  },
  button: {
    label: 'Button', group: 'actions',
    fields: [
      f('label', 'text', 'Button label', { max: 40, req: true }),
      f('route', 'route', 'Opens a screen in the app', { hint: 'A screen name such as Marketplace. Only used if the screen exists.' }),
      f('url', 'url', 'Or opens a web address', { hint: 'Starts with https://' }),
    ],
    sample: { label: 'Your button here' },
  },
  linkRow: {
    label: 'Link row', group: 'actions',
    fields: [f('items', 'items', 'Links', {
      max: 6, req: true, sub: [f('label', 'text', 'Label', { max: 40, req: true }), f('route', 'route', 'App screen'), f('url', 'url', 'Web address')],
    })],
    sample: { items: [{ label: 'Your link here', route: '', url: '' }] },
  },
  countdown: {
    label: 'Countdown', group: 'extras',
    fields: [
      f('to', 'datetime', 'Counts down to', { req: true }),
      f('label', 'text', 'Label', { max: 80 }),
      f('doneText', 'text', 'When it is over', { max: 80 }),
    ],
    sample: { label: 'Your countdown here', doneText: 'It has started' },
  },
  poll: {
    label: 'Poll', group: 'extras',
    fields: [
      f('question', 'text', 'Question', { max: 140, req: true }),
      f('options', 'strings', 'Answers', { max: 5, len: 60, min: 2, req: true, hint: 'Two to five answers, one per line.' }),
    ],
    sample: { question: 'Your question here', options: ['Answer one', 'Answer two'] },
  },
  divider: {
    label: 'Divider', group: 'extras',
    fields: [f('style', 'select', 'Look', { options: ['line', 'dots'], labels: ['Line', 'Dots'], def: 'line' })],
    sample: {}, noEmptyCheck: true,
  },
  spacer: {
    label: 'Space', group: 'extras',
    fields: [f('size', 'select', 'Size', { options: ['s', 'm', 'l'], labels: ['Small', 'Medium', 'Large'], def: 'm' })],
    sample: {}, noEmptyCheck: true,
  },
  fromUbp: {
    label: 'From UBP tag', group: 'extras',
    fields: [f('label', 'select', 'Label', { options: ['From UBP', 'Posted by UBP'], labels: ['From UBP', 'Posted by UBP'], def: 'From UBP' })],
    sample: {}, noEmptyCheck: true,
  },
  share: {
    label: 'Share button', group: 'extras',
    fields: [f('label', 'text', 'Button label', { max: 30, def: 'Share this page' })],
    sample: {}, noEmptyCheck: true,
  },
}

export const BLOCK_TYPES = Object.keys(BLOCK_SPECS)

// ── Cleaning ────────────────────────────────────────────────────────────────

function cleanDate(v) {
  if (typeof v !== 'string' || !v.trim()) return ''
  const t = Date.parse(v)
  return Number.isNaN(t) ? '' : new Date(t).toISOString()
}

function cleanField(spec, raw) {
  switch (spec.kind) {
    case 'text': return cap(raw, spec.max || 200) || (spec.def || '')
    case 'body': return capBody(raw, spec.max || 1000)
    case 'url': return isHttps(raw) ? raw.trim() : ''
    case 'image': return isHttps(raw) ? raw.trim() : ''
    case 'select': return oneOf(raw, spec.options, spec.def !== undefined ? spec.def : spec.options[0])
    case 'bool': return bool(raw, spec.def === true)
    case 'number': return clampNum(raw, spec.min ?? 0, spec.max ?? 1000, spec.def ?? 0)
    case 'datetime': return cleanDate(raw)
    case 'route': return cleanRouteName(raw) || ''
    case 'slug': return typeof raw === 'string' && /^[a-z0-9][a-z0-9-]{0,59}$/.test(raw.trim().toLowerCase()) ? raw.trim().toLowerCase() : ''
    case 'strings': {
      const list = typeof raw === 'string' ? raw.split('\n') : arr(raw)
      return list.map(x => cap(x, spec.len || 160)).filter(Boolean).slice(0, spec.max || 10)
    }
    case 'items': {
      const subs = spec.sub || []
      return arr(raw).slice(0, spec.max || 10).map(item => {
        const o = isObj(item) ? item : {}
        const out = {}
        subs.forEach(s => { out[s.key] = cleanField(s, o[s.key]) })
        return out
      }).filter(item => subs.every(s => !s.req || hasValue(item[s.key])))
    }
    case 'photo': return cleanPhoto(raw)
    case 'photos': return cleanPhotoList(raw, spec.max || 12).filter(Boolean)
    default: return ''
  }
}

function hasValue(v) {
  if (v === null || v === undefined) return false
  if (typeof v === 'string') return v.trim().length > 0
  if (Array.isArray(v)) return v.length > 0
  if (typeof v === 'boolean') return true
  return true
}

// Does the block have what it needs to be drawn?
export function isBlockEmpty(block) {
  const spec = block && BLOCK_SPECS[block.type]
  if (!spec) return true
  if (spec.noEmptyCheck) return false
  if (block.type === 'button') return !block.label || !(block.route || block.url)
  if (block.type === 'poll') return !block.question || arr(block.options).length < 2
  return spec.fields.some(fl => fl.req && !hasValue(block[fl.key]))
}

// Clean one block. Unknown types give null. With keepEmpty the editor keeps a block that is still
// being filled in, with everything it needs missing; the app drops those.
export function cleanBlock(raw, opts = {}) {
  if (!isObj(raw) || typeof raw.type !== 'string' || !BLOCK_SPECS[raw.type]) return null
  const spec = BLOCK_SPECS[raw.type]
  const out = { type: raw.type, id: cleanId(raw.id) }
  spec.fields.forEach(fl => { out[fl.key] = cleanField(fl, raw[fl.key]) })
  if (!opts.keepEmpty && isBlockEmpty(out)) return null
  return out
}

// Clean a list of blocks. Ids are made unique so every block has a stable key.
export function cleanBlocks(list, opts = {}) {
  const seen = new Set()
  const out = []
  arr(list).slice(0, MAX_BLOCKS).forEach((raw, i) => {
    let b = null
    try { b = cleanBlock(raw, opts) } catch { b = null }
    if (!b) return
    let id = b.id || `b${i + 1}`
    while (seen.has(id)) id = `${id}x`
    seen.add(id)
    out.push({ ...b, id })
  })
  return out
}

// A block ready to add in the editor: every field at its default, plus the sample text.
export function blockDefaults(type) {
  const spec = BLOCK_SPECS[type]
  if (!spec) return null
  const out = { type }
  spec.fields.forEach(fl => {
    if (fl.kind === 'strings' || fl.kind === 'items' || fl.kind === 'photos') out[fl.key] = []
    else if (fl.kind === 'photo') out[fl.key] = null
    else if (fl.kind === 'bool') out[fl.key] = fl.def === true
    else if (fl.kind === 'select') out[fl.key] = fl.def !== undefined ? fl.def : fl.options[0]
    else out[fl.key] = fl.def !== undefined ? fl.def : ''
  })
  return { ...out, ...(spec.sample || {}) }
}

// All the words a block shows, for reading time and for the checks.
export function blockTexts(block) {
  const spec = block && BLOCK_SPECS[block.type]
  if (!spec) return []
  const out = []
  const walk = (fields, obj) => {
    fields.forEach(fl => {
      const v = obj ? obj[fl.key] : null
      if (fl.kind === 'text' || fl.kind === 'body') { if (typeof v === 'string' && v) out.push({ key: fl.key, text: v }) }
      else if (fl.kind === 'strings') arr(v).forEach(s => out.push({ key: fl.key, text: s }))
      else if (fl.kind === 'items') arr(v).forEach(item => walk(fl.sub || [], item))
      else if (fl.kind === 'photo') { if (v && v.alt) out.push({ key: 'alt', text: v.alt }); if (v && v.credit) out.push({ key: 'credit', text: v.credit }) }
      else if (fl.kind === 'photos') arr(v).forEach(p => { if (p && p.alt) out.push({ key: 'alt', text: p.alt }) })
    })
  }
  walk(spec.fields, block)
  return out
}

export function blockWordCount(block) {
  return blockTexts(block).filter(t => t.key !== 'alt' && t.key !== 'credit').reduce((n, t) => n + wordCount(t.text), 0)
}

// ── The blocks page ─────────────────────────────────────────────────────────

export const PAGE_TONES = ['paper', 'navy', 'issue']
export const PAGE_LAYOUTS = ['stack', 'centred', 'bleed']

export const PAGE_LAYOUT_LABELS = {
  stack: 'Stack from the top',
  centred: 'Centre it on the page',
  bleed: 'First photo goes edge to edge',
}
