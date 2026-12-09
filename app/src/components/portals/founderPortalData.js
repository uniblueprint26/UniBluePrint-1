import { COACHES } from '../../screens/ElevationScreen'
import { CAREER_SERVICES } from '../../screens/FoundationScreen'
import { PARTNERS } from '../../data/lifestylePartners'
import { CAMPUS_BOARDS } from '../../constants/campusBoards'
import { COURSE_BOARDS } from '../../constants/courseConnectBoards'

export const LIVE_COACHES  = COACHES.filter(c => !c.shell)

export const LIVE_PARTNERS = PARTNERS.filter(p => p.status === 'live')

// ── Home "Spotlight" carousel — minimal curation UI ─────────────────────────
// Full CRUD lives in the featured_content table (RLS: Founder/Operations
// only); this is a lightweight pick-from-real-data-and-post UI rather than
// a full editor — see Task #13 notes for why a richer admin screen (custom
// images, scheduling windows) was left for a later pass. Every option here
// is drawn from the exact same real registries the carousel itself resolves
// against (lib/featuredContent.js), so nothing added here can be fake.
export const FEATURED_TYPES = [
  {
    type: 'foundation_service', label: 'Foundation Service',
    options: CAREER_SERVICES.map(s => ({ refId: s.title, name: s.title })),
  },
  {
    type: 'coach', label: 'Coach',
    options: LIVE_COACHES.map(c => ({ refId: String(c.id), name: c.name })),
  },
  {
    type: 'lifestyle_partner', label: 'Lifestyle Partner',
    options: LIVE_PARTNERS.map(p => ({ refId: p.id, name: p.brand })),
  },
  {
    type: 'campus_board', label: 'Campus Board',
    options: CAMPUS_BOARDS.map(b => ({ refId: b.key, name: b.title })),
  },
  {
    type: 'course_board', label: 'Course Board',
    options: COURSE_BOARDS.map(b => ({ refId: b.key, name: b.title })),
  },
]

export const FEATURED_TYPE_LABEL = Object.fromEntries(FEATURED_TYPES.map(t => [t.type, t.label]))

export function nameForFeatured(row) {
  const group = FEATURED_TYPES.find(t => t.type === row.content_type)
  return group?.options.find(o => o.refId === row.ref_id)?.name || row.ref_id
}
