/* eslint-disable @typescript-eslint/no-explicit-any */
import { describe, expect, it } from 'vitest'
import base from '../../../data/rosterBase.json'
import * as lib from './rosterLib.js'
import { mergeCoaches, mergePartners } from '../../../../app/src/lib/rosterMerge.js'

const L: any = lib
const appPartner = (id: string): any => (base.partners as any[]).find((p) => p.id === id)
// The app's own shape for a hard coded partner, enough for the merge.
const appShape = (p: any) => ({ ...p, hero: undefined })

describe('ids and emails', () => {
  it('makes a slug the database accepts', () => {
    expect(L.slugify('Tuam Fitness')).toBe('tuam-fitness')
    expect(L.slugify('  Café & Bar!! ')).toBe('cafe-and-bar')
    expect(L.slugify('x'.repeat(80)).length).toBeLessThanOrEqual(40)
    expect(L.slugify('---')).toBe('')
  })
  it('adds a number when the id is taken', () => {
    expect(L.uniqueSlug('Orbits', ['joinorbits'])).toBe('orbits')
    expect(L.uniqueSlug('Orbits', ['orbits'])).toBe('orbits-2')
    expect(L.uniqueSlug('Orbits', ['orbits', 'orbits-2'])).toBe('orbits-3')
    expect(L.uniqueSlug('!!!', [])).toBe('new')
  })
  it('builds login emails on the UBP domain', () => {
    expect(L.loginEmailFor('Camila')).toBe('camila@uniblueprint.ie')
  })
})

describe('partner rows', () => {
  const mp = appPartner('mpfitness')
  const entry: any = L.partnerEntries(base.partners, [], [])[0]

  it('lists every hard coded partner with its app status', () => {
    const all = L.partnerEntries(base.partners, [], [])
    expect(all).toHaveLength(base.partners.length)
    expect(all.find((e: any) => e.id === 'mpfitness').status).toBe('live')
    expect(all.find((e: any) => e.id === 'mbcuts').status).toBe('shell')
  })

  it('needs no row when nothing changed', () => {
    const form = L.partnerFormFrom(entry)
    const row = L.partnerRowFromForm(form, entry)
    expect(L.partnerNeedsRow(row, entry)).toBe(false)
    expect(row.tagline).toBeNull()
    expect(row.pricelist).toBeNull()
    expect(row.verified).toBeNull()
  })

  it('sends only what changed for a hard coded partner', () => {
    const form = { ...L.partnerFormFrom(entry), tagline: 'A new tagline' }
    const row = L.partnerRowFromForm(form, entry)
    expect(row.tagline).toBe('A new tagline')
    expect(row.category).toBeNull()
    expect(row.county).toBeNull()
    expect(L.partnerNeedsRow(row, entry)).toBe(true)
    // The app merge shows the new tagline and keeps everything else.
    const merged = mergePartners([appShape(mp)], [{ id: 'mpfitness', ...row }], [])
    expect(merged[0].tagline).toBe('A new tagline')
    expect(merged[0].category).toBe(mp.category)
    expect(merged[0].pricelist).toEqual(mp.pricelist)
  })

  it('a cleared field becomes an empty string, not null', () => {
    const form = { ...L.partnerFormFrom(entry), deal: '' }
    const row = L.partnerRowFromForm(form, entry)
    expect(row.deal).toBe('')
    const merged = mergePartners([appShape(mp)], [{ id: 'mpfitness', ...row }], [])
    expect(merged[0].deal).toBe('')
  })

  it('builds a full row for a new partner and the app shows it', () => {
    const form = {
      ...L.emptyPartnerForm(), brand: 'Tuam Fitness', category: 'Gym', county: 'Galway', status: 'live',
      pricelist: [{ label: 'Month', price: '€40' }, { label: '', price: 'x' }],
    }
    expect(L.validatePartnerForm(form, { isNew: true })).toEqual([])
    const row = L.partnerRowFromForm(form, null)
    expect(row.brand).toBe('Tuam Fitness')
    expect(row.pricelist).toEqual([{ label: 'Month', price: '€40' }])
    expect(row.deal).toBeNull()
    const merged = mergePartners([], [{ id: 'tuam-fitness', ...row }], [])
    expect(merged).toHaveLength(1)
    expect(merged[0].initials).toBe('TF')
    expect(merged[0].status).toBe('live')
  })

  it('hiding a hard coded partner hides it in the app', () => {
    const merged = mergePartners([appShape(mp)], [{ id: 'mpfitness', brand: 'MPFitness', status: 'hidden' }], [])
    expect(merged).toHaveLength(0)
  })

  it('keeps has_contact on once it is on', () => {
    const e: any = { ...entry, row: { id: 'mpfitness', has_contact: true, status: 'live' } }
    const row = L.partnerRowFromForm(L.partnerFormFrom(e), e)
    expect(row.has_contact).toBe(true)
  })

  it('checks the form', () => {
    expect(L.validatePartnerForm({ ...L.emptyPartnerForm(), brand: '' }, { isNew: true })).toContain('Add the partner name.')
    const bad = { ...L.emptyPartnerForm(), brand: 'A', contact: { email: 'nope', phone: '', instagram: '', tiktok: '', website: 'x.ie' } }
    const errs = L.validatePartnerForm(bad, { isNew: true })
    expect(errs.length).toBe(2)
  })

  it('puts portal-added partners after the hard coded ones', () => {
    const all = L.partnerEntries(base.partners, [{ id: 'orbits', brand: 'Orbits', status: 'draft' }], [])
    expect(all[all.length - 1].id).toBe('orbits')
    expect(all[all.length - 1].source).toBe('portal')
    expect(all[all.length - 1].status).toBe('draft')
  })
})

describe('coach rows', () => {
  const entries: any[] = L.coachEntries(base.coaches, [], [])
  const jmc = entries.find((e) => e.id === 2)

  it('lists hard coded coaches as live', () => {
    expect(entries).toHaveLength(base.coaches.length)
    expect(jmc.status).toBe('live')
    expect(jmc.slug).toBe('jmc-fitness')
  })

  it('needs no row when nothing changed', () => {
    const row = L.coachRowFromForm(L.coachFormFrom(jmc), jmc, jmc.slug)
    expect(L.coachNeedsRow(row, jmc)).toBe(false)
  })

  it('a changed price marks the coach as portal priced in the app', () => {
    const form = { ...L.coachFormFrom(jmc), fromPrice: '€60' }
    const row = L.coachRowFromForm(form, jmc, jmc.slug)
    expect(row.from_price).toBe('€60')
    expect(row.bio).toBeNull()
    const appCoach: any = { ...(base.coaches as any[]).find((c) => c.id === 2), heroImage: 1 }
    const merged = mergeCoaches([appCoach], [{ id: 2, ...row }], [])
    expect(merged[0].from).toBe('€60')
    expect(merged[0].rosterPrices).toBe(true)
  })

  it('builds a new coach row with its slug', () => {
    const form = { ...L.emptyCoachForm(), name: 'Sam Ryan', status: 'live', chips: ['a', 'b'] }
    expect(L.validateCoachForm(form)).toEqual([])
    const row = L.coachRowFromForm(form, null, 'sam-ryan')
    expect(row.slug).toBe('sam-ryan')
    expect(row.name).toBe('Sam Ryan')
    expect(row.chips).toEqual(['a', 'b'])
    expect(L.validateCoachForm({ ...form, chips: ['a', 'b', 'c', 'd'] })).toHaveLength(1)
  })
})

describe('logins', () => {
  const partners: any[] = L.partnerEntries(base.partners, [{ id: 'orbits', brand: 'Orbits', status: 'draft' }], [
    { kind: 'partner', slug: 'camila', has_login: true, login_email: 'camila@uniblueprint.ie' },
  ])
  const coaches: any[] = L.coachEntries(base.coaches, [], [{ kind: 'coach', slug: 'coach-16', has_login: true, login_email: 'z@uniblueprint.ie' }])

  it('reads who has a login', () => {
    expect(partners.find((e) => e.id === 'camila').login).toMatchObject({ has: true, email: 'camila@uniblueprint.ie' })
    expect(coaches.find((e) => e.id === 16).login.has).toBe(true)
    expect(coaches.find((e) => e.id === 2).login.has).toBe(false)
  })

  it('aims a coach login at the coach slug email', () => {
    expect(L.loginTarget(coaches.find((e) => e.id === 16))).toEqual({ kind: 'coach', slug: 'coach-16', email: 'zainab-adeyemi@uniblueprint.ie' })
    expect(L.loginTarget(partners.find((e) => e.id === 'orbits'))).toEqual({ kind: 'partner', slug: 'orbits', email: 'orbits@uniblueprint.ie' })
  })

  it('bulk skips coming soon and hidden entries and anyone with a login', () => {
    const t = L.missingLoginTargets([...partners, ...coaches])
    expect(t.find((x: any) => x.slug === 'camila')).toBeUndefined()
    expect(t.find((x: any) => x.slug === 'coach-16')).toBeUndefined()
    expect(t.find((x: any) => x.slug === 'mbcuts')).toBeUndefined()
    expect(t.find((x: any) => x.slug === 'orbits')).toBeDefined()
    expect(t.find((x: any) => x.slug === 'coach-2')).toBeDefined()
  })

  it('splits into batches of 40 at most', () => {
    expect(L.chunk(Array.from({ length: 95 }, (_, i) => i), 40).map((c: any[]) => c.length)).toEqual([40, 40, 15])
  })
})
