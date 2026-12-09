

export function timeAgo(dateStr) {
  const diff = Math.floor((Date.now() - new Date(dateStr).getTime()) / 1000)
  if (diff < 60) return 'Just now'
  if (diff < 3600) return `${Math.floor(diff / 60)}m ago`
  if (diff < 86400) return `${Math.floor(diff / 3600)}h ago`
  if (diff < 172800) return 'Yesterday'
  return `${Math.floor(diff / 86400)}d ago`
}

export const RATING_CATEGORIES = [
  ['overall_rating', 'Overall'],
  ['teaching_quality', 'Teaching Quality'],
  ['campus_facilities', 'Campus Facilities'],
  ['student_support', 'Student Support'],
  ['social_life', 'Social Life'],
  ['value_for_money', 'Value for Money'],
]

export const CARPOOL_TERMS_VERSION = 'v1'
