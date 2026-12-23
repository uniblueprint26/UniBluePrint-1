import { Dimensions } from 'react-native'
import Reanimated, { useSharedValue } from 'react-native-reanimated'
import { Tag, Star, MapPin, Users, Wallet, Newspaper, Award, Heart, BookOpen, Building2, GraduationCap, Sparkles, ShoppingBag } from 'lucide-react-native'

export function shade(hex, percent) {
  const num = parseInt(hex.replace('#', ''), 16)
  const amt = Math.round(2.55 * percent)
  const r = Math.max(0, Math.min(255, (num >> 16) + amt))
  const g = Math.max(0, Math.min(255, ((num >> 8) & 0x00ff) + amt))
  const b = Math.max(0, Math.min(255, (num & 0x0000ff) + amt))
  return `#${(0x1000000 + r * 0x10000 + g * 0x100 + b).toString(16).slice(1)}`
}

// ── Foundation Focus rotation — real Foundation services, real advice
// adapted from the corresponding website blog post. Two per issue, rotated
// by issue number so the page changes without anyone maintaining it weekly.
export const FOUNDATION_TOPICS = [
  {
    service: 'CV Optimisation',
    tip: 'Unless you have five or more years of relevant experience, keep your CV to a single page. Recruiters are not looking for your life story, they are looking for evidence you can do the job. Tailor it every time: mirror the language in the job description, since Applicant Tracking Systems scan for keyword matches before a human ever reads it.',
  },
  {
    service: 'LinkedIn Optimisation',
    tip: 'Your headline is not just your job title, it is the one line that shows up in search results and under your name everywhere on the platform. Use it to say what you offer, not just what you do now: "Business | Marketing & data analytics | Open to work" tells a recruiter immediately whether to click through.',
  },
  {
    service: 'Interview Preparation',
    tip: 'The strongest interview answers use the STAR structure: Situation, Task, Action, Result. Prepare three or four real examples from your work, societies, or coursework in advance, so you\'re adapting a ready answer under pressure rather than building one from scratch.',
  },
]

// Read once at start up. On a cold start the window can report 0 for a moment, which made every page
// invisible and the page count NaN, so fall back to the screen width and then a phone sized default.
export const SCREEN_W = Dimensions.get('window').width || Dimensions.get('screen').width || 390

// The true page turn needs reanimated. If it is missing, the hinge and fade runs.
// Only pages this close to the open one are mounted (the issue can be about 100 pages).
export const NEAR = 2

export const TURN_OK = typeof Reanimated?.View !== 'undefined' && typeof useSharedValue === 'function'

// ── Small shared bits ───────────────────────────────────────────────────────

export function parsePipe(line) {
  return (line || '').split('|').map(s => s.trim())
}

// ── Page content ──────────────────────────────────────────────────────────

// An editorial slot only gets a page when the issue has something for it.
// Before this, an empty slot showed an "nothing published yet" note.
export const hasLines = v => Array.isArray(v?.lines) && v.lines.some(l => typeof l === 'string' && l.trim())

export const lineCount = v => (Array.isArray(v?.lines) ? v.lines.filter(l => typeof l === 'string' && l.trim()).length : 0)

export const hasText = v => typeof v === 'string' && v.trim().length > 0

// A short title for a page, for the saved pages list and for sharing.
const STANDARD_TITLES = {
  contents: "What's inside", 'deals-1': 'Deals & Discounts', 'deals-2': 'More deals', 'deal-room': 'The Deal Room',
  'coach-1': 'Coach Spotlight', 'coach-2': 'Coach Spotlight', 'foundation-1': 'Foundation Focus', 'foundation-2': 'Foundation Focus',
  'campus-events-1': 'Campus Connect', 'campus-events-2': 'More events', 'off-campus': "What's on around Ireland",
  'student-spotlight-grid': 'Student Spotlight', 'student-spotlight-featured': 'Student story', 'campus-guide': 'Campus Guide',
  'lifestyle-edit': 'The Lifestyle Edit', blog: 'From the blog', marketplace: 'The Marketplace', team: 'Meet the Team',
  'money-moves': 'Money Moves', 'coach-board': 'The Coach Board', 'ubp-board-week-ahead': 'The UBP Board', 'ad-board': 'The Ad Board',
  'blueprint-feature': 'Blueprint feature', 'founders-note': "Founders' note", closing: "That's a wrap", cover: 'Cover',
}
export function pageTitleOf(page) {
  if (!page) return ''
  if (page.type === 'blocks') {
    const p = page.page || {}
    const head = (p.blocks || []).find(b => b.type === 'headline' || b.type === 'subhead')
    return p.title || p.toc || (head && head.text) || 'Page'
  }
  if (page.type === 'cover-v2') return (page.cover && page.cover.title && page.cover.title.replace(/\n/g, ' ')) || 'Cover'
  if (page.type === 'wrapped') return (page.w && (page.w.heading || page.w.kicker)) || 'Page'
  return STANDARD_TITLES[page.type] || 'Page'
}

// A stable id for a page, used for page views, saved pages and polls.
export function pageIdOf(page, index) {
  if (page && page.id) return String(page.id)
  if (page && page.type === 'wrapped') return `w${page.n}`
  return page && page.type ? String(page.type) : `i${index}`
}

export function buildPages(foundationOpen, content = {}, wrapped = null) {
  const c = content || {}
  const ss = c.student_spotlight || {}
  const hasWrapped = !!(wrapped && wrapped.pages && wrapped.pages.length)

  const wrappedPages = hasWrapped
    ? wrapped.pages.map((w, n) => ({ type: 'wrapped', w, n, section: wrapped.sections.find(sec => sec.key === w.section) || null }))
    : []

  const all = [
    { type: hasWrapped ? 'wrapped-cover' : 'cover' },
    { type: 'contents', entries: [] },
    ...wrappedPages,
    { type: 'deals-1' }, { type: 'deals-2' }, { type: 'deal-room' },
    { type: 'coach-1' }, { type: 'coach-2' },
    { type: 'foundation-1' }, { type: 'foundation-2' },
    ...(hasLines(c.campus_events) ? [{ type: 'campus-events-1' }] : []),
    ...(lineCount(c.campus_events) >= 2 ? [{ type: 'campus-events-2' }] : []),
    ...(hasLines(c.campus_events) ? [{ type: 'off-campus' }] : []),
    ...(hasLines(ss) ? [{ type: 'student-spotlight-grid' }] : []),
    ...(hasText(ss.featuredName) ? [{ type: 'student-spotlight-featured' }] : []),
    ...(hasText(c.campus_guide?.title) ? [{ type: 'campus-guide' }] : []),
    { type: 'lifestyle-edit' },
    { type: 'blog' },
    { type: 'marketplace' },
    ...(hasText(c.team?.name) ? [{ type: 'team' }] : []),
    ...(hasText(c.money_moves?.tip) ? [{ type: 'money-moves' }] : []),
    ...(hasLines(c.coach_board) ? [{ type: 'coach-board' }] : []),
    ...(hasLines(c.ubp_board) || hasLines(c.week_ahead) ? [{ type: 'ubp-board-week-ahead' }] : []),
    { type: 'ad-board' },
    ...(hasText(c.blueprint_feature?.title) ? [{ type: 'blueprint-feature' }] : []),
    ...(hasText(c.founders_note?.body) ? [{ type: 'founders-note' }] : []),
    { type: 'closing' },
  ]
  // The two Foundation pages are left out while Foundation is closed on iOS and Android.
  const pages = foundationOpen ? all : all.filter(p => !p.type.startsWith('foundation-'))
  const toc = pages[1]
  const idx = t => pages.findIndex(p => p.type === t)
  const has = t => idx(t) !== -1

  // Wrapped sections first (each jumps to its first page), then the standard entries.
  if (hasWrapped) {
    wrapped.sections.forEach(sec => {
      const at = pages.findIndex(p => p.type === 'wrapped' && p.w.section === sec.key)
      if (at !== -1) toc.entries.push({ label: sec.title, page: at, accent: sec.accent })
    })
  }
  const std = [
    { label: 'Deals & Discounts', Icon: Star,          t: 'deals-1' },
    { label: 'Coach Spotlights',  Icon: GraduationCap,  t: 'coach-1' },
    { label: 'Foundation Focus',  Icon: Award,          t: 'foundation-1' },
    { label: 'Campus Connect',    Icon: Building2,      t: 'campus-events-1' },
    { label: 'Student Spotlight', Icon: Newspaper,      t: 'student-spotlight-grid' },
    { label: 'Campus Guide',      Icon: MapPin,         t: 'campus-guide' },
    { label: 'Lifestyle Edit',    Icon: Sparkles,       t: 'lifestyle-edit' },
    { label: 'Blog',              Icon: BookOpen,       t: 'blog' },
    { label: 'Marketplace',       Icon: ShoppingBag,    t: 'marketplace' },
    { label: 'UBP Team',          Icon: Users,          t: 'team' },
    { label: 'Money Moves',       Icon: Wallet,         t: 'money-moves' },
    { label: 'Coach Board',       Icon: Heart,          t: 'coach-board' },
    { label: 'Ad Board',          Icon: Tag,            t: 'ad-board' },
  ]
  std.forEach(e => { if (has(e.t)) toc.entries.push({ label: e.label, Icon: e.Icon, page: idx(e.t) }) })
  return pages
}

// ── Main Screen ───────────────────────────────────────────────────────────────

