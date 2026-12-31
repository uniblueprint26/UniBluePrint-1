import {
  Tag, Newspaper, BookOpen, Store, PlusCircle, CalendarDays, Trophy, Radio, Ticket, Compass,
  HeartHandshake, Handshake, Briefcase, Orbit, Home as HomeIcon, LayoutDashboard, GraduationCap, FolderOpen, ListChecks, Sparkles, BookMarked, Wrench, BarChart3, CalendarCheck, Users, Package, ScanLine, Percent, ClipboardCheck,
} from 'lucide-react-native'
import { PILLARS } from './pillars'
import { EXPLORE_BUNDLES } from './exploreCatalog'
import { searchApp } from './searchIndex'

// The one list behind the Blueprint button, its quick access sheet and the
// full screen Home menu. Every item opens a real screen. Items are built from
// the Explore catalog and the pillars, so the menu can never point somewhere
// that does not exist.
//
// An item looks like { key, label, Icon, color, nav | row }. It is shaped like
// a search result, so openSearchResult(navigation, item, { fromDrawer: true })
// opens it from anywhere in the app.

const H = (screen, params) => ({ nav: { tab: 'Home', screen, params } })
const AD = (screen, params) => ({ nav: { tab: 'AdBoard', screen, params } })

const ROW = {}
EXPLORE_BUNDLES.forEach(b => b.rows.forEach(r => { ROW[r.key] = r }))

function fromRow(key, extra = {}) {
  const r = ROW[key]
  if (!r) return null
  return { key: `row-${r.key}`, label: extra.label || r.name, Icon: r.Icon, row: r, ...extra }
}

const BLUEPRINT_KEYS = ['foundation', 'elevation', 'lifestyle', 'campus', 'course']

function pillarItem(k, label) {
  const p = PILLARS[k]
  return { key: k, label: label || p.label, Icon: p.Icon, color: p.color, ...H(p.route), pillar: k }
}

// Sections in the order the founder approved. Campus life is called Everyday
// for people who are not at college. Study is for students only.
function sectionsFor(audience, roles = {}) {
  const isStudent = audience === 'student'
  const sections = [
    {
      key: 'blueprints',
      title: 'Blueprints',
      items: [
        pillarItem('foundation', 'Foundation Blueprint'),
        pillarItem('elevation', 'Elevation Blueprint'),
        pillarItem('lifestyle', 'Lifestyle Blueprint'),
        pillarItem('course'),
        pillarItem('campus'),
      ],
    },
    {
      key: 'partners',
      title: 'Our partners',
      items: [
        { key: 'partner-priority', partnerKey: 'priority', label: 'Priority events', Icon: Ticket, ...H('Priorities') },
        { key: 'partner-compass', partnerKey: 'course-compass', label: 'Course Compass', Icon: Compass, color: PILLARS.compass.color, ...H('Compass'), pillar: 'compass' },
        { key: 'partner-scout', partnerKey: 'scout', label: 'ScoutByRohi', Icon: Briefcase, ...H('ScoutPartner') },
        { key: 'partner-orbits', partnerKey: 'orbits', label: 'Orbits', Icon: Orbit, ...H('OrbitsPartner') },
        { key: 'partner-kobo', partnerKey: 'kobo', label: 'Kobo', Icon: Handshake, ...H('KoboPartner') },
        { key: 'partner-roomy', partnerKey: 'roomy', label: 'Roomy.ie', Icon: HomeIcon, ...H('RoomyPartner') },
        { key: 'partner-all', label: 'All partners', Icon: Handshake, ...H('PartnersHub') },
      ],
    },
    {
      key: 'adboard',
      title: 'Ad Board',
      items: [
        { key: 'adboard', label: 'Ad Board', Icon: Tag, ...AD('AdBoardMain') },
        { key: 'weekly', label: 'Weekly Blueprint', Icon: Newspaper, ...AD('WeeklyBlueprint') },
        { key: 'blogs', label: 'Blogs', Icon: BookOpen, ...AD('Blog') },
        { key: 'marketplace', label: 'Marketplace', Icon: Store, ...AD('Marketplace') },
        { key: 'post-listing', label: 'Post a listing', Icon: PlusCircle, ...AD('AdBoardMain') },
      ],
    },
    {
      key: 'money',
      title: 'Money and career',
      items: [
        fromRow('budgeting'),
        fromRow('split-the-bill'),
        fromRow('jobs-board'),
        isStudent && fromRow('internships'),
      ],
    },
    {
      key: 'life',
      title: isStudent ? 'Campus life' : 'Everyday',
      items: [
        { key: 'calendar', label: 'Calendar', Icon: CalendarDays, ...H('Calendar') },
        fromRow('transport'),
        isStudent && fromRow('societies', { label: 'Societies' }),
        isStudent && fromRow('discounts', { label: 'Student discounts' }),
        fromRow('support'),
        fromRow('volunteering'),
        fromRow('lost-found'),
      ],
    },
    isStudent && {
      key: 'study',
      title: 'Study',
      items: [
        fromRow('grade-calculator'),
        fromRow('exam-clash'),
        fromRow('scholarships'),
        { key: 'compass', label: 'Course Compass', Icon: Compass, color: PILLARS.compass.color, ...H('Compass'), pillar: 'compass' },
        fromRow('course-swap'),
        fromRow('peer-tutoring'),
        fromRow('lecture-notes'),
      ],
    },
    {
      key: 'milestones',
      title: 'Milestones',
      items: [
        fromRow('goal-countdown'),
        fromRow('time-capsule'),
        isStudent && fromRow('freshers', { label: 'Freshers guide' }),
      ],
    },
    {
      key: 'events',
      title: 'Events and live',
      items: [
        { key: 'priority', label: 'Priority events', Icon: Ticket, ...H('Priorities') },
        { key: 'live', label: 'Live', Icon: Radio, ...H('LiveArchive') },
        { key: 'awards', label: 'UBP Awards', Icon: Trophy, ...AD('AwardsVoting') },
      ],
    },
    {
      key: 'coaching',
      title: 'Coaching',
      items: [
        { key: 'my-coaching', label: 'My coaching', Icon: HeartHandshake, ...H('MyCoaching') },
      ],
    },
    roles.placement && {
      key: 'placement',
      title: 'Placement',
      items: [
        { key: 'hub-home', label: 'Placement hub', Icon: LayoutDashboard, ...H('HubHome') },
        { key: 'hub-projects', label: 'Projects', Icon: FolderOpen, ...H('HubProjects') },
        { key: 'hub-sprint', label: 'Sprint', Icon: ListChecks, ...H('HubSprint') },
        { key: 'hub-learn', label: 'Learn', Icon: GraduationCap, ...H('HubLearn') },
        { key: 'hub-library', label: 'Library', Icon: BookMarked, ...H('HubLibrary') },
        { key: 'hub-skills', label: 'Skills', Icon: Sparkles, ...H('HubSkills') },
        { key: 'hub-evidence', label: 'Evidence bank', Icon: BookMarked, ...H('HubEvidence') },
        { key: 'hub-lockers', label: 'Lockers', Icon: BookMarked, ...H('HubLockers') },
        { key: 'hub-buddy', label: 'Buddy', Icon: Users, ...H('HubBuddy') },
        { key: 'hub-toolkit', label: 'Toolkit', Icon: Wrench, ...H('HubToolkit') },
        { key: 'hub-friday', label: 'Friday check-in', Icon: ClipboardCheck, ...H('HubFriday') },
        roles.placementLead && { key: 'hub-team', label: 'Team view', Icon: BarChart3, ...H('HubTeam') },
      ],
    },
    roles.coach && {
      key: 'for-coaches',
      title: 'For coaches',
      items: [
        { key: 'coach-tools', label: 'Coach tools', Icon: LayoutDashboard, ...H('CoachTools') },
        { key: 'coach-bookings', label: 'Bookings', Icon: CalendarCheck, ...H('CoachBookingsInbox') },
        { key: 'coach-clients', label: 'Clients', Icon: Users, ...H('CoachClients') },
        { key: 'coach-checkins', label: 'Check-ins', Icon: ClipboardCheck, ...H('CoachCheckins') },
        { key: 'coach-packages', label: 'Packages', Icon: Package, ...H('CoachPackages') },
      ],
    },
    roles.partner && {
      key: 'for-partners',
      title: 'For partners',
      items: [
        { key: 'partner-portal', label: 'Partner home', Icon: Store, ...H('PartnerPortalApp') },
        { key: 'partner-codes', label: 'Offer codes', Icon: Percent, ...H('PartnerCodes') },
        { key: 'partner-scan', label: 'Scan a member pass', Icon: ScanLine, ...H('PartnerScan') },
      ],
    },
    roles.door && {
      key: 'at-the-door',
      title: 'At the door',
      items: [
        { key: 'door-scan', label: 'Scan tickets', Icon: ScanLine, ...H('PriorityScan') },
      ],
    },
  ]
  return sections
    .filter(Boolean)
    .map(s => ({ ...s, items: s.items.filter(Boolean) }))
    .filter(s => s.items.length)
}

// Maps the app's user type onto the two shapes of menu.
export function menuAudience(userType) {
  return userType === 'student' ? 'student' : 'other'
}

// Sections ready to draw. Foundation hides while it is switched off.
export function buildMenu(userType, { foundationOpen = true, roles = {} } = {}) {
  return sectionsFor(menuAudience(userType), roles).map(s => ({
    ...s,
    items: s.items.filter(i => foundationOpen || i.key !== 'foundation'),
  }))
}

export function flattenMenu(sections) {
  return sections.flatMap(s => s.items.map(i => ({ ...i, section: s.title })))
}

// Three to start with, as chosen. People add more from the plus tiles.
export const DEFAULT_SHORTCUTS = ['course', 'campus', 'partner-all', 'row-budgeting']
export const MAX_SHORTCUTS = 6

// Menu search reuses the app wide search so every screen can be found.
export function searchMenu(q, flat, limit = 12) {
  const term = String(q || '').trim().toLowerCase()
  if (!term) return { items: [], more: [] }
  const items = flat.filter(i => i.label.toLowerCase().includes(term) || (i.section || '').toLowerCase().includes(term))
  const more = searchApp(q, limit).filter(e => !items.some(i => (e.row && i.row === e.row) || (e.nav && i.nav && i.nav.screen === e.nav.screen && i.nav.tab === e.nav.tab && JSON.stringify(i.nav.params) === JSON.stringify(e.nav.params))))
  return { items, more }
}

export { BLUEPRINT_KEYS }
