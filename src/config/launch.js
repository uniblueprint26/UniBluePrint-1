// THE launch switch. On launch day, change the values in LAUNCH below and nothing else.
//
// stage
//   'waitlist'  The apps are not in the stores yet. Buttons say "Join the waitlist". This is today.
//   'live'      The apps are in the stores. Buttons say "Download the app" and link to them.
//
// The site never shows a broken button. If the stage is 'live' but no store link is filled in,
// it quietly stays on the waitlist. A phone with no link yet (iPhone before Apple enrolment, say)
// keeps its "coming soon" badge while the other one links to its store.
//
// The store links can also come from the database, so the team can paste them into the Tools tab
// on launch day with no deploy. The switches are app_flags `store_url_ios` and `store_url_android`
// (text). When either holds an https link the site goes live for that phone. Empty means the
// "coming soon" look. The values below are only a fallback.
//
// Early access is private. There is no early access page or wording on the site. Invited people get
// a private link by email, see docs/release/early-access.md.

export const LAUNCH = {
  stage: 'waitlist',
  android: {
    store: '', // Play Store page, https://play.google.com/store/apps/details?id=...
  },
  ios: {
    store: '', // App Store page, https://apps.apple.com/ie/app/...
  },
}

// The launch date, written once. Every page that says when the apps arrive reads it from here.
export const LAUNCH_DATE_TEXT = '26 December 2026'

const has = (v) => typeof v === 'string' && /^https:\/\//.test(v.trim())

// Store links read from app_flags. Set by applyStoreFlags() once the flags have loaded.
let flagLinks = { ios: '', android: '' }
let version = 0
const listeners = new Set()

export function applyStoreFlags(flags = {}) {
  const pick = (v) => (typeof v === 'string' && has(v) ? v.trim() : '')
  const next = { ios: pick(flags.store_url_ios), android: pick(flags.store_url_android) }
  if (next.ios === flagLinks.ios && next.android === flagLinks.android) return
  flagLinks = next
  version += 1
  listeners.forEach((fn) => fn())
}
export const subscribeLaunch = (fn) => { listeners.add(fn); return () => listeners.delete(fn) }
export const launchVersion = () => version

// The config the site uses right now: links from the database win over the file above.
export function currentConfig() {
  const ios = flagLinks.ios || LAUNCH.ios.store
  const android = flagLinks.android || LAUNCH.android.store
  const anyLink = has(ios) || has(android)
  return {
    stage: flagLinks.ios || flagLinks.android ? 'live' : LAUNCH.stage,
    android: { store: android },
    ios: { store: ios },
    anyLink,
  }
}

export function launchState(cfg = currentConfig()) {
  const a = cfg.android || {}
  const i = cfg.ios || {}
  const live = cfg.stage === 'live' && (has(a.store) || has(i.store))
  const badge = (store) => (live && has(store) ? { href: store.trim(), external: true, mode: 'live' } : { href: null, external: false, mode: 'soon' })
  return { stage: live ? 'live' : 'waitlist', android: badge(a.store), ios: badge(i.store) }
}

// The main call to action, for the home page, banner and footer.
export function launchCta(cfg = currentConfig()) {
  return launchState(cfg).stage === 'live'
    ? { label: 'Download the app', href: '/download' }
    : { label: 'Join the waitlist', href: '/waitlist' }
}

export function bannerText(cfg = currentConfig()) {
  return launchState(cfg).stage === 'live'
    ? 'Free until 31 January. Download the app and try everything.'
    : `Launching ${LAUNCH_DATE_TEXT}. Pro is free until 31 January. Join the waitlist.`
}

// The small line under the store badges.
export function storeNote(cfg = currentConfig()) {
  return launchState(cfg).stage === 'live' ? 'Free to download' : `Coming to iOS and Android on ${LAUNCH_DATE_TEXT}`
}
