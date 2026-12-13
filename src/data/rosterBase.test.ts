import { execFileSync } from 'node:child_process'
import { describe, expect, it } from 'vitest'
import base from './rosterBase.json'

// The portal lists the hard coded partners and coaches from src/data/rosterBase.json.
// If someone edits PARTNERS or COACHES in the app and forgets to refresh that file, this fails.
describe('rosterBase.json', () => {
  it('matches the hard coded lists in the app', () => {
    expect(() => execFileSync('node', ['scripts/export-roster-base.mjs', '--check'], { stdio: 'pipe' })).not.toThrow()
  })

  it('has unique ids', () => {
    const p = base.partners.map((x) => x.id)
    const c = base.coaches.map((x) => x.id)
    expect(new Set(p).size).toBe(p.length)
    expect(new Set(c).size).toBe(c.length)
  })
})
