import { Building2, Calculator, Compass, Globe, Heart, FileText, TrendingUp, LayoutGrid, Tag } from 'lucide-react-native'

// How many posts a single feed page fetches — both the first load and every
// onEndReached page after it. Real pagination via fetchFeedPage's `before`
// cursor: when a page comes back shorter than this, there's nothing older
// left and the list stops asking, showing a calm "you're all caught up"
// footer instead of ever fabricating more content.
export const FEED_PAGE_SIZE = 20

// ── Constants ────────────────────────────────────────────────────────────────

// Sidebar nav items — same 8 destinations as before (plus Dashboard),
// grouped into sections (a hairline divider + a tiny group label between
// each) instead of one flat list.
export const NAV_GROUPS = [
  {
    label: null, // Dashboard sits alone, above the first divider
    items: [
      { key: 'dashboard', label: 'Dashboard', Icon: LayoutGrid, action: 'home' },
    ],
  },
  {
    label: 'Blueprints',
    items: [
      { key: 'foundation', label: 'Foundation\nBlueprint', Icon: FileText,   action: 'foundation' },
      { key: 'elevation',  label: 'Elevation\nBlueprint',  Icon: TrendingUp, action: 'elevation'  },
      { key: 'lifestyle',  label: 'Lifestyle\nBlueprint',  Icon: Heart,      action: 'lifestyle'  },
    ],
  },
  {
    label: 'Connect',
    items: [
      { key: 'campus', label: 'Campus\nConnect', Icon: Building2, action: 'campus_connect' },
      { key: 'course', label: 'Course\nConnect', Icon: Globe,     action: 'course_connect' },
    ],
  },
  {
    label: 'Tools',
    items: [
      { key: 'compass',   label: 'Compass',   Icon: Compass,    action: 'compass'   },
      { key: 'budgeting', label: 'Budgeting', Icon: Calculator, action: 'budgeting' },
      { key: 'adboard',   label: 'Ad Board',  Icon: Tag,  action: 'tab', tabName: 'AdBoard' },
    ],
  },
]

// Flattened — handleNav and anything else that looked items up by key still
// works unchanged against this.
export const NAV_ITEMS = NAV_GROUPS.flatMap(g => g.items)

// ── Helpers ──────────────────────────────────────────────────────────────────

export function getFirstName(displayName) {
  if (!displayName) return 'there'
  return displayName.split(' ')[0]
}

// "Mon 16 Nov" — eyebrow date for Today's Digest (Irish day-month order).
export function formatEyebrowDate(d = new Date()) {
  const day   = d.toLocaleDateString('en-IE', { weekday: 'short' })
  const month = d.toLocaleDateString('en-IE', { month: 'short' })
  return `${day} ${d.getDate()} ${month}`
}

export function isSameLocalDay(dateStr, ref = new Date()) {
  const d = new Date(dateStr)
  return d.getFullYear() === ref.getFullYear()
    && d.getMonth() === ref.getMonth()
    && d.getDate() === ref.getDate()
}

// ── Home Screen ──────────────────────────────────────────────────────────────

