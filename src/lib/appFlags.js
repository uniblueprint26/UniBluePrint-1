import { useEffect, useState } from 'react'
import { supabase } from './supabase'

// The website's reader for the same public.app_flags switches the apps use.
// A good answer is cached for a minute. If the table cannot be read, callers get
// the safe fallback they pass in (usually "off").
let cache = { at: 0, values: null }
let inflight = null

export async function fetchAppFlags({ force = false } = {}) {
  if (!force && cache.values && Date.now() - cache.at < 60_000) return cache.values
  if (inflight) return inflight
  inflight = (async () => {
    try {
      const { data, error } = await supabase.from('app_flags').select('key, value')
      if (error || !Array.isArray(data)) return cache.values || {}
      const values = {}
      data.forEach((r) => { if (r && typeof r.key === 'string') values[r.key] = r.value })
      cache = { at: Date.now(), values }
      return values
    } catch {
      return cache.values || {}
    } finally {
      inflight = null
    }
  })()
  return inflight
}

export async function getAppFlag(key, fallback = false) {
  const v = (await fetchAppFlags())[key]
  return v === undefined || v === null ? fallback : v
}

// { value, loading }. `value` is the fallback until the table has answered.
export function useAppFlag(key, fallback = false) {
  const [state, setState] = useState({ value: fallback, loading: true })
  useEffect(() => {
    let live = true
    fetchAppFlags().then((vals) => {
      if (!live) return
      const v = vals[key]
      setState({ value: v === undefined || v === null ? fallback : v, loading: false })
    })
    return () => { live = false }
  }, [key]) // eslint-disable-line react-hooks/exhaustive-deps
  return state
}

// "Tuesday 4 January 2027" style date in Dublin time, or '' if unset.
export function formatFlagDate(iso) {
  const t = Date.parse(iso || '')
  if (Number.isNaN(t)) return ''
  return new Intl.DateTimeFormat('en-IE', { timeZone: 'Europe/Dublin', weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' }).format(new Date(t))
}
