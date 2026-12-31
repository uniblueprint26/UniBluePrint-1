import { linking } from '../navigation/linking'
import { takeText } from './wrappedClean'

// Everything pure (cleaning, colours, share text) is in wrappedClean.js and re-exported here,
// so existing imports from './wrapped' keep working.
export * from './wrappedClean'

// ── Route lookup ────────────────────────────────────────────────────────────
// Find out whether a route name exists in the navigation tree and, if so, how
// to reach it. Used so the Vote and Time capsule buttons only show when another
// builder's screen is really registered. Two sources: the live navigation
// state (only knows navigators that have been opened) and the deep link config
// in navigation/linking.js, which lists every registered screen with a path.
// Returns the path from the root navigator, for example
// ['MainTabs', 'Home', 'AwardsVoting'], or null.

function findInState(state, name, trail = []) {
  if (!state) return null
  const routes = Array.isArray(state.routes) ? state.routes : []
  for (const r of routes) {
    if (r.name === name) return [...trail, r.name]
  }
  for (const r of routes) {
    const child = r.state ? findInState(r.state, name, [...trail, r.name]) : null
    if (child) return child
  }
  const names = Array.isArray(state.routeNames) ? state.routeNames : []
  if (names.includes(name)) return [...trail, name]
  return null
}

function findInLinking(screens, name, trail = []) {
  if (!screens || typeof screens !== 'object') return null
  for (const key of Object.keys(screens)) {
    if (key === name) return [...trail, key]
  }
  for (const key of Object.keys(screens)) {
    const v = screens[key]
    const child = v && typeof v === 'object' ? findInLinking(v.screens, name, [...trail, key]) : null
    if (child) return child
  }
  return null
}

function rootOf(navigation) {
  let nav = navigation
  for (let i = 0; i < 8 && nav && typeof nav.getParent === 'function' && nav.getParent(); i += 1) nav = nav.getParent()
  return nav
}

export function routePath(navigation, name) {
  try {
    const root = rootOf(navigation)
    const fromState = findInState(root?.getState?.(), name)
    if (fromState) return fromState
    return findInLinking(linking?.config?.screens, name)
  } catch { return null }
}

export function hasRoute(navigation, name) {
  return !!routePath(navigation, name)
}

export function goToRoute(navigation, name, params) {
  try {
    const path = routePath(navigation, name)
    if (!path) return false
    const root = rootOf(navigation)
    // Build the nested { screen, params } object from the leaf upwards.
    let nested = params
    for (let i = path.length - 1; i >= 1; i -= 1) nested = { screen: path[i], params: nested }
    root.navigate(path[0], nested)
    return true
  } catch { return false }
}

// Open the Take composer in the Home stack with the Wrapped tag prefilled.
export function openTakeComposer(navigation, title) {
  const params = { initialTab: 'thread', initialText: takeText(title) }
  try {
    const parent = navigation?.getParent?.()
    ;(parent || navigation).navigate('Home', { screen: 'Composer', params })
    return true
  } catch { return false }
}
