import { HUB_ACCENTS } from '../studio/theme'

// The team hubs that use the new portal design. Colours come from the one shared HUB_ACCENTS table.
export const PORTAL_HUBS = {
  outreach: { key: 'outreach', label: 'Outreach', accent: HUB_ACCENTS.outreach, path: '/admin/outreach', blurb: 'Partners, contacts and the campaign board' },
  marketing: { key: 'marketing', label: 'Marketing', accent: HUB_ACCENTS.marketing, path: '/admin/marketing', blurb: 'Featured content, leads and campaigns' },
  finance: { key: 'finance', label: 'Finance', accent: HUB_ACCENTS.finance, path: '/admin/finance', blurb: 'Revenue, margin and payouts' },
  tech: { key: 'tech', label: 'Tech', accent: HUB_ACCENTS.tech, path: '/admin/tech', blurb: 'Platform health, ideas and QA' },
  legal: { key: 'legal', label: 'Legal', accent: HUB_ACCENTS.legal, path: '/admin/legal', blurb: 'Contracts, GDPR and compliance' },
}

export function hubClassicPath(hub) {
  return `/admin/${hub}/classic`
}

// Readable text on the hero. Dark text on light accents (yellow), cream on everything else.
export function heroInk(hex) {
  const m = /^#([0-9a-f]{6})$/i.exec(hex || '')
  if (!m) return '#F5F0E8'
  const n = parseInt(m[1], 16)
  const r = (n >> 16) & 255, g = (n >> 8) & 255, b = n & 255
  const lum = (0.2126 * r + 0.7152 * g + 0.0722 * b) / 255
  return lum > 0.6 ? '#1E3A5F' : '#F5F0E8'
}
