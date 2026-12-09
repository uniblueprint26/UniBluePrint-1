import { Text } from 'react-native'
import { useTheme } from '../../context/ThemeContext'
import { ticketDetailStyles } from './ticketDetailStyles'

export const DOC_CONFIG = {
  cv_documents:         { outputColumn: 'generated',        intakeColumn: 'input' },
  cover_letters:        { outputColumn: 'generated',        intakeColumn: 'input' },
  application_forms:    { outputColumn: 'generated',        intakeColumn: 'questions' },
  interview_prep_packs: { outputColumn: 'generated',        intakeColumn: 'input' },
  linkedin_documents:   { outputColumn: 'generated',        intakeColumn: 'input' },
  personal_statements:  { outputColumn: 'generated',        intakeColumn: 'input' },
  portfolio_plans:      { outputColumn: 'generated',        intakeColumn: 'input' },
  job_search_sessions:  { outputColumn: 'student_strategy', intakeColumn: 'input', handlerGuideTable: 'job_search_handler_guides' },
}

export const META_FIELD_LABELS = {
  title: 'Title',
  style: 'Style',
  target_role: 'Target Role',
  target_industry: 'Target Industry',
  target_company: 'Target Company',
  job_description: 'Job Description',
  pathway: 'Pathway',
  target_course: 'Target Course',
  target_institution: 'Target Institution',
  field: 'Field',
  interview_type: 'Interview Type',
}

export const SCORE_DIMENSIONS = [
  { key: 'accuracy', label: 'Accuracy', hint: 'Does it match what the student actually told us?' },
  { key: 'quality', label: 'Quality', hint: 'Is the writing itself strong?' },
  { key: 'completeness', label: 'Completeness', hint: 'Does it cover everything the service promises?' },
  { key: 'tone', label: 'Tone', hint: 'Right register for this student and service?' },
  { key: 'deliverability', label: 'Deliverability', hint: 'Ready to hand to the student as-is?' },
]

export const SCORE_OPTIONS = [1, 2, 3, 4, 5].map(n => ({ value: n, label: String(n) }))

// Mirrors public.has_two_sentences() closely enough to give the Handler an
// inline hint before they hit the server-side check — the RPC is the real
// authority, this is just so the "why is Deliver disabled" question doesn't
// go unanswered until after a failed round trip.
export function hasTwoSentencesClient(text) {
  const trimmed = (text || '').trim()
  if (trimmed.length < 20) return false
  return trimmed.split(/[.!?]+\s*/).filter(Boolean).length >= 2
}

export function formatDeadline(iso) {
  if (!iso) return 'No deadline set'
  const d = new Date(iso)
  return d.toLocaleString('en-IE', { weekday: 'short', day: 'numeric', month: 'short', hour: 'numeric', minute: '2-digit' })
}

export function formatDate(iso) {
  if (!iso) return ''
  return new Date(iso).toLocaleDateString('en-IE', { day: 'numeric', month: 'short', year: 'numeric' })
}

export const URGENCY_COLOR = { green: '#16A34A', amber: '#F59E0B', red: '#DC2626' }

// Mirrors FoundationCheckoutModal.jsx's own cents formatter — amount_cents
// is euro-only today (foundation_payments.currency defaults to 'eur' and
// nothing sets another value), same assumption that file already makes.
export function formatCents(cents) {
  if (cents == null) return 'n/a'
  return `€${(cents / 100).toFixed(2)}`
}

export function ContentBlock({ text, emptyLabel }) {
  const { colors, isDark } = useTheme()
  const styles = ticketDetailStyles(colors, isDark)
  if (!text) {
    return <Text style={styles.emptyBlockText}>{emptyLabel}</Text>
  }
  return <Text selectable style={styles.bodyText}>{text}</Text>
}
