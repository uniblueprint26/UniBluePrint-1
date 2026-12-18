import { Dumbbell, Wallet, Briefcase, Home, Rocket, Smile, Trophy } from 'lucide-react-native'

// Goal spaces on Course Connect. Everyone on Course Connect is on the same course
// of life, so these are shared goals, never subjects, degrees or modules.
//
// Each space is a view of the Course Connect Boards (table course_boards_posts),
// keyed by its title in the free text `course` column. So no new table is needed.
// The space opens Boards filtered to its title, and a new post starts with that title.
//
// `note` is plain information shown at the top of a space. Information only.

export const GOAL_SPACES = [
  { key: 'fit', title: 'Getting fit', sub: 'Training, food and habits', Icon: Dumbbell },
  { key: 'money', title: 'Money', sub: 'Budgets, saving and tax', Icon: Wallet, note: 'Information only, not financial advice. Free help: MABS on 0818 07 2000.' },
  { key: 'job', title: 'First job', sub: 'CVs, interviews and offers', Icon: Briefcase },
  { key: 'move', title: 'Moving out', sub: 'Renting, bills and settling in', Icon: Home },
  { key: 'start', title: 'Starting something', sub: 'Ideas, side projects and firsts', Icon: Rocket },
  {
    key: 'mind',
    title: 'Mind and wellbeing',
    sub: 'Look after yourself and each other',
    Icon: Smile,
    note: 'Information only, not medical advice. Samaritans: 116 123. Pieta: 1800 247 247. Crisis Text Line: text Hello to 50808. In an emergency call 999 or 112.',
  },
  { key: 'wins', title: 'Wins', sub: 'Share a win, big or small', Icon: Trophy },
]

// What to show first under "For you right now", by profiles.user_type.
// Anything else (not set, still loading) gets the student order.
const RIGHT_NOW_KEYS = {
  student: ['job', 'money', 'move', 'mind'],
  apprentice: ['job', 'money', 'fit', 'mind'],
  worker: ['money', 'start', 'move', 'mind'],
  gap_year: ['job', 'start', 'money', 'mind'],
}

export function rightNowFor(userType) {
  const keys = RIGHT_NOW_KEYS[userType] || RIGHT_NOW_KEYS.student
  return keys.map(k => GOAL_SPACES.find(g => g.key === k)).filter(Boolean)
}

// Route params that open a goal space: the Boards list filtered to it, a post form
// that starts on it, and its note.
export function goalSpaceParams(space) {
  return {
    boardKey: 'course-boards',
    registry: 'course',
    presetFilter: { course: space.title },
    presetValues: { course: space.title },
    ...(space.note ? { note: space.note } : {}),
  }
}
