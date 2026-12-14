import { useEffect, useSyncExternalStore } from 'react'
import { fetchAppFlags } from '../lib/appFlags'
import { applyStoreFlags, subscribeLaunch, launchVersion, launchState, launchCta, bannerText, storeNote } from './launch'

// Reads the store links from app_flags once, then keeps every launch button in step. Use this in
// any component that shows a store badge, a download link or the launch date line.
// Until the flags answer (or if they cannot be read) the file defaults in launch.js apply, which
// is the safe "coming soon" look.
export function useLaunch() {
  useSyncExternalStore(subscribeLaunch, launchVersion, launchVersion)
  useEffect(() => {
    let live = true
    fetchAppFlags().then((flags) => { if (live) applyStoreFlags(flags) })
    return () => { live = false }
  }, [])
  return { state: launchState(), cta: launchCta(), banner: bannerText(), note: storeNote(), live: launchState().stage === 'live' }
}
