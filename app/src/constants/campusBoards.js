/**
 * Campus Connect — board registry.
 *
 * One entry per board. `fields` drives the generic post form
 * (PostFormModal) and `filters` drives the generic filter bar on
 * BoardDetailScreen — field/filter `key`s are the literal Postgres column
 * name on `table`, so a generic insert is just `{ ...values, user_id }`.
 *
 * `special` marks boards whose browse view needs bespoke UI beyond the
 * generic card list (set on BoardDetailScreen): 'accommodation' (Roomy.ie
 * panel), 'clubs' (join button + request-a-society), 'projects' (example
 * confirmation sheet), 'problems' (solutions thread + upvote), 'reviews'
 * (aggregate ratings header), 'suggestions' (upvote), 'ads' (mark sold),
 * 'carpool' (safety-terms gate before posting + a route-shaped card).
 * Every board, special or not, still uses the shared PostFormModal for its
 * post form and the shared campus gate before posting.
 */

import {
  Home, Car, PartyPopper, BookOpen, Search, MessageCircle, Handshake,
  Lightbulb, Puzzle, Link2, Star, MessageSquare, Megaphone, Briefcase,
  Plane, Globe2,
} from 'lucide-react-native'
import { colors } from './theme'

export const FIELD_TYPES = {
  TEXT: 'text',
  TEXTAREA: 'textarea',
  NUMBER: 'number',
  DECIMAL: 'decimal',
  SELECT: 'select',
  MULTISELECT: 'multiselect',
  TOGGLE: 'toggle',
  TAGS: 'tags',
  DATE: 'date',
  PHOTO: 'photo',
  STARS: 'stars',
  // Added for Course Connect (Shared Notes / Past Papers) — PDF or image
  // upload via FileUploader, distinct from PHOTO (image-only, compressed).
  FILE: 'file',
}

// Carpool's "days" field/filter (multi-select chips) and card display both
// need the same fixed week-day list, so it's one shared constant rather
// than three copies.
export const CARPOOL_DAYS = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun']

export function formatCarpoolDays(days) {
  if (!days || days.length === 0) return ''
  if (days.length === 5 && CARPOOL_DAYS.slice(0, 5).every(d => days.includes(d))) return 'Mon to Fri'
  if (days.length === 7) return 'Every day'
  return days.join(', ')
}

const T = FIELD_TYPES

export const CAMPUS_BOARDS = [
  {
    key: 'accommodation',
    title: 'Accommodation',
    Icon: Home,
    color: '#EFF6FF',
    table: 'accommodation_posts',
    special: 'accommodation',
    tagline: 'Rooms, houseshares, and flats to share near you.',
    postCta: 'Post to Accommodation',
    fields: [
      { key: 'post_type', label: 'Post type', type: T.SELECT, required: true, options: ['Looking for room', 'Room available', 'Flat to share'] },
      { key: 'title', label: 'Title', type: T.TEXT, required: true, placeholder: 'e.g. Room near UCD, bills included' },
      { key: 'description', label: 'Description', type: T.TEXTAREA, required: true, placeholder: 'Bedroom size, house rules, who you’re looking for…' },
      { key: 'rent_per_month', label: 'Rent per month (€)', type: T.DECIMAL, placeholder: 'e.g. 600' },
      { key: 'location', label: 'Location', type: T.TEXT, required: true, placeholder: 'e.g. Smithfield, Dublin 7' },
      { key: 'available_from', label: 'Available from', type: T.DATE, placeholder: 'YYYY-MM-DD' },
      { key: 'contact_preference', label: 'Contact preference', type: T.TEXT, required: true, placeholder: 'Email, phone, or in-app chat' },
      { key: 'photo_url', label: 'Photo (optional)', type: T.PHOTO },
    ],
    filters: [
      { key: 'post_type', label: 'Type', type: T.SELECT, options: ['Looking for room', 'Room available', 'Flat to share'] },
      { key: 'location', label: 'Location', type: 'search' },
    ],
    cardTitle: p => p.title,
    cardMeta: p => [p.post_type, p.rent_per_month != null ? `€${p.rent_per_month}/mo` : null, p.location].filter(Boolean),
  },
  {
    key: 'carpool',
    title: 'Ride shares',
    Icon: Car,
    color: colors.successBg,
    table: 'carpool_routes',
    special: 'carpool',
    tagline: 'Match with people on your route and split the cost of your commute.',
    postCta: 'Post a ride',
    // A route can't actually be inserted until the user has accepted the
    // Carpool Safety Terms — enforced at the DB level by a trigger on
    // carpool_routes (see supabase/migrations/20260829150000_carpool_routes.sql).
    // BoardDetailScreen shows that gate before ever opening this form.
    fields: [
      { key: 'from_location', label: 'From', type: T.TEXT, required: true, placeholder: 'e.g. Limerick City' },
      { key: 'to_location', label: 'To', type: T.TEXT, required: true, placeholder: 'e.g. UL Campus' },
      { key: 'stops', label: 'Stops on the way (optional)', type: T.TAGS, placeholder: 'Type a stop and press add' },
      { key: 'days', label: 'Repeats on these days', type: T.MULTISELECT, options: CARPOOL_DAYS },
      { key: 'ride_date', label: 'Or one date (plan ahead)', type: T.DATE, placeholder: 'YYYY-MM-DD' },
      { key: 'departure_time', label: 'Departure time', type: T.TEXT, required: true, placeholder: 'e.g. 8:30am' },
      { key: 'seats_available', label: 'Seats available', type: T.NUMBER, required: true, min: 1, max: 4, default: 1 },
      { key: 'contribution', label: 'Contribution towards fuel/costs', type: T.SELECT, required: true, options: ['Yes', 'No', 'Flexible'], default: 'Flexible' },
      { key: 'contact_preference', label: 'Contact preference', type: T.TEXT, required: true, placeholder: 'Email, phone, or in-app chat' },
      { key: 'notes', label: 'Notes (optional)', type: T.TEXTAREA, placeholder: 'Anything else worth knowing, e.g. splitting fuel cost' },
    ],
    filters: [
      { key: 'route', label: 'Filter by route (e.g. Cork)', type: 'search', matches: (item, fv) => {
        const q = String(fv).toLowerCase()
        return (item.from_location || '').toLowerCase().includes(q) || (item.to_location || '').toLowerCase().includes(q)
      } },
      { key: 'day', label: 'Day', type: T.SELECT, options: CARPOOL_DAYS, matches: (item, fv) => (item.days || []).includes(fv) },
      { key: 'time', label: 'Filter by time (e.g. 8:30am)', type: 'search', matches: (item, fv) => (item.departure_time || '').toLowerCase().includes(String(fv).toLowerCase()) },
    ],
    cardTitle: p => `${p.from_location} → ${p.to_location}`,
    cardMeta: p => [formatCarpoolDays(p.days), `Contribution: ${p.contribution}`, p.departure_time].filter(Boolean),
  },
  {
    key: 'events',
    title: 'Events',
    Icon: PartyPopper,
    color: '#FDF4FF',
    table: 'campus_events',
    tagline: 'Meet-ups, talks, careers fairs, open days, and community events.',
    postCta: 'Post an event',
    fields: [
      { key: 'event_name', label: 'Event name', type: T.TEXT, required: true },
      { key: 'description', label: 'Description', type: T.TEXTAREA, required: true },
      { key: 'event_date', label: 'Date', type: T.DATE, required: true, placeholder: 'YYYY-MM-DD' },
      { key: 'event_time', label: 'Time', type: T.TEXT, required: true, placeholder: 'e.g. 7:00pm' },
      { key: 'location', label: 'Location on campus', type: T.TEXT, required: true },
      { key: 'organiser', label: 'Organiser', type: T.TEXT, required: true, placeholder: 'e.g. Law Society' },
      { key: 'is_ticketed', label: 'Ticketed event', type: T.TOGGLE, offLabel: 'Free entry', onLabel: 'Ticketed' },
      { key: 'ticket_link', label: 'Ticket link', type: T.TEXT, placeholder: 'https://...', showIf: v => !!v.is_ticketed },
    ],
    filters: [
      { key: 'is_ticketed', label: 'Free / Ticketed', type: T.SELECT, options: ['Free', 'Ticketed'] },
      { key: 'organiser', label: 'Organiser / society', type: 'search' },
    ],
    cardTitle: p => p.event_name,
    cardMeta: p => [`${p.event_date ?? ''} · ${p.event_time ?? ''}`, p.location, p.is_ticketed ? 'Ticketed' : 'Free'].filter(Boolean),
  },
  {
    key: 'study-groups',
    title: 'Study groups',
    Icon: BookOpen,
    color: '#F0F9FF',
    table: 'study_groups',
    tagline: 'Find or form a study group by module, level, or subject.',
    postCta: 'Post a Study Group',
    fields: [
      { key: 'subject', label: 'Subject / module', type: T.TEXT, required: true, placeholder: 'e.g. FIN301' },
      { key: 'year_of_study', label: 'Year of study', type: T.SELECT, required: true, options: ['1st year', '2nd year', '3rd year', '4th year', 'Postgrad'] },
      { key: 'format', label: 'Format', type: T.SELECT, required: true, options: ['In person', 'Online', 'Hybrid'] },
      { key: 'frequency', label: 'Frequency', type: T.TEXT, required: true, placeholder: 'e.g. Weekly, Thursdays' },
      { key: 'max_group_size', label: 'Max group size', type: T.NUMBER, required: true, min: 2, max: 50, default: 6 },
      { key: 'contact_method', label: 'Contact method', type: T.TEXT, required: true },
    ],
    filters: [
      { key: 'subject', label: 'Subject', type: 'search' },
      { key: 'year_of_study', label: 'Year', type: T.SELECT, options: ['1st year', '2nd year', '3rd year', '4th year', 'Postgrad'] },
      { key: 'format', label: 'Format', type: T.SELECT, options: ['In person', 'Online', 'Hybrid'] },
    ],
    cardTitle: p => p.subject,
    cardMeta: p => [p.year_of_study, p.format, p.frequency].filter(Boolean),
  },
  {
    key: 'lost-found',
    title: 'Lost and found',
    Icon: Search,
    color: '#FFF7ED',
    table: 'lost_found_posts',
    tagline: 'Report a lost item, or hand something found back to its owner.',
    postCta: 'Report an item',
    fields: [
      { key: 'status', label: 'Found or lost?', type: T.SELECT, required: true, options: ['Found', 'Lost'] },
      { key: 'item_description', label: 'Item description', type: T.TEXTAREA, required: true, placeholder: 'Colour, brand, any distinguishing details…' },
      { key: 'location', label: 'Location found / last seen', type: T.TEXT, required: true },
      { key: 'date_occurred', label: 'Date', type: T.DATE, placeholder: 'YYYY-MM-DD' },
      { key: 'contact_method', label: 'Contact method', type: T.TEXT, required: true },
      { key: 'photo_url', label: 'Photo (optional)', type: T.PHOTO },
    ],
    filters: [
      { key: 'status', label: 'Found / Lost', type: T.SELECT, options: ['Found', 'Lost'] },
    ],
    cardTitle: p => p.item_description,
    cardMeta: p => [p.status, p.location, p.date_occurred].filter(Boolean),
  },
  {
    key: 'conversations',
    title: 'Conversations',
    Icon: MessageCircle,
    color: '#FDF4FF',
    table: 'campus_conversations',
    tagline: 'Open discussion, whatever your community wants to talk about.',
    postCta: 'Start a Conversation',
    fields: [
      { key: 'title', label: 'Title (optional)', type: T.TEXT },
      { key: 'body', label: 'What’s on your mind?', type: T.TEXTAREA, required: true },
      { key: 'anonymous', label: 'Post anonymously', type: T.TOGGLE },
    ],
    filters: [],
    cardTitle: p => p.title || null,
    cardMeta: () => [],
    cardBody: p => p.body,
  },
  {
    key: 'clubs',
    title: 'Clubs and societies',
    Icon: Handshake,
    color: colors.successBg,
    table: 'clubs_societies',
    special: 'clubs',
    tagline: 'Find and join clubs, societies, and groups near you.',
    postCta: 'Request a New Society',
    // Fields used only for the "request a new society" flow — a request
    // inserts into the same table with status = 'requested'.
    fields: [
      { key: 'name', label: 'Society name', type: T.TEXT, required: true },
      { key: 'category', label: 'Category', type: T.TEXT, required: true, placeholder: 'e.g. Sports, Arts & Culture' },
      { key: 'description', label: 'Description', type: T.TEXTAREA, required: true },
      { key: 'contact', label: 'Contact (optional)', type: T.TEXT },
    ],
    filters: [
      { key: 'category', label: 'Category', type: 'search' },
    ],
  },
  {
    key: 'projects',
    title: 'Project collaboration',
    Icon: Lightbulb,
    color: '#FDF4FF',
    table: 'project_collaborations',
    special: 'projects',
    tagline: 'Find teammates for projects and side projects.',
    postCta: 'Post a Project',
    fields: [
      { key: 'project_type', label: 'Project type', type: T.SELECT, required: true, options: ['Academic / Coursework', 'Personal / Side Project', 'Startup', 'Competition / Hackathon', 'Research'] },
      { key: 'title', label: 'Project title', type: T.TEXT, required: true },
      { key: 'description', label: 'Description', type: T.TEXTAREA, required: true },
      { key: 'skills_needed', label: 'Skills needed', type: T.TAGS, placeholder: 'Type a skill and press add' },
      { key: 'timeline', label: 'Timeline', type: T.TEXT, required: true, placeholder: 'e.g. One semester' },
      { key: 'collaborators_needed', label: 'Collaborators needed', type: T.NUMBER, required: true, min: 1, max: 50, default: 1 },
      { key: 'contact_method', label: 'Contact method', type: T.TEXT, required: true },
    ],
    filters: [
      { key: 'project_type', label: 'Type', type: T.SELECT, options: ['Academic / Coursework', 'Personal / Side Project', 'Startup', 'Competition / Hackathon', 'Research'] },
      { key: 'skills_needed', label: 'Skill', type: 'search' },
    ],
    cardTitle: p => p.title,
    cardMeta: p => [p.timeline, `${p.collaborators_needed} spot${p.collaborators_needed !== 1 ? 's' : ''} needed`].filter(Boolean),
  },
  {
    key: 'problems',
    title: 'Problems and solutions',
    Icon: Puzzle,
    color: colors.warningBg,
    table: 'problems_posts',
    special: 'problems',
    tagline: 'Ask for help, and share solutions with your community.',
    postCta: 'Post a Problem',
    fields: [
      { key: 'description', label: 'Describe the problem', type: T.TEXTAREA, required: true },
      { key: 'category', label: 'Category', type: T.SELECT, required: true, options: ['Campus facilities', 'Academic', 'Housing', 'Transport', 'Other'] },
      { key: 'anonymous', label: 'Post anonymously', type: T.TOGGLE },
    ],
    filters: [
      { key: 'category', label: 'Category', type: T.SELECT, options: ['Campus facilities', 'Academic', 'Housing', 'Transport', 'Other'] },
    ],
    cardMeta: p => [p.category].filter(Boolean),
    cardBody: p => p.description,
  },
  {
    key: 'subscriptions',
    title: 'Shared Subscriptions',
    Icon: Link2,
    color: '#F0F9FF',
    table: 'shared_subscriptions',
    tagline: 'Split the cost of streaming, software, and other subscriptions.',
    postCta: 'Post a Subscription',
    fields: [
      { key: 'service_name', label: 'Service name', type: T.TEXT, required: true, placeholder: 'e.g. Spotify Family' },
      { key: 'spots_available', label: 'Spots available', type: T.NUMBER, required: true, min: 1, max: 20, default: 1 },
      { key: 'cost_per_person', label: 'Cost per person / month (€)', type: T.DECIMAL, required: true },
      { key: 'contact_method', label: 'Contact method', type: T.TEXT, required: true },
    ],
    filters: [
      { key: 'service_name', label: 'Service', type: 'search' },
    ],
    cardTitle: p => p.service_name,
    cardMeta: p => [`${p.spots_available} spot${p.spots_available !== 1 ? 's' : ''} left`, `€${p.cost_per_person}/mo each`].filter(Boolean),
  },
  {
    key: 'reviews',
    title: 'College Reviews',
    Icon: Star,
    color: colors.successBg,
    table: 'college_reviews',
    special: 'reviews',
    tagline: 'Honest reviews of courses, modules, and college life.',
    postCta: 'Write a Review',
    fields: [
      { key: 'overall_rating', label: 'Overall rating', type: T.STARS, required: true },
      { key: 'teaching_quality', label: 'Teaching Quality', type: T.STARS, required: true },
      { key: 'campus_facilities', label: 'Campus Facilities', type: T.STARS, required: true },
      { key: 'student_support', label: 'Student Support', type: T.STARS, required: true },
      { key: 'social_life', label: 'Social Life', type: T.STARS, required: true },
      { key: 'value_for_money', label: 'Value for Money', type: T.STARS, required: true },
      { key: 'review_text', label: 'Written review', type: T.TEXTAREA, required: true },
      { key: 'anonymous', label: 'Post anonymously', type: T.TOGGLE },
    ],
    filters: [],
  },
  {
    key: 'suggestions',
    title: 'Suggestions',
    Icon: MessageSquare,
    color: '#FDF4FF',
    table: 'campus_suggestions',
    special: 'suggestions',
    tagline: 'Suggest improvements and ideas for your community.',
    postCta: 'Post a Suggestion',
    fields: [
      { key: 'title', label: 'Title', type: T.TEXT, required: true },
      { key: 'description', label: 'Description', type: T.TEXTAREA, required: true },
      { key: 'category', label: 'Category', type: T.SELECT, required: true, options: ['Facilities', 'Events', 'Services', 'Academic', 'Other'] },
      { key: 'anonymous', label: 'Post anonymously', type: T.TOGGLE },
    ],
    filters: [
      { key: 'category', label: 'Category', type: T.SELECT, options: ['Facilities', 'Events', 'Services', 'Academic', 'Other'] },
    ],
    cardTitle: p => p.title,
    cardBody: p => p.description,
  },
  {
    key: 'ads',
    title: 'Community Ads',
    Icon: Megaphone,
    color: '#F5F0E8',
    table: 'student_ads',
    special: 'ads',
    tagline: 'Buy, sell, offer a service, or advertise to your community.',
    postCta: 'Post a Community Ad',
    fields: [
      { key: 'ad_type', label: 'Ad type', type: T.SELECT, required: true, options: ['Service offered', 'Item for sale', 'Item wanted', 'Tutoring', 'Other'] },
      { key: 'title', label: 'Title', type: T.TEXT, required: true },
      { key: 'description', label: 'Description', type: T.TEXTAREA, required: true },
      { key: 'price', label: 'Price (€, if applicable)', type: T.DECIMAL },
      { key: 'contact_method', label: 'Contact method', type: T.TEXT, required: true },
      { key: 'photo_url', label: 'Photo (optional)', type: T.PHOTO },
    ],
    filters: [
      { key: 'ad_type', label: 'Type', type: T.SELECT, options: ['Service offered', 'Item for sale', 'Item wanted', 'Tutoring', 'Other'] },
    ],
    cardTitle: p => p.title,
    cardMeta: p => [p.ad_type, p.price != null ? `€${p.price}` : null].filter(Boolean),
  },
  {
    key: 'opportunities',
    title: 'Opportunities',
    Icon: Briefcase,
    color: colors.warningBg,
    table: 'opportunities',
    tagline: 'Internships, part-time jobs, volunteering, and more.',
    postCta: 'Post an Opportunity',
    fields: [
      { key: 'opportunity_type', label: 'Opportunity type', type: T.SELECT, required: true, options: ['Internship', 'Part-time job', 'Volunteer', 'Competition', 'Grant', 'Other'] },
      { key: 'title', label: 'Title', type: T.TEXT, required: true },
      { key: 'organisation', label: 'Organisation', type: T.TEXT, required: true },
      { key: 'description', label: 'Description', type: T.TEXTAREA, required: true },
      { key: 'link', label: 'Link', type: T.TEXT, placeholder: 'https://...' },
      { key: 'deadline', label: 'Deadline (if applicable)', type: T.DATE, placeholder: 'YYYY-MM-DD' },
    ],
    filters: [
      { key: 'opportunity_type', label: 'Type', type: T.SELECT, options: ['Internship', 'Part-time job', 'Volunteer', 'Competition', 'Grant', 'Other'] },
    ],
    cardTitle: p => p.title,
    cardMeta: p => [p.opportunity_type, p.organisation, p.deadline ? `Deadline ${p.deadline}` : null].filter(Boolean),
  },
  // Not live yet — `coming: true` marks a board as "Coming Soon" with no
  // attached date (intentional: it should read as "something's coming",
  // not a promised deadline). No `table`/`fields`/`filters` because there's
  // nothing to post or browse yet. The Campus Connect board grid and the
  // "Post to Board" picker both key off this flag to disable the tile
  // instead of navigating into BoardDetailScreen.
  {
    key: 'erasmus',
    title: 'Erasmus',
    Icon: Plane,
    color: colors.infoBg,
    tagline: 'Study abroad and exchange. Swap notes with other Erasmus students and find your community before and during your semester away.',
    coming: true,
  },
  {
    key: 'international-students',
    title: 'Life as an International Student',
    Icon: Globe2,
    color: colors.infoBg,
    tagline: 'For international students navigating college life in Ireland: settling in, visas, culture, and finding your people.',
    coming: true,
  },
]

export function getBoard(key) {
  return CAMPUS_BOARDS.find(b => b.key === key) || null
}

// Tables whose `anonymous` toggle is enforced at the database level (see
// migration 20260926090000_anonymous_board_posts_lockdown.sql, not yet
// applied). Direct `select` on these base tables now only returns your own
// rows — RLS was tightened from "any signed-in user, every row" to
// "owner only" — so browsing the board goes through a SECURITY DEFINER RPC
// instead, which returns every row but nulls `user_id`/`poster_name` for
// any row that is anonymous and isn't yours. `college_reviews` is reused by
// both Campus Connect's own "reviews" board and Course Connect's
// "course-reviews" board, so this is keyed by table name, not board key.
const ANONYMIZED_BOARD_FEED_RPC = {
  campus_conversations: 'get_campus_conversations_feed',
  problems_posts: 'get_problems_posts_feed',
  college_reviews: 'get_college_reviews_feed',
  campus_suggestions: 'get_campus_suggestions_feed',
}

// Reads a board's rows the right way for that table: through the masking
// RPC for the 4 anonymous-capable tables above, or a plain ordered select
// for everything else. Always returns `{ data, error }`, like a normal
// supabase-js query.
// Only the newest rows are read. A board used to load every row it had ever had and draw them all,
// which grows without end as the community does. All four feeds are already newest first.
export const BOARD_ROW_LIMIT = 100

// rowFilter is optional: { column: value } pairs for a board that shares a table with others
// (the community boards, which all live in community_posts and differ by board_key).
export async function readBoardRows(supabase, table, rowFilter) {
  const rpcName = ANONYMIZED_BOARD_FEED_RPC[table]
  if (rpcName) return supabase.rpc(rpcName).limit(BOARD_ROW_LIMIT)
  let q = supabase.from(table).select('*')
  Object.entries(rowFilter || {}).forEach(([col, val]) => { q = q.eq(col, val) })
  return q.order('created_at', { ascending: false }).limit(BOARD_ROW_LIMIT)
}
