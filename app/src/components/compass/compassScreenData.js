import { BookOpen, Calculator, ClipboardCheck, Compass, FileText, Globe, GraduationCap, Laptop, Lightbulb, MessageSquare, Search, ShieldCheck, Sparkles, Target, Users, Wrench } from 'lucide-react-native'
import { NATIVE_NEUTRAL_BILLING } from '../../constants/platformPolicy'

// iOS and Android (neutral billing): no purchase CTAs or prices for the
// CourseCompass bundles (App Store 3.1.1, Google Play Billing), so the bundles
// section is hidden entirely. Web is unchanged, and the free/individual tool
// links below are unaffected. IS_IOS keeps its old name but now means neutral billing.
export const IS_IOS = NATIVE_NEUTRAL_BILLING

// ─── Data ─────────────────────────────────────────────────────────────────────
// All tool names, descriptions, and URLs verified against coursecompass.ie.
// Prices sourced from the live site, confirm before each release.

export const BUNDLE = {
  name:     'Pathway Bundle',
  price:    '€49.99',
  includes: 'Course Compass · PLC Compass · Apprenticeship Compass · Learning Style Test · Career Investigations',
  url:      'https://coursecompass.ie',
}

// Second bundle option, confirmed live on coursecompass.ie/pricing (Sept 2026):
// "Complete Platform Bundle", €90 (listed against a €95 individual total).
export const BUNDLE_TWO = {
  name:     'Complete Platform Bundle',
  price:    '€90',
  includes: 'All 6 assessments, Subject Interest Test · Course Compass · Learning Style Test · Apprenticeship Compass · Career Investigations · CV Builder',
  url:      'https://coursecompass.ie/pricing',
}

export const TOOLS = [
  {
    key:      'course',
    label:    'AI COURSE MATCHING',
    Icon:     Compass,
    color:    '#EFF6FF',
    headline: 'Find the CAO course that fits you, not just your points',
    sub:      'AI-matched course recommendations based on your personality, interests, and learning style. Includes a full PDF results booklet.',
    url:      'https://coursecompass.ie/course-compass',
  },
  {
    key:      'apprenticeship',
    label:    'APPRENTICESHIP COMPASS',
    Icon:     Wrench,
    color:    '#F0FDF4',
    headline: 'Match your profile to the right SOLAS apprenticeship',
    sub:      'A structured matching process that identifies the trade or technical apprenticeship best suited to your skills and interests.',
    url:      'https://coursecompass.ie/apprentice-compass-test',
  },
  {
    key:      'plc',
    label:    'PLC COMPASS',
    Icon:     GraduationCap,
    color:    '#FDF4FF',
    headline: 'Post-Leaving Cert courses matched to your profile',
    sub:      'Not sure if university is the right route? PLC Compass shows you the further education courses that fit who you are and what you want to do.',
    url:      'https://coursecompass.ie/plc-compass-test',
  },
  {
    key:      'subjects',
    label:    'SUBJECT INTEREST TEST',
    Icon:     BookOpen,
    color:    '#FFF7ED',
    headline: 'Find the subjects that suit you',
    sub:      'A quick assessment that shows which subjects match your interests and strengths. Useful if you are repeating the Leaving Cert, starting as a mature student or returning to education.',
    url:      'https://coursecompass.ie/subject-interest-test',
  },
  {
    key:      'learning',
    label:    'LEARNING STYLE TEST',
    Icon:     Lightbulb,
    color:    '#F0F9FF',
    headline: 'Understand exactly how your brain learns best',
    sub:      'A VARK+M cognitive profile with personalised study strategies built around the way you actually process and retain information.',
    url:      'https://coursecompass.ie/learning-style-test',
  },
  {
    key:      'careers',
    label:    'CAREER INVESTIGATIONS',
    Icon:     Globe,
    color:    '#FEF9C3',
    headline: '60+ in-depth guides to careers across Ireland',
    sub:      'Deep-dive career profiles covering what the role is really like, how to get in, salary ranges, and the qualifications you need.',
    url:      'https://coursecompass.ie/career-investigations',
  },
  {
    key:      'cv',
    label:    'CV BUILDER',
    Icon:     FileText,
    color:    '#F5F0E8',
    headline: 'Build a CV that clears ATS filters and gets noticed',
    sub:      'Guided CV creation with real-time ATS scoring, built for first time applicants, career changers and anyone returning to work or study.',
    url:      'https://coursecompass.ie/cv-builder-test',
  },
  {
    key:      'studyskills',
    label:    'STUDY SKILLS & EXAM READINESS',
    Icon:     ClipboardCheck,
    color:    '#ECFCCB',
    headline: 'Build a study system that actually works for you',
    sub:      'A 5-dimension study skills profile with an AI-generated improvement plan and tips you can use this week. Retake it to track progress.',
    url:      'https://coursecompass.ie/study-skills-test',
  },
  {
    key:      'careervalues',
    label:    'CAREER VALUES & MOTIVATION',
    Icon:     Target,
    color:    '#FCE7F3',
    headline: 'Find out what actually drives your career choices',
    sub:      'A 12-value radar chart with your top 5 motivators highlighted, built from real trade-off scenarios rather than a simple checklist.',
    url:      'https://coursecompass.ie/career-values-test',
  },
  {
    key:      'personality',
    label:    'PERSONALITY & TEAMWORK STYLE',
    Icon:     Users,
    color:    '#E0E7FF',
    headline: 'Understand how you work, not just what you like',
    sub:      'A 6-spectrum working style profile with AI-generated recommendations for the kind of environments and teams that suit you best.',
    url:      'https://coursecompass.ie/personality-teamwork-test',
  },
  {
    key:      'digitalskills',
    label:    'DIGITAL SKILLS & FUTURE READINESS',
    Icon:     Laptop,
    color:    '#FFE4E6',
    headline: 'Know where you stand on digital skills before college',
    sub:      'A 5-domain digital competency profile and Future Readiness Score built on the EU DigComp 2.2 framework, with real-world scenarios.',
    url:      'https://coursecompass.ie/digital-skills-test',
  },
  {
    key:      'chatbot',
    label:    'AI CHATBOT',
    Icon:     MessageSquare,
    color:    '#EFF6FF',
    headline: 'Instant answers to your CAO and Leaving Cert questions',
    sub:      '24/7 AI assistant trained on CAO requirements, points history, subject pathways, and entry routes across Irish higher education.',
    url:      'https://coursecompass.ie/login',
  },
]

// ─── Free tools ─────────────────────────────────────────────────────────────
// No purchase or account needed on coursecompass.ie — confirmed live via its
// /resources page (Sept 2026). Kept separate from the paid TOOLS list above
// since these are immediate, zero-friction utilities rather than assessments.

export const FREE_TOOLS = [
  {
    key:  'points',
    label: 'CAO Points Calculator',
    Icon: Calculator,
    sub:  'Enter your Leaving Cert grades for your CAO points total out of 625, then see which 2026 courses your points would have reached.',
    url:  'https://coursecompass.ie/cao-points-calculator',
  },
  {
    key:  'riasec',
    label: 'Free RIASEC Career Test',
    Icon: Sparkles,
    sub:  'A 5-minute interest inventory, get your three-letter Holland Code and the CAO course areas that typically fit. No account needed.',
    url:  'https://coursecompass.ie/riasec-test-ireland',
  },
  {
    key:  'coursesearch',
    label: 'CAO Course Search',
    Icon: Search,
    sub:  'Browse and search all 1,395 CAO-listed courses across every Irish university, institute of technology, and college.',
    url:  'https://coursecompass.ie/courses',
  },
  {
    key:  'susi',
    label: 'SUSI Grant Eligibility Checker',
    Icon: ShieldCheck,
    sub:  'An anonymous pre-screen for the SUSI student grant, based on household income and family size.',
    url:  'https://coursecompass.ie/resources/susi-eligibility',
  },
  {
    key:  'hear',
    label: 'HEAR Eligibility Checker',
    Icon: ShieldCheck,
    sub:  'An anonymous pre-screen for the Higher Education Access Route (HEAR).',
    url:  'https://coursecompass.ie/resources/hear-eligibility',
  },
  {
    key:  'dare',
    label: 'DARE Eligibility Checker',
    Icon: ShieldCheck,
    sub:  'An anonymous pre-screen for the Disability Access Route to Education (DARE).',
    url:  'https://coursecompass.ie/resources/dare-eligibility',
  },
]

// ─── Tool card ────────────────────────────────────────────────────────────────
