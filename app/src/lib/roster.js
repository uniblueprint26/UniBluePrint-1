// Fetches the portal-managed partners and coaches, keeps the last good answer on
// the device, and hands it to the roster store (lib/rosterStore.js), which merges
// it into the hard coded PARTNERS and COACHES lists.
//
// Behaviour
//   - On start the cached answer (if any) is applied at once, so a cold start with
//     no network still shows the last roster. Then a fresh answer is fetched.
//   - Refreshes when the app comes back to the foreground, at most every 10 minutes.
//   - Never throws. If the tables are missing or the network is down, the hard
//     coded lists (plus the cache) stay as they are.
//   - Members only ever receive live and shell rows (row level security). The ids
//     of hidden entries come from roster_hidden_ids(), ids only.
//
// Old app builds do not have this file and keep their hard coded lists. That is
// expected.

import { AppState } from 'react-native'
import AsyncStorage from '@react-native-async-storage/async-storage'
import { supabase } from './supabase'
import { setRosterData } from './rosterStore'

const CACHE_KEY = 'ubp_roster_cache_v1'
const MIN_GAP_MS = 10 * 60 * 1000
const TIMEOUT_MS = 8000

const PARTNER_COLUMNS = 'id,brand,initials,init_bg,filter_key,county,category,tagline,deal,status,verified,credentials,description,pricelist,how_to_start,has_contact,logo_url,hero_url,gallery_urls,sort_order,extra'
const COACH_COLUMNS = 'id,slug,name,category,filter,availability,chips,hero_url,avatar_url,gallery_urls,tagline,location,from_price,services,bio,pricelist,verified,status,sort_order,extra'

let current = { partners: [], coaches: [], hidden: [] }
let lastFetchAt = 0
let inflight = null
let started = false
let gotFresh = false

function withTimeout(promise) {
  return Promise.race([
    promise,
    new Promise((_, reject) => setTimeout(() => reject(new Error('timeout')), TIMEOUT_MS)),
  ])
}

async function readCache() {
  try {
    const raw = await AsyncStorage.getItem(CACHE_KEY)
    if (!raw) return null
    const parsed = JSON.parse(raw)
    if (!parsed || typeof parsed !== 'object') return null
    return {
      partners: Array.isArray(parsed.partners) ? parsed.partners : [],
      coaches: Array.isArray(parsed.coaches) ? parsed.coaches : [],
      hidden: Array.isArray(parsed.hidden) ? parsed.hidden : [],
    }
  } catch {
    return null
  }
}

async function writeCache(value) {
  try {
    await AsyncStorage.setItem(CACHE_KEY, JSON.stringify(value))
  } catch { /* the cache is a nicety */ }
}

async function fetchPartners() {
  const { data, error } = await withTimeout(
    supabase.from('roster_partners').select(PARTNER_COLUMNS).in('status', ['live', 'shell'])
  )
  if (error || !Array.isArray(data)) throw error || new Error('no data')
  return data
}

async function fetchCoaches() {
  const { data, error } = await withTimeout(
    supabase.from('roster_coaches').select(COACH_COLUMNS).eq('status', 'live')
  )
  if (error || !Array.isArray(data)) throw error || new Error('no data')
  return withCoachPhotos(data)
}

// A coach can pick their own cover photo and gallery in the Elevation Studio. Those
// choices live on coach_profiles and win over the listing. Never throws.
async function withCoachPhotos(rows) {
  try {
    const { data } = await withTimeout(
      supabase.from('coach_profiles').select('coach_slug,hero_url,gallery_urls').or('hero_url.not.is.null,gallery_urls.not.is.null')
    )
    if (!Array.isArray(data) || data.length === 0) return rows
    const out = rows.slice()
    for (const p of data) {
      const m = /^coach-(\d+)$/.exec(String(p.coach_slug || ''))
      if (!m) continue
      const id = Number(m[1])
      const patch = {}
      if (p.hero_url) patch.hero_url = p.hero_url
      if (Array.isArray(p.gallery_urls) && p.gallery_urls.length) patch.gallery_urls = p.gallery_urls
      if (!Object.keys(patch).length) continue
      const at = out.findIndex(r => Number(r.id) === id)
      if (at >= 0) out[at] = { ...out[at], ...patch }
      else if (id < 1000) out.push({ id, status: 'live', ...patch }) // the built in listings
    }
    return out
  } catch {
    return rows
  }
}

async function fetchHidden() {
  const { data, error } = await withTimeout(supabase.rpc('roster_hidden_ids'))
  if (error || !Array.isArray(data)) throw error || new Error('no data')
  return data.map(r => ({ kind: r.kind, id: String(r.id) }))
}

// Fetch now. force skips the 10 minute gap. Always resolves.
export function refreshRoster({ force = false } = {}) {
  if (!force && Date.now() - lastFetchAt < MIN_GAP_MS) return Promise.resolve(current)
  if (inflight) return inflight
  inflight = (async () => {
    const [p, c, h] = await Promise.allSettled([fetchPartners(), fetchCoaches(), fetchHidden()])
    // A part that failed keeps its last good value.
    const next = {
      partners: p.status === 'fulfilled' ? p.value : current.partners,
      coaches: c.status === 'fulfilled' ? c.value : current.coaches,
      hidden: h.status === 'fulfilled' ? h.value : current.hidden,
    }
    const anyOk = p.status === 'fulfilled' || c.status === 'fulfilled' || h.status === 'fulfilled'
    if (anyOk) {
      lastFetchAt = Date.now()
      gotFresh = true
      current = next
      setRosterData(next)
      writeCache(next)
    } else {
      // Try again soon rather than waiting the full gap.
      lastFetchAt = Date.now() - MIN_GAP_MS + 60 * 1000
    }
    return current
  })().finally(() => { inflight = null })
  return inflight
}

// Start once, at app start. Returns a stop function.
export function startRoster() {
  if (started) return () => {}
  started = true
  readCache().then(cached => {
    if (cached && !gotFresh) {
      current = cached
      setRosterData(cached)
    }
  })
  refreshRoster({ force: true })
  const sub = AppState.addEventListener('change', state => {
    if (state === 'active') refreshRoster()
  })
  return () => { sub.remove(); started = false }
}
