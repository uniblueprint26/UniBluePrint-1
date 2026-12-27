import { describe, it, expect } from 'vitest'
import { readFileSync } from 'node:fs'
import { resolve } from 'node:path'
// @ts-expect-error plain JS data file
import { STATIC_ROUTES } from '../config/sitemapRoutes.js'

const app = readFileSync(resolve(__dirname, '../App.jsx'), 'utf8')
const robots = readFileSync(resolve(__dirname, '../../public/robots.txt'), 'utf8')

// Routes that are on purpose not in the sitemap: redirects, sign in and account pages, gated pages,
// pages that need an id, the error pages and the foundation builders.
const NOT_INDEXED = [
  /^\*$/, /^\/500$/, /^\/sign-/, /^\/forgot-password$/, /^\/reset-password$/, /^\/verify-email$/,
  /^\/subscription-/, /^\/admin\//, /^\/portal\//, /^\/handler\//, /^\/foundation\//,
  /^\/contributors\/(dashboard|upload)$/, /^\/priority\/(success|tickets|:slug)$/,
  /^\/elevation\//, /^\/blog\/:slug$/,
  /^\/(coming-soon|september-trial|join-handler|join-coach|ambassadors|get|links|app)$/,
]

describe('sitemap', () => {
  const routes = [...app.matchAll(/<Route\s+path="([^"]+)"/g)].map((m) => m[1])

  it('has every public page in src/App.jsx', () => {
    const missing = routes.filter((r) => !NOT_INDEXED.some((rx) => rx.test(r)) && !STATIC_ROUTES.includes(r))
    expect(missing).toEqual([])
  })

  it('lists only routes that exist', () => {
    const unknown = STATIC_ROUTES.filter((r: string) => !routes.includes(r))
    expect(unknown).toEqual([])
  })

  it('does not list redirects or gated pages', () => {
    for (const r of STATIC_ROUTES as string[]) expect(NOT_INDEXED.some((rx) => rx.test(r))).toBe(false)
  })
})

describe('robots.txt', () => {
  it('keeps admin and portal pages out and points at the sitemap', () => {
    expect(robots).toMatch(/Disallow: \/admin\//)
    expect(robots).toMatch(/Disallow: \/portal\//)
    expect(robots).toMatch(/Sitemap: https:\/\/uniblueprint\.ie\/sitemap\.xml/)
  })
})
