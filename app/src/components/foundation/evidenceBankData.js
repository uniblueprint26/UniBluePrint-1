import { Award, Briefcase, GraduationCap, Layers, TrendingUp, Users } from 'lucide-react-native'
import { FormTextArea } from '../forms/FormControls'
import { RadioOptions } from './evidenceBankParts'

export const CATEGORIES = [
  { value: 'work', label: 'Work', promptLabel: 'WORK', icon: Briefcase },
  { value: 'college', label: 'College', promptLabel: 'COLLEGE', icon: GraduationCap },
  { value: 'leadership', label: 'Leadership', promptLabel: 'LEADERSHIP', icon: Users },
  { value: 'project', label: 'Project', promptLabel: 'PROJECTS', icon: Layers },
  { value: 'challenge', label: 'Challenge', promptLabel: 'CHALLENGES', icon: TrendingUp },
  { value: 'achievement', label: 'Achievement', promptLabel: 'ACHIEVEMENTS', icon: Award },
]

export function categoryMeta(value) {
  return CATEGORIES.find(c => c.value === value) || CATEGORIES[0]
}

export const EMPTY_ADD_VALUES = { situation: '', category: null, task: '', action: '', result: '' }

export function isBlank(v) {
  return typeof v !== 'string' || v.trim().length === 0
}

// The add flow never asks for a title directly — it isn't one of the brief's
// five questions — so one is derived from the first line of "what happened".
export function deriveTitle(situation) {
  const clean = (situation || '').trim().replace(/\s+/g, ' ')
  if (clean.length <= 64) return clean || 'Untitled story'
  return `${clean.slice(0, 61).trimEnd()}…`
}

export const ADD_STEPS = [
  {
    key: 'situation',
    title: 'What happened?',
    subtitle: 'Set the scene, a job, a class project, a society you ran, a moment things went sideways and you fixed it.',
    validate: v => isBlank(v) ? 'Tell us what happened.' : null,
    render: (value, onChange) => (
      <FormTextArea value={value} onChangeText={onChange} placeholder="e.g. Our society's open day stand had no volunteers two days before the event…" minHeight={140} />
    ),
  },
  {
    key: 'category',
    title: 'Where?',
    subtitle: 'Pick the category that fits this experience best.',
    validate: v => isBlank(v) ? 'Pick one to continue.' : null,
    render: (value, onChange) => (
      <RadioOptions options={CATEGORIES.map(c => ({ value: c.value, label: c.label, icon: c.icon }))} value={value} onChange={onChange} />
    ),
  },
  {
    key: 'task',
    title: 'What were you responsible for?',
    subtitle: 'What was expected of you, or what you set out to do.',
    validate: v => isBlank(v) ? 'Add what you were responsible for.' : null,
    render: (value, onChange) => (
      <FormTextArea value={value} onChangeText={onChange} placeholder="e.g. I needed to get the stand fully staffed and ready in time." minHeight={120} />
    ),
  },
  {
    key: 'action',
    title: 'What did you do?',
    subtitle: 'The specific actions you took, the part only you can take credit for.',
    validate: v => isBlank(v) ? 'Add what you actually did.' : null,
    render: (value, onChange) => (
      <FormTextArea value={value} onChangeText={onChange} placeholder="e.g. I messaged every member individually, built a sign-up rota, and covered the two gaps myself." minHeight={120} />
    ),
  },
  {
    key: 'result',
    title: 'What happened as a result?',
    subtitle: 'The outcome, numbers if you have them, what changed, what you learned.',
    validate: v => isBlank(v) ? 'Add what happened as a result.' : null,
    render: (value, onChange) => (
      <FormTextArea value={value} onChangeText={onChange} placeholder="e.g. The stand ran fully staffed all day and we signed up 40 new members, our best on record." minHeight={120} />
    ),
  },
]
