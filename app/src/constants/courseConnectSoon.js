import { PenLine, BookOpenCheck, CalendarDays, Clock, Search, BookOpen, GraduationCap, Compass, Briefcase, Globe } from 'lucide-react-native'

// What Course Connect shows under "Coming soon" while the app flag
// `coming_soon_tiles` is on. With the flag off (the default) none of this shows.
// Plain names only. Nothing here opens anything until the feature is real.
//
// To launch one of these: build it, add it to the hub in
// screens/CourseConnectScreen.jsx and delete its row here.
export const COURSE_TOOLS_SOON = [
  { key: 'essay', label: 'Writing help', Icon: PenLine },
  { key: 'referencing', label: 'Referencing', Icon: BookOpenCheck },
  { key: 'planner', label: 'Weekly planner', Icon: CalendarDays },
  { key: 'tracker', label: 'Assignment tracker', Icon: Clock },
  { key: 'research', label: 'Research skills', Icon: Search },
  { key: 'honesty', label: 'Academic honesty', Icon: BookOpen },
]

export const ACROSS_IRELAND_SOON = [
  { key: 'grad_network', label: 'Graduate network', Icon: GraduationCap },
  { key: 'cao_guide', label: 'CAO course guide', Icon: Compass },
  { key: 'apprenticeship', label: 'Apprenticeship connect', Icon: Briefcase },
  { key: 'industry_paths', label: 'Industry pathways', Icon: Globe },
]
