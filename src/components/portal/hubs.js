// Tonal palette per team: a = accent, d = deep, s = soft tint, m = mid tint. Curated, quieter than the classic accents.
export const PALETTE = {
  outreach: { a: '#C2456E', d: '#8A2C4E', s: '#F8E6EC', m: '#E9A9BD' },
  marketing: { a: '#5B5FC7', d: '#3B3E94', s: '#E8E9F9', m: '#AEB1EA' },
  finance: { a: '#8A4FA3', d: '#5C3374', s: '#EFE4F4', m: '#C9A6D9' },
  tech: { a: '#CC7433', d: '#8F4F1F', s: '#F9E9DB', m: '#EBBF98' },
  legal: { a: '#2E8E83', d: '#1D635A', s: '#DDF0EC', m: '#98D1C9' },
  operations: { a: '#3B73C6', d: '#2A5799', s: '#E0EAF8', m: '#A9C3E8' },
  handler: { a: '#3F8A2E', d: '#28601F', s: '#E3F1DD', m: '#A9D49B' },
  founder: { a: '#C99A1F', d: '#8A6808', s: '#F8EDC8', m: '#E6CB7C' },
  // Priority: black and metallic silver.
  co_director: { a: '#B9B9B4', d: '#0B0B0B', s: '#ECECEA', m: '#CFCFCB' },
}

// The team hubs that use the new portal design. Colours come from the one shared HUB_ACCENTS table.
export const PORTAL_HUBS = {
  outreach: { key: 'outreach', label: 'Outreach', accent: '#C2456E', path: '/admin/outreach', blurb: 'Partners, contacts and the campaign board' },
  marketing: { key: 'marketing', label: 'Marketing', accent: '#5B5FC7', path: '/admin/marketing', blurb: 'Featured content, leads and campaigns' },
  finance: { key: 'finance', label: 'Finance', accent: '#8A4FA3', path: '/admin/finance', blurb: 'Revenue, margin and payouts' },
  tech: { key: 'tech', label: 'Tech', accent: '#CC7433', path: '/admin/tech', blurb: 'Platform health, ideas and QA' },
  legal: { key: 'legal', label: 'Legal', accent: '#2E8E83', path: '/admin/legal', blurb: 'Contracts, GDPR and compliance' },
  operations: { key: 'operations', label: 'Operations', accent: '#3B73C6', path: '/admin/operations', blurb: 'Tickets, members and announcements' },
  handler: { key: 'handler', label: 'Campus handlers', accent: '#3F8A2E', path: '/handler/queue', blurb: 'The live ticket queue' },
  founder: { key: 'founder', label: 'Founder', accent: '#C99A1F', path: '/admin/founder', blurb: 'The whole company', overview: true },
  co_director: { key: 'co_director', label: 'Co-Director', accent: '#2B2B2A', path: '/admin/co-director', blurb: 'Every team in one place', overview: true },
}

// Teams listed on the Founder and Co-Director "Teams" tab, in the agreed order.
export const OVERVIEW_TEAMS = ['outreach', 'marketing', 'finance', 'tech', 'legal', 'operations', 'handler']

export function hubClassicPath(hub) {
  if (hub === 'handler') return '/handler/queue/classic'
  if (hub === 'co_director') return '/admin/co-director/classic'
  return `/admin/${hub}/classic`
}

// Readable text on the hero. Dark text on light accents (yellow), cream on everything else.
export function heroInk(hex) {
  const m = /^#([0-9a-f]{6})$/i.exec(hex || '')
  if (!m) return '#F5F0E8'
  const n = parseInt(m[1], 16)
  const r = (n >> 16) & 255, g = (n >> 8) & 255, b = n & 255
  const lum = (0.2126 * r + 0.7152 * g + 0.0722 * b) / 255
  return lum > 0.5 ? '#1E3A5F' : '#F5F0E8'
}

// Text and link colour on white and cream: the hub colour, unless it is too light to read (yellow), then navy.
export function hubText(hex) {
  return heroInk(hex) === '#1E3A5F' ? '#1E3A5F' : hex
}
