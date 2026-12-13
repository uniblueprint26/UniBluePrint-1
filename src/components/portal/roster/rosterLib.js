// Pure helpers for the portal's Partners, Coaches and Logins tools. No React and no network,
// so the rules (what an override row holds, how ids and emails are made) are unit tested.
//
// How the lists work (see docs/release/roster-and-logins.md):
//   base  = the partners and coaches hard coded in the apps (src/data/rosterBase.json)
//   rows  = roster_partners and roster_coaches from the database
//   A row with the id of a base entry changes only the fields it sets. A row with a new id is a
//   new entry. A null column in a row means "keep what the app has".

export const PARTNER_STATUS = {
  live: 'Live',
  shell: 'Coming soon',
  hidden: 'Hidden',
  draft: 'Draft',
}

export const COACH_STATUS = {
  live: 'Live',
  hidden: 'Hidden',
  draft: 'Draft',
}

export const FILTER_KEYS = [
  { value: 'fitness', label: 'Health and fitness' },
  { value: 'beauty', label: 'Beauty and grooming' },
  { value: 'fashion', label: 'Fashion' },
  { value: 'food', label: 'Food and drink' },
  { value: 'services', label: 'Creative and services' },
]

export const COACH_FILTERS = ['Fitness', 'Academic Grinds', 'Finance', 'Marketing']

export const AVAILABILITY = [
  { value: 'taking', label: 'Taking clients' },
  { value: 'nearly_full', label: 'Nearly full' },
  { value: 'none', label: 'Show nothing' },
]

export const LOGIN_DOMAIN = 'uniblueprint.ie'

// ── Ids and emails ──────────────────────────────────────────────────────────
// "Tuam Fitness" -> "tuam-fitness". Matches the database check ^[a-z0-9][a-z0-9-]{0,39}$.
export function slugify(text, max = 40) {
  const s = String(text || '')
    .normalize('NFKD')
    .replace(/[̀-ͯ]/g, '')
    .toLowerCase()
    .replace(/&/g, ' and ')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, max)
    .replace(/-+$/g, '')
  return s
}

// A free id for a new entry: the name as a slug, with -2, -3 ... if it is taken.
export function uniqueSlug(name, taken, max = 40) {
  const root = slugify(name, max - 3) || 'new'
  const used = new Set([...taken].map(String))
  if (!used.has(root)) return root
  for (let i = 2; i < 100; i += 1) {
    const next = `${root}-${i}`
    if (!used.has(next)) return next
  }
  return `${root}-${Date.now().toString(36)}`.slice(0, max)
}

export function loginEmailFor(slug) {
  return `${String(slug || '').trim().toLowerCase()}@${LOGIN_DOMAIN}`
}

export function looksLikeEmail(v) {
  return /^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(String(v || '').trim())
}

// ── Small value helpers ────────────────────────────────────────────────────
const text = (v) => (typeof v === 'string' ? v : v == null ? '' : String(v))
const trimmed = (v) => text(v).trim()
const same = (a, b) => JSON.stringify(a) === JSON.stringify(b)

export function cleanPriceRows(rows) {
  return (Array.isArray(rows) ? rows : [])
    .map((r) => ({ label: trimmed(r?.label), price: trimmed(r?.price) }))
    .filter((r) => r.label)
}

export function cleanLines(value) {
  const list = Array.isArray(value) ? value : text(value).split(/\r?\n|,/)
  return list.map((s) => trimmed(s)).filter(Boolean)
}

// The text a field starts with: the row value when the row sets it, else the app's.
const pick = (rowVal, baseVal) => (rowVal === null || rowVal === undefined ? baseVal : rowVal)

// "Tuam Fitness" -> "TF", "Orbits" -> "OR". Same rule as the app.
export function makeInitialsFor(brand) {
  const words = String(brand || '').trim().split(/\s+/).filter(Boolean)
  if (words.length === 0) return '?'
  if (words.length === 1) return words[0].slice(0, 2).toUpperCase()
  return (words[0][0] + words[1][0]).toUpperCase()
}

// ── Partners ─────────────────────────────────────────────────────────────────
// Effective status, so the list can say what members see.
export function effectivePartnerStatus(base, row) {
  if (row && (row.status === 'hidden')) return 'hidden'
  if (row && (row.status === 'live' || row.status === 'shell')) return row.status
  if (row && row.status === 'draft' && !base) return 'draft'
  return base ? base.status : 'draft'
}

// One list row per partner: every hard coded one, then every portal-added one.
export function partnerEntries(baseList, rows, logins = []) {
  const byRow = new Map((rows || []).map((r) => [r.id, r]))
  const byLogin = new Map((logins || []).filter((l) => l.kind === 'partner').map((l) => [l.slug, l]))
  const baseIds = new Set()
  const out = []
  for (const b of baseList || []) {
    baseIds.add(b.id)
    const row = byRow.get(b.id) || null
    out.push(makePartnerEntry(b, row, byLogin.get(b.id)))
  }
  const added = (rows || []).filter((r) => !baseIds.has(r.id))
  added.sort((a, b) => text(a.brand).localeCompare(text(b.brand)))
  for (const row of added) out.push(makePartnerEntry(null, row, byLogin.get(row.id)))
  return out
}

function makePartnerEntry(base, row, login) {
  const view = partnerView(base, row)
  return {
    kind: 'partner',
    id: base ? base.id : row.id,
    name: view.brand,
    base,
    row,
    source: base ? 'app' : 'portal',
    status: effectivePartnerStatus(base, row),
    view,
    login: loginState(login),
  }
}

export function loginState(l) {
  return { has: !!(l && l.has_login), email: (l && l.login_email) || '', known: !!l }
}

// Every field the form shows, with the row laid over the app's value.
export function partnerView(base, row) {
  const b = base || {}
  const r = row || {}
  return {
    brand: text(pick(r.brand, b.brand)),
    initials: text(pick(r.initials, b.initials)),
    initBg: text(pick(r.init_bg, b.initBg)) || '#1E3A5F',
    filterKey: text(pick(r.filter_key, b.filterKey)) || 'services',
    county: text(pick(r.county, b.county)),
    category: text(pick(r.category, b.category)),
    tagline: text(pick(r.tagline, b.tagline)),
    deal: text(pick(r.deal, b.deal)),
    credentials: text(pick(r.credentials, b.credentials)),
    description: text(pick(r.description, b.description)),
    howToStart: text(pick(r.how_to_start, b.howToStart)),
    pricelist: cleanPriceRows(pick(r.pricelist, b.pricelist)),
    verified: pick(r.verified, b.verified) === true,
    logoUrl: text(r.logo_url),
    heroUrl: text(r.hero_url),
    galleryUrls: Array.isArray(r.gallery_urls) ? r.gallery_urls.filter(Boolean) : [],
    hasAppPictures: base ? base.pictures : { logo: false, hero: false, gallery: 0 },
  }
}

export function emptyPartnerForm() {
  return {
    brand: '', initials: '', initBg: '#1E3A5F', filterKey: 'services', county: '', category: '',
    tagline: '', deal: '', credentials: '', description: '', howToStart: '', pricelist: [],
    verified: false, logoUrl: '', heroUrl: '', galleryUrls: [], status: 'draft',
    contact: { email: '', phone: '', instagram: '', tiktok: '', website: '' },
  }
}

export function partnerFormFrom(entry) {
  return {
    ...entry.view,
    status: entry.status,
    contact: { email: '', phone: '', instagram: '', tiktok: '', website: '' },
  }
}

export function validatePartnerForm(form, { isNew }) {
  const errors = []
  if (!trimmed(form.brand)) errors.push('Add the partner name.')
  if (trimmed(form.brand).length > 80) errors.push('The name is too long. Keep it under 80 characters.')
  if (trimmed(form.tagline).length > 200) errors.push('The tagline is too long. Keep it under 200 characters.')
  if (trimmed(form.deal).length > 160) errors.push('The offer line is too long. Keep it under 160 characters.')
  if (trimmed(form.description).length > 2000) errors.push('The description is too long. Keep it under 2000 characters.')
  if (trimmed(form.howToStart).length > 500) errors.push('How to start is too long. Keep it under 500 characters.')
  if (trimmed(form.credentials).length > 300) errors.push('Credentials are too long. Keep them under 300 characters.')
  if (form.initials && trimmed(form.initials).length > 4) errors.push('Initials can be up to 4 letters.')
  if (!/^#[0-9A-Fa-f]{6}$/.test(form.initBg || '#1E3A5F')) errors.push('Pick the initials colour again.')
  const c = form.contact || {}
  if (trimmed(c.email) && !looksLikeEmail(c.email)) errors.push('The contact email does not look right.')
  if (trimmed(c.website) && !/^https?:\/\//i.test(trimmed(c.website))) errors.push('The website must start with https://')
  if (isNew && !trimmed(form.brand)) errors.push('A new partner needs a name.')
  return errors
}

// The database row to write. For a new partner every field is sent. For a hard coded partner
// only the fields that differ from the app are sent, the rest stay null so the app keeps its own.
export function partnerRowFromForm(form, entry) {
  const base = entry ? entry.base : null
  const existing = entry ? entry.row : null
  const b = base ? partnerView(base, null) : null
  const out = { status: form.status }
  const field = (col, value, baseValue, { keepEmpty = false } = {}) => {
    const v = trimmed(value)
    if (!b) { out[col] = v === '' && !keepEmpty ? null : v; return }
    out[col] = v === trimmed(baseValue) ? null : v
  }
  out.brand = trimmed(form.brand)
  field('initials', form.initials, b && b.initials)
  const bg = text(form.initBg)
  out.init_bg = !b ? (bg || null) : (bg.toLowerCase() === text(b.initBg).toLowerCase() ? null : bg)
  out.filter_key = !b ? form.filterKey : (form.filterKey === b.filterKey ? null : form.filterKey)
  field('county', form.county, b && b.county)
  field('category', form.category, b && b.category)
  field('tagline', form.tagline, b && b.tagline)
  field('deal', form.deal, b && b.deal)
  field('credentials', form.credentials, b && b.credentials)
  field('description', form.description, b && b.description)
  field('how_to_start', form.howToStart, b && b.howToStart)
  const price = cleanPriceRows(form.pricelist)
  out.pricelist = !b ? (price.length ? price : null) : (same(price, b.pricelist) ? null : price)
  out.verified = !b ? form.verified === true : (form.verified === (b.verified === true) ? null : form.verified === true)
  out.logo_url = trimmed(form.logoUrl) || null
  out.hero_url = trimmed(form.heroUrl) || null
  const gallery = (form.galleryUrls || []).map(trimmed).filter(Boolean)
  out.gallery_urls = gallery.length ? gallery : null
  const c = form.contact || {}
  const anyContact = Object.values(c).some((v) => trimmed(v))
  out.has_contact = existing && existing.has_contact === true ? true : (anyContact && !(base && base.hasContact) ? true : null)
  return out
}

// A hard coded partner with nothing changed needs no row at all.
export function partnerNeedsRow(row, entry) {
  if (entry && entry.row) return true
  if (!entry || !entry.base) return true
  if (row.status !== entry.base.status) return true
  return Object.keys(row).some((k) => !['status', 'brand'].includes(k) && row[k] !== null && row[k] !== undefined)
}

// ── Coaches ──────────────────────────────────────────────────────────────────
export function effectiveCoachStatus(base, row) {
  if (row && row.status === 'hidden') return 'hidden'
  if (row && row.status === 'live') return 'live'
  if (row && row.status === 'draft' && !base) return 'draft'
  return base ? 'live' : 'draft'
}

export function coachEntries(baseList, rows, logins = []) {
  const byRow = new Map((rows || []).map((r) => [Number(r.id), r]))
  const byLogin = new Map((logins || []).filter((l) => l.kind === 'coach').map((l) => [l.slug, l]))
  const baseIds = new Set()
  const out = []
  for (const b of baseList || []) {
    baseIds.add(Number(b.id))
    out.push(makeCoachEntry(b, byRow.get(Number(b.id)) || null, byLogin.get(`coach-${b.id}`)))
  }
  const added = (rows || []).filter((r) => !baseIds.has(Number(r.id))).sort((a, b) => Number(a.id) - Number(b.id))
  for (const row of added) out.push(makeCoachEntry(null, row, byLogin.get(`coach-${row.id}`)))
  return out
}

function makeCoachEntry(base, row, login) {
  const view = coachView(base, row)
  const id = base ? Number(base.id) : Number(row.id)
  return {
    kind: 'coach',
    id,
    key: `coach-${id}`,
    slug: text(row && row.slug) || (base && base.slug) || `coach-${id}`,
    name: view.name,
    base,
    row,
    source: base ? 'app' : 'portal',
    status: effectiveCoachStatus(base, row),
    view,
    login: loginState(login),
  }
}

export function coachView(base, row) {
  const b = base || {}
  const r = row || {}
  const availability = pick(r.availability, b.availability || 'none')
  return {
    name: text(pick(r.name, b.name)),
    category: text(pick(r.category, b.category)),
    filter: text(pick(r.filter, b.filter)),
    availability: availability || 'none',
    chips: cleanLines(pick(r.chips, b.chips)),
    tagline: text(pick(r.tagline, b.tagline)),
    location: text(pick(r.location, b.location)),
    fromPrice: text(pick(r.from_price, b.from)),
    services: cleanLines(pick(r.services, b.services)),
    bio: text(pick(r.bio, b.bio)),
    pricelist: cleanPriceRows(pick(r.pricelist, b.pricelist)),
    verified: pick(r.verified, b.verified) === true,
    heroUrl: text(r.hero_url),
    avatarUrl: text(r.avatar_url),
    galleryUrls: Array.isArray(r.gallery_urls) ? r.gallery_urls.filter(Boolean) : [],
    hasAppPictures: base ? base.pictures : { hero: false, avatar: false, gallery: 0 },
  }
}

export function emptyCoachForm() {
  return {
    name: '', category: '', filter: 'Fitness', availability: 'taking', chips: [], tagline: '',
    location: '', fromPrice: '', services: [], bio: '', pricelist: [], verified: false,
    heroUrl: '', avatarUrl: '', galleryUrls: [], status: 'draft',
  }
}

export function coachFormFrom(entry) {
  return { ...entry.view, status: entry.status }
}

export function validateCoachForm(form) {
  const errors = []
  if (!trimmed(form.name)) errors.push('Add the coach name.')
  if (trimmed(form.name).length > 80) errors.push('The name is too long. Keep it under 80 characters.')
  if (trimmed(form.tagline).length > 200) errors.push('The tagline is too long. Keep it under 200 characters.')
  if (trimmed(form.bio).length > 3000) errors.push('The bio is too long. Keep it under 3000 characters.')
  if (trimmed(form.fromPrice).length > 60) errors.push('The from price is too long. Keep it under 60 characters.')
  if (trimmed(form.location).length > 80) errors.push('The location is too long. Keep it under 80 characters.')
  if (cleanLines(form.chips).length > 3) errors.push('Use up to 3 short words for the chips.')
  return errors
}

export function coachRowFromForm(form, entry, slug) {
  const base = entry ? entry.base : null
  const b = base ? coachView(base, null) : null
  const out = { status: form.status }
  const field = (col, value, baseValue) => {
    const v = trimmed(value)
    if (!b) { out[col] = v === '' ? null : v; return }
    out[col] = v === trimmed(baseValue) ? null : v
  }
  const list = (col, value, baseValue) => {
    const v = cleanLines(value)
    if (!b) { out[col] = v.length ? v : null; return }
    out[col] = same(v, cleanLines(baseValue)) ? null : v
  }
  out.name = trimmed(form.name)
  if (slug) out.slug = slug
  field('category', form.category, b && b.category)
  field('filter', form.filter, b && b.filter)
  out.availability = !b ? form.availability : (form.availability === b.availability ? null : form.availability)
  list('chips', form.chips, b && b.chips)
  field('tagline', form.tagline, b && b.tagline)
  field('location', form.location, b && b.location)
  field('from_price', form.fromPrice, b && b.fromPrice)
  list('services', form.services, b && b.services)
  field('bio', form.bio, b && b.bio)
  const price = cleanPriceRows(form.pricelist)
  out.pricelist = !b ? (price.length ? price : null) : (same(price, b.pricelist) ? null : price)
  out.verified = !b ? form.verified === true : (form.verified === (b.verified === true) ? null : form.verified === true)
  out.hero_url = trimmed(form.heroUrl) || null
  out.avatar_url = trimmed(form.avatarUrl) || null
  const gallery = (form.galleryUrls || []).map(trimmed).filter(Boolean)
  out.gallery_urls = gallery.length ? gallery : null
  return out
}

export function coachNeedsRow(row, entry) {
  if (entry && entry.row) return true
  if (!entry || !entry.base) return true
  if (row.status !== 'live') return true
  return Object.keys(row).some((k) => !['status', 'name', 'slug'].includes(k) && row[k] !== null && row[k] !== undefined)
}

// ── Lists: search and filter ──────────────────────────────────────────────────
export function matchesQuery(entry, q) {
  const s = trimmed(q).toLowerCase()
  if (!s) return true
  const hay = [entry.name, entry.id, entry.view && entry.view.category, entry.view && entry.view.county, entry.view && entry.view.location]
    .map((x) => text(x).toLowerCase()).join(' ')
  return hay.includes(s)
}

// ── Logins ────────────────────────────────────────────────────────────────────
// The slug the edge function wants, and the email it should use.
export function loginTarget(entry) {
  if (entry.kind === 'partner') return { kind: 'partner', slug: entry.id, email: loginEmailFor(entry.id) }
  return { kind: 'coach', slug: `coach-${entry.id}`, email: loginEmailFor(entry.slug) }
}

// Entries still without a login, ready for the bulk call. Coming soon and hidden entries are
// skipped on purpose: they are not onboarded yet. They can still be given a login one by one.
export function missingLoginTargets(entries, skip = ['shell', 'hidden']) {
  return entries
    .filter((e) => !e.login.has && !skip.includes(e.status))
    .map((e) => ({ ...loginTarget(e), display_name: e.name }))
}

export function chunk(list, size) {
  const out = []
  for (let i = 0; i < list.length; i += size) out.push(list.slice(i, i + size))
  return out
}

// A password for the copy button, nothing else. Never stored.
export function describeLoginResult(result) {
  if (!result) return ''
  if (result.error) return result.error
  if (result.exists) return 'This one already has a login.'
  return result.created ? 'Login created.' : 'Password reset.'
}
