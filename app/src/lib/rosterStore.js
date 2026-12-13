// The live roster: a tiny store that merges portal-managed partners and coaches
// into the hard coded lists, in place, and tells screens when it changed.
//
// How it fits together
//   data/lifestylePartners.js  calls registerRosterTarget('partners', PARTNERS)
//   screens/ElevationScreen    calls registerRosterTarget('coaches', COACHES)
//   lib/roster.js              fetches rows, caches them, calls setRosterData()
//   screens and components     call useRoster() so they redraw when it changes
//
// The hard coded arrays stay as the offline base. This file never imports the
// arrays itself, so there is no import cycle with the screens.

import { useSyncExternalStore } from 'react'
import { mergePartners, mergeCoaches, replaceInPlace } from './rosterMerge'

const targets = { partners: null, coaches: null }
let data = { partners: [], coaches: [], hidden: [] }
let version = 0
const listeners = new Set()
const derived = new Set()

function hiddenFor(kind) {
  return (data.hidden || []).filter(h => h && h.kind === kind).map(h => String(h.id))
}

function applyTarget(kind) {
  const t = targets[kind]
  if (!t) return
  const rows = kind === 'partners' ? data.partners : data.coaches
  const merge = kind === 'partners' ? mergePartners : mergeCoaches
  let next
  try {
    next = merge(t.base, rows, hiddenFor(kind === 'partners' ? 'partner' : 'coach'))
  } catch {
    next = t.base.slice() // never leave the screens without their hard coded list
  }
  replaceInPlace(t.array, next)
}

function runDerived() {
  derived.forEach(fn => { try { fn() } catch { /* a bad derived list must not break the others */ } })
}

// Called once by each hard coded list, right after it is defined. The current
// contents are kept as the base. If the roster has already arrived, it is applied
// straight away.
export function registerRosterTarget(kind, array) {
  if (kind !== 'partners' && kind !== 'coaches') return array
  targets[kind] = { array, base: array.slice() }
  if (version > 0) { applyTarget(kind); runDerived() }
  return array
}

// For lists computed from the merged arrays (live partners only, and so on).
// fn must rebuild its list in place. It runs now and after every change.
export function registerRosterDerived(fn) {
  derived.add(fn)
  try { fn() } catch { /* ignore */ }
}

// Called with the latest rows. hidden is [{ kind: 'partner' | 'coach', id }].
export function setRosterData(next) {
  data = {
    partners: Array.isArray(next?.partners) ? next.partners : [],
    coaches: Array.isArray(next?.coaches) ? next.coaches : [],
    hidden: Array.isArray(next?.hidden) ? next.hidden : [],
  }
  applyTarget('partners')
  applyTarget('coaches')
  runDerived()
  version += 1
  listeners.forEach(fn => { try { fn() } catch { /* ignore */ } })
}

export function getRosterVersion() {
  return version
}

export function subscribeRoster(fn) {
  listeners.add(fn)
  return () => { listeners.delete(fn) }
}

// Call this in any screen or component that reads PARTNERS or COACHES while it
// renders. The component redraws when the roster arrives or changes. Returns a
// number that goes up on every change, handy as a useMemo dependency.
export function useRoster() {
  return useSyncExternalStore(subscribeRoster, getRosterVersion, getRosterVersion)
}
