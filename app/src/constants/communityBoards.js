/**
 * Community boards: the boards made for apprentices, workers and a gap year in
 * Campus Connect. Students keep the college boards in campusBoards.js.
 *
 * All of them share ONE table, public.community_posts (see the migration
 * 20261218000300_community_boards.sql, held until Apple approves). A board is one value
 * of its board_key column. `rowFilter` reads only that board and `fixedValues` stamps
 * board_key on every new post, so a board needs no table of its own.
 *
 * Reading is limited to your own community by the database: a post is visible to people
 * with the same campus community (college, training provider or industry).
 *
 * Every board is hidden until the switch community_boards_enabled is on, and each one
 * shows only for the member types in `onlyFor`.
 *
 * Plain wording: nothing here assumes the member is at college.
 */
import {
  Wrench, Route, HardHat, Award, UserCheck, Home, ArrowLeftRight, Scale, TrendingUp,
  CalendarDays, KeyRound, Lightbulb, Compass, Plane, Hammer, Handshake, Map as MapIcon,
} from 'lucide-react-native'
import { FIELD_TYPES } from './campusBoards'

const T = FIELD_TYPES

function board({ key, title, Icon, onlyFor, tagline, postCta, titleLabel, titlePh, bodyLabel, bodyPh, placeLabel, placePh, note, sub }) {
  return {
    key,
    title,
    Icon,
    table: 'community_posts',
    community: true,
    flag: 'community_boards_enabled',
    onlyFor,
    rowFilter: { board_key: key },
    fixedValues: { board_key: key },
    tagline,
    sub,
    postCta,
    note,
    fields: [
      { key: 'title', label: titleLabel || 'Title', type: T.TEXT, required: true, placeholder: titlePh },
      { key: 'body', label: bodyLabel || 'Post', type: T.TEXTAREA, required: true, placeholder: bodyPh || 'Say a little more.' },
      { key: 'place', label: placeLabel || 'Where (optional)', type: T.TEXT, placeholder: placePh || 'For example, Cork or Dublin 8' },
    ],
    filters: [{ key: 'place', label: 'Where', type: 'search' }],
    cardTitle: p => p.title,
    cardMeta: p => [p.place].filter(Boolean),
    cardBody: p => p.body,
  }
}

const APPRENTICE = ['apprentice']
const WORKER = ['worker']
const GAP = ['gap_year']

export const COMMUNITY_BOARDS = [
  // Apprentices
  board({ key: 'tools-kit', title: 'Tools and kit swaps', Icon: Wrench, onlyFor: APPRENTICE, sub: 'Swap, sell and lend', tagline: 'Swap, sell or lend tools and kit with people in your trade.', postCta: 'Post to Tools and kit', titlePh: 'For example, Spare set of hex keys', bodyPh: 'What it is, its condition and what you would like.' }),
  board({ key: 'block-release', title: 'Block release and travel', Icon: Route, onlyFor: APPRENTICE, sub: 'Travel and digs for block release', tagline: 'Share lifts and places to stay for block release.', postCta: 'Post to Block release', titlePh: 'For example, Lift to Waterford, block 2', bodyPh: 'Dates, where from and where to.' }),
  board({ key: 'on-the-job', title: 'On the job', Icon: HardHat, onlyFor: APPRENTICE, sub: 'Ask and share on site', tagline: 'Questions, tips and stories from the job.', postCta: 'Post to On the job', titlePh: 'For example, How do you keep a clean cut on laminate?', bodyPh: 'Share what you know or ask what you are stuck on.' }),
  board({ key: 'exams-certs', title: 'Exams and certifications', Icon: Award, onlyFor: APPRENTICE, sub: 'Assessments and tickets', tagline: 'Help with phase assessments, tickets and certificates.', postCta: 'Post to Exams and certifications', titlePh: 'For example, Safe Pass refresher tips', bodyPh: 'What you need to pass, or what helped you.' }),
  board({ key: 'trade-mentors', title: 'Trade mentors', Icon: UserCheck, onlyFor: APPRENTICE, sub: 'Ask someone further on', tagline: 'Find someone further on in your trade, or offer to mentor.', postCta: 'Post to Trade mentors', titlePh: 'For example, Qualified plumber happy to answer questions', bodyPh: 'What you want to learn, or what you can offer.' }),
  board({ key: 'housing-training', title: 'Housing near training', Icon: Home, onlyFor: APPRENTICE, sub: 'Places to stay near your centre', tagline: 'Rooms and digs near your training centre or work.', postCta: 'Post to Housing', titlePh: 'For example, Room near the training centre', bodyPh: 'Dates, price and who you are looking for.' }),

  // Workers
  board({ key: 'shift-swaps', title: 'Shift and commute swaps', Icon: ArrowLeftRight, onlyFor: WORKER, sub: 'Swap shifts and share lifts', tagline: 'Swap shifts or share a commute with people in your industry.', postCta: 'Post a swap', titlePh: 'For example, Can swap Saturday for Sunday', bodyPh: 'Days, times and where you travel.' }),
  board({ key: 'workplace-rights', title: 'Workplace rights', Icon: Scale, onlyFor: WORKER, sub: 'Plain information', tagline: 'Plain information about your rights at work, and where to get help.', postCta: 'Post to Workplace rights', note: 'Information only, not legal advice. For help with a problem at work contact the Workplace Relations Commission at workplacerelations.ie.', titlePh: 'For example, How do holiday entitlements work?', bodyPh: 'Ask what you want to know, or share what you learned.' }),
  board({ key: 'next-move', title: 'Next move', Icon: TrendingUp, onlyFor: WORKER, sub: 'Careers and changes', tagline: 'Ideas and support for your next step at work.', postCta: 'Post to Next move', titlePh: 'For example, Moving from retail into IT support', bodyPh: 'What you are weighing up, or what worked for you.' }),
  board({ key: 'industry-meetups', title: 'Industry meet-ups', Icon: CalendarDays, onlyFor: WORKER, sub: 'Meet people in your industry', tagline: 'Meet-ups, talks and networking in your industry.', postCta: 'Post a meet-up', titlePh: 'For example, Hospitality meet-up, Galway', bodyPh: 'When, where and who is it for.' }),
  board({ key: 'renting', title: 'Renting', Icon: KeyRound, onlyFor: WORKER, sub: 'Rooms, flats and tips', tagline: 'Rooms, flats and tips for renting near work.', postCta: 'Post to Renting', titlePh: 'For example, Room in Cork city, bills in', bodyPh: 'Dates, price and who you are looking for.' }),
  board({ key: 'side-projects', title: 'Side projects', Icon: Lightbulb, onlyFor: WORKER, sub: 'Build something on the side', tagline: 'Find people for something you are building outside work.', postCta: 'Post a project', titlePh: 'For example, Looking for a designer for a small app', bodyPh: 'What it is, what you need and how much time it takes.' }),

  // Gap year
  board({ key: 'next-step', title: 'Next step ideas', Icon: Compass, onlyFor: GAP, sub: 'Directions you could take', tagline: 'Different directions you can take, and how to get started.', postCta: 'Post to Next step', titlePh: 'For example, Thinking about an apprenticeship', bodyPh: 'What you are considering or what you found out.' }),
  board({ key: 'work-travel', title: 'Work and travel', Icon: Plane, onlyFor: GAP, sub: 'Working abroad and travelling', tagline: 'Tips and plans for working and travelling.', postCta: 'Post to Work and travel', titlePh: 'For example, Looking for a travel buddy for May', bodyPh: 'Where, when and what you have planned.' }),
  board({ key: 'short-jobs', title: 'Short jobs and volunteering', Icon: Hammer, onlyFor: GAP, sub: 'Earn, learn and give back', tagline: 'Short jobs, seasonal work and volunteering.', postCta: 'Post to Short jobs', titlePh: 'For example, Summer work at a festival', bodyPh: 'What it is, where and how long.' }),
  board({ key: 'gap-housing', title: 'Housing', Icon: Home, onlyFor: GAP, sub: 'Rooms and places to stay', tagline: 'Rooms and places to stay in your area.', postCta: 'Post to Housing', titlePh: 'For example, Room in Galway for 6 months', bodyPh: 'Dates, price and who you are looking for.' }),
  board({ key: 'gap-meetups', title: 'Meet-ups', Icon: Handshake, onlyFor: GAP, sub: 'Meet people in your area', tagline: 'Meet people in your area who are working out their next step.', postCta: 'Post a meet-up', titlePh: 'For example, Coffee and a walk, Saturday', bodyPh: 'When, where and who is it for.' }),
  board({ key: 'courses-consider', title: 'Courses to consider', Icon: MapIcon, onlyFor: GAP, sub: 'Courses and ways in', tagline: 'Courses, open days and ways in to look at.', postCta: 'Post to Courses', titlePh: 'For example, Open day worth going to', bodyPh: 'What it is, where and what you thought.' }),
]

export function getCommunityBoard(key) {
  return COMMUNITY_BOARDS.find(b => b.key === key) || null
}

// The community boards a member should see. None until the switch is on.
export function communityBoardsFor(userType, enabled) {
  if (!enabled) return []
  return COMMUNITY_BOARDS.filter(b => !b.onlyFor || b.onlyFor.includes(userType))
}
