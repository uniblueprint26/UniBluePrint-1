/**
 * userTypes — the general "what kind of user is this" concept, shared
 * across the whole app.
 *
 * This is deliberately a small, coarse, four-way split — NOT the same thing
 * as SignUpScreen's more granular `situation` field (in_college, plc,
 * apprenticeship, working, gap_year, recent_grad, prospective, other), which drives institution/trade lookups and the
 * Directory profile line. `user_type` is the general-purpose value other
 * features key off: which Budgeting income categories to show, which copy
 * reads naturally on Home, and how Course Connect frames itself.
 *
 * Stored on profiles.user_type (see the 20260912090000_profiles_user_type_
 * default migration, extended by 20261015120000_profiles_user_type_leaving_
 * cert), default 'student'. Read/write it through useUserType() (see
 * hooks/useUserType.js) rather than querying the profiles table directly.
 *
 * The app is for people aged 18 and over, so there is no secondary school
 * type. An old profile row that still holds 'leaving_cert' is not a valid key
 * any more: AuthContext falls back to the default (student) for it.
 */

export const USER_TYPE_STUDENT      = 'student'
export const USER_TYPE_APPRENTICE   = 'apprentice'
export const USER_TYPE_GAP_YEAR     = 'gap_year'
export const USER_TYPE_WORKER       = 'worker'

export const DEFAULT_USER_TYPE = USER_TYPE_STUDENT

export const USER_TYPES = [
  {
    key:   USER_TYPE_STUDENT,
    label: 'Student',
    sub:   'In college, PLC, or between/applying for study',
  },
  {
    key:   USER_TYPE_APPRENTICE,
    label: 'Apprentice',
    sub:   'On a registered apprenticeship',
  },
  {
    key:   USER_TYPE_GAP_YEAR,
    label: 'Gap Year',
    sub:   'Taking time between study or your next move',
  },
  {
    key:   USER_TYPE_WORKER,
    label: 'Worker (non-student)',
    sub:   'In employment and not currently studying',
  },
]

const VALID_KEYS = new Set(USER_TYPES.map(t => t.key))

export function isValidUserType(key) {
  return VALID_KEYS.has(key)
}

export function userTypeLabel(key) {
  return USER_TYPES.find(t => t.key === key)?.label || USER_TYPES[0].label
}

/**
 * Best-effort default for the five-way user_type based on the more granular
 * `situation` value collected during signup. Used only to pre-select a
 * sensible starting point — the signup step and Settings both let the
 * person override it explicitly.
 */
export function mapSituationToUserType(situation) {
  switch (situation) {
    case 'apprenticeship': return USER_TYPE_APPRENTICE
    case 'gap_year':       return USER_TYPE_GAP_YEAR
    case 'working':
    case 'recent_grad':
    case 'other':          return USER_TYPE_WORKER
    case 'in_college':
    case 'plc':
    case 'prospective':
    default:                return USER_TYPE_STUDENT
  }
}

/**
 * communityWords — how to talk about someone's Campus Connect community without
 * assuming they are at college. The one helper every Campus Connect screen uses.
 *
 *   students               : your campus
 *   apprentices            : your apprentice group
 *   workers                : your industry group
 *   gap year               : your area
 *
 * Returns { isCollege, yours, Yours, onYours, thisOne, boardsLine }:
 *   yours    "your campus"                lower case, mid sentence
 *   Yours    "Your campus"                start of a sentence or a title
 *   onYours  "on your campus"             where someone is or what they share
 *   thisOne  "this campus"                when a short name is not known
 */
export function communityWords(userType) {
  if (userType === USER_TYPE_APPRENTICE) {
    return { isCollege: false, yours: 'your apprentice group', Yours: 'Your apprentice group', onYours: 'in your apprentice group', thisOne: 'this group', place: 'apprentice group' }
  }
  if (userType === USER_TYPE_WORKER) {
    return { isCollege: false, yours: 'your industry group', Yours: 'Your industry group', onYours: 'in your industry group', thisOne: 'this group', place: 'industry group' }
  }
  if (userType === USER_TYPE_GAP_YEAR) {
    // A gap year has no campus, so the community is the area they live in.
    return { isCollege: false, yours: 'your area', Yours: 'Your area', onYours: 'in your area', thisOne: 'this area', place: 'area' }
  }
  return { isCollege: true, yours: 'your campus', Yours: 'Your campus', onYours: 'on your campus', thisOne: 'this campus', place: 'campus' }
}
