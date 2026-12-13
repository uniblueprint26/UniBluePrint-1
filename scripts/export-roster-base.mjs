// Writes src/data/rosterBase.json: a plain snapshot of the partners and coaches that are
// hard coded in the apps (PARTNERS in app/src/data/lifestylePartners.js, COACHES in
// app/src/screens/ElevationScreen.jsx). The portal reads it so the team sees every
// partner and coach in one list, not only the ones added from the portal.
//
// Pictures are not copied. Each entry only says whether it has a logo, a hero and how many
// gallery pictures, so the portal can show "Has pictures in the app".
//
// Run:    node scripts/export-roster-base.mjs
// Check:  node scripts/export-roster-base.mjs --check   (exits 1 when the file is out of date)
// A vitest runs the same check, so a hard coded list that changes without this file being
// refreshed fails the tests.
import { readFileSync, writeFileSync } from 'node:fs'
import { dirname, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'
import vm from 'node:vm'
import { transformSync } from 'esbuild'

const root = resolve(dirname(fileURLToPath(import.meta.url)), '..')
const OUT = resolve(root, 'src/data/rosterBase.json')

function loadModule(rel) {
  const src = readFileSync(resolve(root, rel), 'utf8')
  const { code } = transformSync(src, { loader: 'jsx', format: 'cjs', jsx: 'transform', target: 'es2020' })
  // Anything that is not a picture is replaced by a function that does nothing.
  const quiet = () => new Proxy(function () {}, {
    get: (_t, k) => (k === '__esModule' ? false : k === 'default' ? quiet() : quiet()),
    apply: () => quiet(),
    construct: () => quiet(),
  })
  const req = (p) => (/\/assets\//.test(p) ? { __asset: p } : quiet())
  const mod = { exports: {} }
  vm.runInNewContext(code, { module: mod, exports: mod.exports, require: req, console, Math, Date, JSON }, { timeout: 5000 })
  return mod.exports
}

const isAsset = (v) => v && typeof v === 'object' && '__asset' in v
const str = (v) => (typeof v === 'string' ? v : '')
const list = (v) => (Array.isArray(v) ? v : [])
const pricelist = (v) => list(v).map((r) => ({ label: str(r?.label), price: str(r?.price) })).filter((r) => r.label)

function partner(p) {
  return {
    id: String(p.id),
    brand: str(p.brand),
    initials: str(p.initials),
    initBg: str(p.initBg),
    filterKey: str(p.filterKey),
    county: str(p.county),
    category: str(p.category),
    tagline: str(p.tagline),
    deal: str(p.deal),
    status: p.status === 'shell' ? 'shell' : 'live',
    verified: p.verified === true,
    credentials: str(p.credentials),
    description: str(p.description),
    pricelist: pricelist(p.pricelist),
    howToStart: str(p.howToStart),
    hasContact: p.hasContact === true,
    pictures: { logo: isAsset(p.logo), hero: isAsset(p.hero), gallery: list(p.gallery).filter(isAsset).length },
  }
}

function coach(c) {
  return {
    id: Number(c.id),
    slug: str(c.slug) || `coach-${c.id}`,
    name: str(c.name),
    category: str(c.category),
    filter: str(c.filter),
    availability: str(c.availability),
    chips: list(c.chips).map(str).filter(Boolean),
    tagline: str(c.tagline),
    location: str(c.location),
    from: str(c.from),
    services: list(c.services).map(str).filter(Boolean),
    bio: str(c.bio),
    pricelist: pricelist(c.pricelist),
    verified: c.verified === true,
    pictures: { hero: isAsset(c.heroImage), avatar: isAsset(c.avatar), gallery: list(c.gallery).filter(isAsset).length },
  }
}

export function buildBase() {
  const partners = loadModule('app/src/data/lifestylePartners.js').PARTNERS
  const coaches = loadModule('app/src/screens/ElevationScreen.jsx').COACHES
  if (!Array.isArray(partners) || !partners.length) throw new Error('PARTNERS not found')
  if (!Array.isArray(coaches) || !coaches.length) throw new Error('COACHES not found')
  return { partners: partners.map(partner), coaches: coaches.map(coach) }
}

export function render() {
  return `${JSON.stringify(buildBase(), null, 2)}\n`
}

if (process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  const next = render()
  if (process.argv.includes('--check')) {
    let cur = ''
    try { cur = readFileSync(OUT, 'utf8') } catch { /* missing */ }
    if (cur !== next) { console.error('src/data/rosterBase.json is out of date. Run: node scripts/export-roster-base.mjs'); process.exit(1) }
    console.log('rosterBase.json is up to date')
  } else {
    writeFileSync(OUT, next)
    console.log('Wrote src/data/rosterBase.json')
  }
}
