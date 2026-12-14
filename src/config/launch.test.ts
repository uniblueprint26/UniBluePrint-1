import { describe, it, expect } from 'vitest'
import { launchState, launchCta, bannerText, storeNote, applyStoreFlags, currentConfig, LAUNCH_DATE_TEXT } from './launch'
import { checkoutIsClosed } from '../lib/proFree'

const base = { stage: 'waitlist', android: { store: '' }, ios: { store: '' } }
const AS = 'https://play.google.com/store/apps/details?id=ie.uniblueprint.app'
const IS = 'https://apps.apple.com/ie/app/uniblueprint/id1'

describe('launch switch', () => {
  it('today: waitlist, no links, coming soon', () => {
    const s = launchState(base)
    expect(s.stage).toBe('waitlist')
    expect(s.android.href).toBeNull()
    expect(s.ios.href).toBeNull()
    expect(launchCta(base)).toEqual({ label: 'Join the waitlist', href: '/waitlist' })
    expect(bannerText(base)).toContain('Join the waitlist')
    expect(storeNote(base)).toBe('Coming to iOS and Android on 26 December 2026')
    expect(LAUNCH_DATE_TEXT).toBe('26 December 2026')
  })

  it('never shows a broken button: live with no store links stays on the waitlist', () => {
    expect(launchState({ ...base, stage: 'live' }).stage).toBe('waitlist')
  })

  it('ignores links that are not https', () => {
    expect(launchState({ stage: 'live', android: { store: 'play.google.com/x' }, ios: { store: '' } }).stage).toBe('waitlist')
  })

  it('live: badges link straight to the stores', () => {
    const cfg = { stage: 'live', android: { store: AS }, ios: { store: IS } }
    const s = launchState(cfg)
    expect(s.stage).toBe('live')
    expect(s.android).toMatchObject({ mode: 'live', href: AS, external: true })
    expect(s.ios).toMatchObject({ mode: 'live', href: IS, external: true })
    expect(launchCta(cfg)).toEqual({ label: 'Download the app', href: '/download' })
    expect(storeNote(cfg)).toBe('Free to download')
  })

  it('live with only Android: iPhone keeps its coming soon badge', () => {
    const s = launchState({ stage: 'live', android: { store: AS }, ios: { store: '' } })
    expect(s.android.mode).toBe('live')
    expect(s.ios.mode).toBe('soon')
  })

  it('an unknown stage is treated as waitlist', () => {
    expect(launchState({ ...base, stage: 'early_access' }).stage).toBe('waitlist')
  })

  it('store links from the database switch the site live, and clearing them goes back', () => {
    applyStoreFlags({ store_url_ios: IS, store_url_android: '' })
    const live = launchState(currentConfig())
    expect(live.stage).toBe('live')
    expect(live.ios).toMatchObject({ mode: 'live', href: IS })
    expect(live.android.mode).toBe('soon')
    applyStoreFlags({ store_url_ios: 'not a link', store_url_android: '' })
    expect(launchState(currentConfig()).stage).toBe('waitlist')
  })
})

describe('pro checkout switch', () => {
  it('is closed before the date and when the value is missing or bad', () => {
    const before = Date.parse('2027-01-15T12:00:00Z')
    expect(checkoutIsClosed('2027-02-01T00:00:00+00:00', before)).toBe(true)
    expect(checkoutIsClosed(undefined, before)).toBe(true)
    expect(checkoutIsClosed('nonsense', before)).toBe(true)
  })
  it('opens at the date', () => {
    expect(checkoutIsClosed('2027-02-01T00:00:00+00:00', Date.parse('2027-02-01T00:00:01Z'))).toBe(false)
    expect(checkoutIsClosed('2027-01-20T00:00:00+00:00', Date.parse('2027-01-21T00:00:00Z'))).toBe(false)
  })
})
