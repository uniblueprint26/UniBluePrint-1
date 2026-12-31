import { useEffect, useState } from 'react'
import { supabase } from './supabase'

// Profile photos for anyone on screen, looked up in small batches and shared by
// every card. Returns null while loading, or when the person has no photo, so
// callers keep showing initials.
//
// A member can only read their own profile row, so other people's photos come
// from a database function. get_member_photos answers for the exact people on
// screen. Until that function is live, get_directory_profiles answers for
// everyone who is visible in the directory.

const FRESH_MS = 5 * 60 * 1000
const BATCH_MS = 40
const BATCH_MAX = 100

const cache = new Map()      // userId -> { url, at }
const listeners = new Map()  // userId -> Set of callbacks
let waiting = new Set()
let timer = null
let viewer = null            // the signed in person the cache belongs to
let photosFn = true          // false once we know get_member_photos is not there

function put(userId, url) {
  const old = cache.get(userId)
  cache.set(userId, { url: url || null, at: Date.now() })
  if (!old || old.url !== (url || null)) listeners.get(userId)?.forEach(fn => fn(url || null))
}

async function lookUp(ids) {
  const found = new Map()
  const others = ids.filter(id => id !== viewer)
  if (viewer && others.length < ids.length) {
    const { data, error } = await supabase.from('profiles').select('avatar_url').eq('id', viewer).maybeSingle()
    if (error) throw error
    found.set(viewer, data?.avatar_url || null)
  }
  if (others.length) {
    let rows = null
    if (photosFn) {
      const { data, error } = await supabase.rpc('get_member_photos', { p_ids: others })
      if (!error) rows = data || []
      else if (error.code === 'PGRST202' || error.code === '42883') photosFn = false
      else throw error
    }
    if (!rows) {
      const { data, error } = await supabase.rpc('get_directory_profiles')
      if (error) throw error
      rows = data || []
    }
    others.forEach(id => found.set(id, null))
    rows.forEach(r => { if (r?.id && r.avatar_url) found.set(r.id, r.avatar_url) })
  }
  return found
}

async function flush() {
  timer = null
  const ids = [...waiting].slice(0, BATCH_MAX)
  waiting = new Set([...waiting].slice(BATCH_MAX))
  if (waiting.size) timer = setTimeout(flush, BATCH_MS)
  if (!ids.length) return
  try {
    const { data } = await supabase.auth.getSession()
    const me = data?.session?.user?.id || null
    // A different person signed in on this phone. Nothing from before carries over.
    if (me !== viewer) { cache.clear(); viewer = me }
    if (!me) return
    const found = await lookUp(ids)
    if (viewer !== me) return
    found.forEach((url, id) => put(id, url))
  } catch { /* initials stay, and the next screen asks again */ }
}

function ask(userId) {
  const have = cache.get(userId)
  if (have && Date.now() - have.at < FRESH_MS) return
  waiting.add(userId)
  if (!timer) timer = setTimeout(flush, BATCH_MS)
}

export function useProfileAvatar(userId) {
  const [url, setUrl] = useState(() => (userId ? cache.get(userId)?.url || null : null))
  useEffect(() => {
    setUrl(userId ? cache.get(userId)?.url || null : null)
    if (!userId) return undefined
    if (!listeners.has(userId)) listeners.set(userId, new Set())
    const set = listeners.get(userId)
    set.add(setUrl)
    ask(userId)
    return () => { set.delete(setUrl); if (!set.size) listeners.delete(userId) }
  }, [userId])
  return url
}

// Called after a member changes or removes their own photo, so every card on
// this phone shows it straight away.
export function setProfileAvatarNow(userId, url) {
  if (userId) put(userId, url)
}
