import { COACHES } from '../../screens/ElevationScreen'
import { CAREER_SERVICES } from '../../screens/FoundationScreen'
import { PARTNERS } from '../../data/lifestylePartners'
import { CAMPUS_BOARDS } from '../../constants/campusBoards'
import { COURSE_BOARDS } from '../../constants/courseConnectBoards'
import { registerRosterDerived } from '../../lib/rosterStore'
import { replaceInPlace } from '../../lib/rosterMerge'

// Rebuilt in place whenever the roster changes (see lib/rosterStore.js), so
// coaches and partners the team adds from the portal appear here without a build.
export const LIVE_COACHES  = []
export const LIVE_PARTNERS = []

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
    options: [],
  },
  {
    type: 'lifestyle_partner', label: 'Lifestyle Partner',
    options: [],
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

registerRosterDerived(() => {
  replaceInPlace(LIVE_COACHES, COACHES.filter(c => !c.shell))
  replaceInPlace(LIVE_PARTNERS, PARTNERS.filter(p => p.status === 'live'))
  const coachGroup = FEATURED_TYPES.find(t => t.type === 'coach')
  const partnerGroup = FEATURED_TYPES.find(t => t.type === 'lifestyle_partner')
  if (coachGroup) coachGroup.options = LIVE_COACHES.map(c => ({ refId: String(c.id), name: c.name }))
  if (partnerGroup) partnerGroup.options = LIVE_PARTNERS.map(p => ({ refId: p.id, name: p.brand }))
})

export const FEATURED_TYPE_LABEL = Object.fromEntries(FEATURED_TYPES.map(t => [t.type, t.label]))

export function nameForFeatured(row) {
  const group = FEATURED_TYPES.find(t => t.type === row.content_type)
  return group?.options.find(o => o.refId === row.ref_id)?.name || row.ref_id
}
