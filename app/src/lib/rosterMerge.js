// Pure merge logic for the partner and coach roster. No React, no React Native,
// no network, so it runs under the root vitest config too.
//
// The apps ship with hard coded lists (PARTNERS in data/lifestylePartners.js,
// COACHES in screens/ElevationScreen.jsx). The team adds, changes and hides
// entries from the portal (tables roster_partners and roster_coaches). This file
// turns those database rows into the same object shape the screens already read,
// and merges them into the hard coded base:
//
//   same id as a base entry   -> the row OVERRIDES the fields it sets (null means
//                                "not set", an empty string means "empty")
//   id not in the base        -> a new entry, with safe defaults for every field a
//                                card reads, so a sparse entry never crashes
//   status hidden             -> the entry is dropped from the list
//   status draft              -> ignored (the member app never receives drafts,
//                                but a team login would, so they are skipped here)
//
// Pictures come as https links and become { uri } objects, which is what
// source={...} wants, so a link works wherever a bundled require() asset did.

const HTTP = /^https?:\/\//i
const BLOCKED_KEYS = new Set(['__proto__', 'constructor', 'prototype', 'id', 'status'])

export const PARTNER_FILTER_KEYS = ['fitness', 'beauty', 'fashion', 'food', 'services']
export const DEFAULT_INIT_BG = '#1E3A5F'

// ── Small helpers ───────────────────────────────────────────────────────────
const isSet = v => v !== null && v !== undefined

// One https link -> { uri }, or null when it is not a usable link.
export function toSource(url) {
  if (typeof url !== 'string') return null
  const t = url.trim()
  return HTTP.test(t) ? { uri: t } : null
}

// A list of links -> a list of { uri }. Anything unusable is dropped.
export function toSources(list) {
  return Array.isArray(list) ? list.map(toSource).filter(Boolean) : []
}

// Price list rows from the database -> [{ label, price }]. Bad rows are dropped.
export function cleanPricelist(list) {
  if (!Array.isArray(list)) return []
  return list
    .map(r => (r && typeof r === 'object' ? { label: String(r.label ?? '').trim(), price: String(r.price ?? '').trim() } : null))
    .filter(r => r && r.label)
}

function cleanStringList(list) {
  return Array.isArray(list) ? list.map(s => String(s ?? '').trim()).filter(Boolean) : []
}

// Extra json: copy plain keys only. id and status always come from the columns.
function extraOf(row) {
  const out = {}
  const extra = row && row.extra
  if (!extra || typeof extra !== 'object' || Array.isArray(extra)) return out
  for (const key of Object.keys(extra)) {
    if (BLOCKED_KEYS.has(key)) continue
    out[key] = extra[key]
  }
  return out
}

// "Tuam Fitness" -> "TF", "Orbits" -> "OR", "x" -> "X".
export function makeInitials(brand) {
  const words = String(brand || '').trim().split(/\s+/).filter(Boolean)
  if (words.length === 0) return '?'
  if (words.length === 1) return words[0].slice(0, 2).toUpperCase()
  return (words[0][0] + words[1][0]).toUpperCase()
}

// ── Partners ────────────────────────────────────────────────────────────────
// A database row -> only the fields the row sets, in the app's field names.
export function partnerRowToPatch(row) {
  const patch = extraOf(row)
  patch.id = String(row.id)
  if (isSet(row.brand)) patch.brand = String(row.brand)
  if (isSet(row.initials)) patch.initials = String(row.initials)
  if (isSet(row.init_bg)) patch.initBg = String(row.init_bg)
  if (isSet(row.filter_key)) patch.filterKey = String(row.filter_key)
  if (isSet(row.county)) patch.county = String(row.county)
  if (isSet(row.category)) patch.category = String(row.category)
  if (isSet(row.tagline)) patch.tagline = String(row.tagline)
  if (isSet(row.deal)) patch.deal = String(row.deal)
  if (isSet(row.status)) patch.status = row.status === 'shell' ? 'shell' : 'live'
  if (isSet(row.verified)) patch.verified = row.verified === true
  if (isSet(row.credentials)) patch.credentials = String(row.credentials)
  if (isSet(row.description)) patch.description = String(row.description)
  if (isSet(row.pricelist)) patch.pricelist = cleanPricelist(row.pricelist)
  if (isSet(row.how_to_start)) patch.howToStart = String(row.how_to_start)
  if (isSet(row.has_contact)) patch.hasContact = row.has_contact === true
  const logo = toSource(row.logo_url)
  if (logo) patch.logo = logo
  const hero = toSource(row.hero_url)
  if (hero) patch.hero = hero
  if (Array.isArray(row.gallery_urls)) {
    const gallery = toSources(row.gallery_urls)
    if (gallery.length) patch.gallery = gallery
  }
  return patch
}

// Fills every field a card reads, so an entry with only a name still renders.
// Optional blocks (deal, pricelist, services, hero, gallery, description) stay
// absent when empty, because the screens skip them when they are missing.
export function withPartnerDefaults(entry) {
  const brand = String(entry.brand || '').trim() || 'Partner'
  const out = {
    ...entry,
    brand,
    initials: entry.initials ? String(entry.initials) : makeInitials(brand),
    initBg: entry.initBg || DEFAULT_INIT_BG,
    filterKey: PARTNER_FILTER_KEYS.includes(entry.filterKey) ? entry.filterKey : 'services',
    category: entry.category ? String(entry.category) : '',
    tagline: entry.tagline ? String(entry.tagline) : '',
    status: entry.status === 'shell' ? 'shell' : 'live',
    verified: entry.verified === true,
    hasContact: entry.hasContact === true,
    fromRoster: true,
  }
  if (!out.deal) delete out.deal
  if (!out.description) delete out.description
  if (!out.howToStart) delete out.howToStart
  if (!out.credentials) delete out.credentials
  if (!out.county) delete out.county
  if (!Array.isArray(out.pricelist) || out.pricelist.length === 0) delete out.pricelist
  if (!Array.isArray(out.services) || out.services.length === 0) delete out.services
  else out.services = cleanStringList(out.services)
  if (!out.hero) delete out.hero
  if (!out.logo) delete out.logo
  if (!Array.isArray(out.gallery) || out.gallery.length === 0) delete out.gallery
  return out
}

// base: the hard coded array. rows: rows read from roster_partners.
// hiddenIds: ids from roster_hidden_ids(). Returns a NEW array. The base objects
// are never changed.
export function mergePartners(base, rows, hiddenIds = []) {
  const hidden = new Set((hiddenIds || []).map(String))
  const usable = []
  for (const row of rows || []) {
    if (!row || typeof row.id !== 'string' || !row.id) continue
    if (row.status === 'hidden') { hidden.add(row.id); continue }
    if (row.status === 'live' || row.status === 'shell') usable.push(row)
  }
  const byId = new Map(usable.map(r => [r.id, r]))
  const baseIds = new Set()
  const out = []
  for (const p of base) {
    baseIds.add(p.id)
    if (hidden.has(String(p.id))) continue
    const row = byId.get(p.id)
    out.push(row ? { ...p, ...partnerRowToPatch(row), fromRoster: true } : p)
  }
  const added = usable
    .filter(r => !baseIds.has(r.id) && !hidden.has(r.id))
    .sort((a, b) => (a.sort_order || 0) - (b.sort_order || 0) || String(a.brand).localeCompare(String(b.brand)))
  for (const row of added) out.push(withPartnerDefaults(partnerRowToPatch(row)))
  return out
}

// ── Coaches ─────────────────────────────────────────────────────────────────
// A database row -> only the fields the row sets, in the app's field names.
export function coachRowToPatch(row) {
  const patch = extraOf(row)
  patch.id = Number(row.id)
  if (isSet(row.slug)) patch.slug = String(row.slug)
  if (isSet(row.name)) patch.name = String(row.name)
  if (isSet(row.category)) patch.category = String(row.category)
  if (isSet(row.filter)) patch.filter = String(row.filter)
  if (isSet(row.availability)) patch.availability = row.availability === 'none' ? null : String(row.availability)
  if (Array.isArray(row.chips)) patch.chips = cleanStringList(row.chips)
  const hero = toSource(row.hero_url)
  if (hero) patch.heroImage = hero
  const avatar = toSource(row.avatar_url)
  if (avatar) patch.avatar = avatar
  if (Array.isArray(row.gallery_urls)) {
    const gallery = toSources(row.gallery_urls)
    if (gallery.length) patch.gallery = gallery
  }
  if (isSet(row.tagline)) patch.tagline = String(row.tagline)
  if (isSet(row.location)) patch.location = String(row.location)
  if (isSet(row.from_price)) patch.from = String(row.from_price)
  if (Array.isArray(row.services)) patch.services = cleanStringList(row.services)
  if (isSet(row.bio)) patch.bio = String(row.bio)
  if (isSet(row.pricelist)) patch.pricelist = cleanPricelist(row.pricelist)
  if (isSet(row.verified)) patch.verified = row.verified === true
  // Prices set from the portal are shown, but the server only charges the prices
  // it holds itself. This flag makes the booking screen use the enquiry flow.
  if (isSet(row.pricelist) || isSet(row.from_price)) patch.rosterPrices = true
  return patch
}

export function withCoachDefaults(entry) {
  const name = String(entry.name || '').trim() || 'Coach'
  return {
    ...entry,
    name,
    slug: entry.slug || `coach-${entry.id}`,
    category: entry.category ? String(entry.category) : '',
    tagline: entry.tagline ? String(entry.tagline) : '',
    bio: entry.bio ? String(entry.bio) : '',
    location: entry.location ? String(entry.location) : '',
    from: entry.from ? String(entry.from) : '',
    services: Array.isArray(entry.services) ? entry.services : [],
    gallery: Array.isArray(entry.gallery) ? entry.gallery : [],
    pricelist: Array.isArray(entry.pricelist) ? entry.pricelist : [],
    heroImage: entry.heroImage || entry.avatar || (Array.isArray(entry.gallery) && entry.gallery[0]) || null,
    verified: entry.verified === true,
    availability: entry.availability === 'taking' || entry.availability === 'nearly_full' ? entry.availability : null,
    rosterPrices: true,
    fromRoster: true,
  }
}

export function mergeCoaches(base, rows, hiddenIds = []) {
  const hidden = new Set((hiddenIds || []).map(String))
  const usable = []
  for (const row of rows || []) {
    if (!row || !Number.isFinite(Number(row.id))) continue
    if (row.status === 'hidden') { hidden.add(String(row.id)); continue }
    if (row.status === 'live') usable.push(row)
  }
  const byId = new Map(usable.map(r => [Number(r.id), r]))
  const baseIds = new Set()
  const out = []
  for (const c of base) {
    baseIds.add(Number(c.id))
    if (hidden.has(String(c.id))) continue
    const row = byId.get(Number(c.id))
    out.push(row ? { ...c, ...coachRowToPatch(row), fromRoster: true } : c)
  }
  const added = usable
    .filter(r => !baseIds.has(Number(r.id)) && !hidden.has(String(r.id)))
    .sort((a, b) => (a.sort_order || 0) - (b.sort_order || 0) || Number(a.id) - Number(b.id))
  for (const row of added) out.push(withCoachDefaults(coachRowToPatch(row)))
  return out
}

// Replace the contents of an array without changing which array it is, so every
// file that imported it sees the new list.
export function replaceInPlace(target, next) {
  target.length = 0
  for (const item of next) target.push(item)
  return target
}
