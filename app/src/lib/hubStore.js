import { useEffect, useState } from 'react'
import AsyncStorage from '@react-native-async-storage/async-storage'
import { supabase } from './supabase'
import { isMissingDb } from './coachToolkit'
import { PRINCIPLE_STARTERS } from '../constants/placementCurriculum'
import { PROJECT_IDEAS } from '../constants/placementIdeas'
import { dayKey, weekKey, addDays, weekStart } from './hubStats'

// The placement hub keeps everything in one small document per person.
// It saves on the phone first, so it works today and with no signal.
// When the shared table is switched on, the same document syncs, so a pair
// partner and team leaders can see the shared parts.

const KEY = uid => `ubp_hub_v1_${uid || 'guest'}`
export const newId = () => Math.random().toString(36).slice(2, 8) + Date.now().toString(36).slice(-4)

export const emptyState = () => ({
  v: 1, updatedAt: 0,
  profile: { team: '', buddy: '', startDate: '' },
  online: [], projects: [], tasks: [], logs: [], evidence: [],
  skills: {}, learn: {}, lockers: {}, teach: [], friday: [], principles: [], swaps: [], kudos: [], handovers: [],
  settings: { quiet: false, quietStart: '18:00', quietEnd: '09:00', largeText: false, extraTime: false, captions: true, plain: false, callLink: '' },
})

let state = emptyState()
let uid = null
let sample = false
let meta = { loaded: false, team: '', isLead: false, buddyId: null, remote: 'off' } // remote: off | on | missing
const subs = new Set()
let saveTimer = null

const emit = () => subs.forEach(f => f())

function merge(a) {
  const base = emptyState()
  return { ...base, ...a, profile: { ...base.profile, ...(a?.profile || {}) }, settings: { ...base.settings, ...(a?.settings || {}) } }
}

async function pushRemote() {
  if (meta.remote !== 'on' || sample) return
  const { error } = await supabase.rpc('placement_save', { _data: state })
  if (error && isMissingDb(error)) meta = { ...meta, remote: 'missing' }
}

function scheduleSave() {
  if (sample) return
  clearTimeout(saveTimer)
  saveTimer = setTimeout(async () => {
    try { await AsyncStorage.setItem(KEY(uid), JSON.stringify(state)) } catch { /* best effort */ }
    pushRemote()
  }, 800)
}

export async function loadHub(userId) {
  if (meta.loaded && uid === userId && !sample) return
  uid = userId || null
  sample = false
  meta = { loaded: false, team: '', isLead: false, buddyId: null, remote: 'off' }
  let local = null
  try { const raw = await AsyncStorage.getItem(KEY(uid)); if (raw) local = merge(JSON.parse(raw)) } catch { /* ignore */ }
  state = local || emptyState()
  if (uid) {
    const { data, error } = await supabase.rpc('placement_my_state')
    if (error) meta.remote = isMissingDb(error) ? 'missing' : 'off'
    else if (data && data[0]) {
      const row = data[0]
      meta = { ...meta, remote: 'on', team: row.team || '', isLead: !!row.is_lead, buddyId: row.buddy_user_id || null }
      const remote = row.data && row.data.v ? merge(row.data) : null
      if (remote && (remote.updatedAt || 0) > (state.updatedAt || 0)) state = remote
      if (meta.team) state.profile.team = meta.team
    } else meta.remote = 'off'
  }
  meta.loaded = true
  emit()
  if (meta.remote === 'on') pushRemote()
}

export function update(fn) {
  const next = JSON.parse(JSON.stringify(state))
  fn(next)
  next.updatedAt = Date.now()
  state = next
  emit()
  scheduleSave()
}

export function useHub(userId) {
  const [, tick] = useState(0)
  useEffect(() => {
    const f = () => tick(n => n + 1)
    subs.add(f)
    if (!meta.loaded || (userId && uid !== userId && !sample)) loadHub(userId)
    return () => { subs.delete(f) }
  }, [userId])
  return { s: state, meta, sample, update }
}

// ── Actions ────────────────────────────────────────────────────────────────
export const toggleOnline = () => update(s => {
  const k = dayKey()
  s.online = s.online.includes(k) ? s.online.filter(x => x !== k) : [...s.online, k]
})

export const addProject = p => update(s => {
  s.projects.unshift({ id: newId(), status: 'planned', label: 'free_roam', kind: 'comfort', team: s.profile.team || '', estHours: 0, shared: false, createdAt: dayKey(), ...p })
})
export const startIdea = (idea, kind) => addProject({
  title: idea.title, brief: idea.brief, team: idea.pod === 'across' ? (state.profile.team || '') : idea.pod,
  label: idea.label, kind, ideaId: idea.id, status: 'doing',
})
export const patchProject = (id, patch) => update(s => {
  const p = s.projects.find(x => x.id === id); if (!p) return
  Object.assign(p, patch)
  if (patch.status === 'done' && !p.doneAt) p.doneAt = dayKey()
})
export const removeProject = id => update(s => { s.projects = s.projects.filter(p => p.id !== id); s.tasks = s.tasks.filter(t => t.projectId !== id) })

export const addTask = t => update(s => {
  s.tasks.unshift({ id: newId(), status: 'todo', hours: 1, week: weekKey(), label: 'free_roam', signedOff: '', createdAt: dayKey(), ...t })
})
export const patchTask = (id, patch) => update(s => {
  const t = s.tasks.find(x => x.id === id); if (!t) return
  Object.assign(t, patch)
  if (patch.status === 'done' && !t.doneAt) t.doneAt = dayKey()
})
export const removeTask = id => update(s => { s.tasks = s.tasks.filter(t => t.id !== id); s.logs = s.logs.filter(l => l.taskId !== id) })
export const logHours = (taskId, hours, at = dayKey()) => update(s => { s.logs.push({ id: newId(), taskId, hours: Number(hours) || 0, at }) })

export const addEvidence = e => update(s => { s.evidence.unshift({ id: newId(), at: dayKey(), skills: [], hours: 0, ...e }) })
export const removeEvidence = id => update(s => { s.evidence = s.evidence.filter(e => e.id !== id) })
export const setSkill = (name, level) => update(s => { s.skills[name] = level })
export const completeModule = (id, note = '') => update(s => { s.learn[id] = { at: dayKey(), note } })
export const undoModule = id => update(s => { delete s.learn[id] })
export const addTeach = t => update(s => { s.teach.unshift({ id: newId(), at: dayKey(), ...t }) })
export const addFriday = f => update(s => {
  const wk = weekKey()
  s.friday = s.friday.filter(x => x.week !== wk)
  s.friday.unshift({ id: newId(), week: wk, at: dayKey(), ...f })
})
export const addPrinciple = p => update(s => { s.principles.push({ id: newId(), log: [], ...p }) })
export const logPrinciple = (id, value) => update(s => {
  const p = s.principles.find(x => x.id === id); if (!p) return
  const wk = weekKey()
  p.log = (p.log || []).filter(l => l.week !== wk)
  p.log.push({ week: wk, value: Number(value) || 0 })
})
export const removePrinciple = id => update(s => { s.principles = s.principles.filter(p => p.id !== id) })
export const claimLocker = industry => update(s => { s.lockers = s.lockers || {}; s.lockers[industry] = s.lockers[industry] || { sections: {}, claimedAt: dayKey() } })
export const setLockerShelf = (industry, key, text) => update(s => {
  s.lockers = s.lockers || {}
  const l = s.lockers[industry] || { sections: {}, claimedAt: dayKey() }
  l.sections = { ...l.sections, [key]: text }
  l.updatedAt = dayKey()
  s.lockers[industry] = l
})
export const releaseLocker = industry => update(s => { if (s.lockers) delete s.lockers[industry] })
export const addSwap = w => update(s => { s.swaps.unshift({ id: newId(), at: dayKey(), ...w }) })
export const addKudos = k => update(s => { s.kudos.unshift({ id: newId(), at: dayKey(), ...k }) })
export const addHandover = h => update(s => { s.handovers.unshift({ id: newId(), at: dayKey(), ...h }) })
export const setProfile = p => update(s => { Object.assign(s.profile, p) })
export const setSetting = (k, v) => update(s => { s.settings[k] = v })
export const addStarterPrinciples = () => update(s => {
  if (s.principles.length) return
  PRINCIPLE_STARTERS.slice(0, 3).forEach(p => s.principles.push({ id: newId(), log: [], ...p }))
})

// ── Membership: is this person on the placement? ───────────────────────────
export async function placementMembership() {
  const { data, error } = await supabase.rpc('placement_my_state')
  if (error || !data || !data[0]) return { placement: false, lead: false }
  return { placement: true, lead: !!data[0].is_lead }
}

// ── Team view (leads and founder) ─────────────────────────────────────────
export async function fetchTeam() {
  const { data, error } = await supabase.rpc('placement_team_states')
  if (error) return { rows: [], missing: isMissingDb(error), error }
  return { rows: data || [], missing: false }
}
export async function fetchBuddy() {
  if (!meta.buddyId) return { row: null }
  const { data, error } = await supabase.rpc('placement_team_states')
  if (error) return { row: null, missing: isMissingDb(error) }
  return { row: (data || []).find(r => r.user_id === meta.buddyId) || null }
}

// ── Sample data: a believable six weeks, clearly labelled, never saved ────
function rng(seed) { let a = seed; return () => { a = (a * 1664525 + 1013904223) % 4294967296; return a / 4294967296 } }

export function sampleState(team = 'marketing', seed = 7, name = 'You') {
  const r = rng(seed)
  const s = emptyState()
  s.profile = { team, buddy: 'Aoife', startDate: dayKey(addDays(weekStart(), -35)) }
  const today = new Date()
  const start = addDays(weekStart(today), -35)
  for (let i = 0; i < 36; i++) {
    const d = addDays(start, i)
    if (d > today || d.getDay() === 0 || d.getDay() === 6) continue
    if (r() > 0.12) s.online.push(dayKey(d))
  }
  const pods = PROJECT_IDEAS.filter(p => p.pod === team)
  const mk = (idea, kind, status, est) => ({ id: newId(), title: idea.title, brief: idea.brief, team, label: idea.label, kind, status, estHours: est, ideaId: idea.id, createdAt: dayKey(start), shared: kind === 'comfort', doneAt: status === 'done' ? dayKey(addDays(today, -5)) : undefined })
  const o = seed % 4
  const p1 = mk(pods[o] || PROJECT_IDEAS[0], 'comfort', 'done', 14)
  const p2 = mk(pods[o + 1] || PROJECT_IDEAS[1], 'comfort', 'doing', 20)
  const p3 = mk(pods[o + 3] || PROJECT_IDEAS[3], 'stretch', 'doing', 24)
  const p4 = mk(PROJECT_IDEAS.find(i => i.pod === 'across' && i.label === 'free_roam') || PROJECT_IDEAS[70], 'addon', 'planned', 6)
  s.projects = [p2, p3, p4, p1]
  const titles = ['Research and gather sources', 'First draft', 'Peer review with buddy', 'Fix the gaps', 'Final version and share', 'Plan and outline', 'Test with a real person', 'Write the one page doc']
  let t = 0
  for (let w = 5; w >= 0; w--) {
    const wk = dayKey(addDays(weekStart(today), -7 * w))
    const n = 4 + Math.floor(r() * 3)
    for (let i = 0; i < n; i++) {
      const pr = [p1, p2, p3][(t + i) % 3]
      const done = w > 0 ? r() > 0.15 : r() > 0.55
      const hrs = [1, 2, 2, 3, 4][Math.floor(r() * 5)]
      const task = { id: newId(), projectId: pr.id, title: titles[(t + i) % titles.length], hours: hrs, status: done ? 'done' : (w === 0 ? ['doing', 'todo', 'blocked'][Math.floor(r() * 3)] : 'todo'), week: wk, label: 'free_roam', signedOff: 'Team leader', createdAt: wk, doneAt: done ? wk : undefined }
      s.tasks.push(task)
      if (done || (w === 0 && task.status === 'doing')) {
        let left = done ? hrs : Math.max(1, hrs - 1)
        for (let d = 0; left > 0 && d < 5; d++) {
          const h = Math.min(left, 1 + Math.floor(r() * 2))
          s.logs.push({ id: newId(), taskId: task.id, hours: h, at: dayKey(addDays(new Date(wk + 'T00:00:00'), d)) })
          left -= h
        }
      }
    }
    t += n
  }
  s.logs = s.logs.filter(l => new Date(l.at + 'T00:00:00') <= today)
  const eTitles = [['Partner pitch one pager', ['Research', 'Outreach writing']], ['Four week content calendar', ['Social content', 'Planning']], ['Plain English FAQ rewrite', ['Plain language', 'Writing']], ['Budget template for students', ['Budgeting', 'Spreadsheets']], ['Test report for booking', ['Testing', 'Writing']], ['Sign up cost report', ['Analytics', 'Data reading']]]
  eTitles.forEach(([title, sk], i) => s.evidence.push({ id: newId(), title, team, skills: sk, hours: 3 + i * 2, link: '', note: 'Shared with the team and used in the app.', at: dayKey(addDays(start, 6 + i * 6)) }))
  s.skills = { Communication: 3, Planning: 2, Writing: 3, Teamwork: 3, 'AI use': 2, 'Data reading': 1, 'Copywriting': 3, 'Social content': 2, 'Design basics': 1, Video: 1, Analytics: 2, 'Brand voice': 4 }
  const ids = ['core-1', 'core-2', 'core-3', 'core-4', 'mkt-1', 'mkt-2']
  ids.forEach((id, i) => { s.learn[id] = { at: dayKey(addDays(start, 3 + i * 4)), note: '' } })
  s.teach = [
    { id: newId(), at: dayKey(addDays(today, -20)), topic: 'How we size tasks', with: 'Aoife', note: 'She sized hers in half hours after.', rating: 3 },
    { id: newId(), at: dayKey(addDays(today, -13)), topic: 'Writing a short Take', with: 'Aoife', note: '', rating: 4 },
    { id: newId(), at: dayKey(addDays(today, -6)), topic: 'Reading a post report', with: 'Aoife', note: '', rating: 3 },
  ]
  for (let w = 5; w >= 1; w--) s.friday.push({ id: newId(), week: dayKey(addDays(weekStart(today), -7 * w)), at: dayKey(addDays(weekStart(today), -7 * w + 4)), shipped: 'Finished two tasks and one doc.', blocked: w === 3 ? 'Waiting on sign off.' : '', next: 'Start the review.', mood: 1 + Math.floor(r() * 3) })
  s.principles = [
    { id: newId(), text: 'I ask for help early', metric: 'Minutes stuck before I asked', target: 30, unit: 'min', lowerIsBetter: true, log: [60, 50, 45, 40, 30].map((v, i) => ({ week: dayKey(addDays(weekStart(today), -7 * (5 - i))), value: v })) },
    { id: newId(), text: 'I teach what I learn', metric: 'Teach-backs a week', target: 1, unit: 'a week', log: [0, 1, 1, 1, 1].map((v, i) => ({ week: dayKey(addDays(weekStart(today), -7 * (5 - i))), value: v })) },
  ]
  const lk = (a, b) => ({ claimedAt: dayKey(addDays(today, -14)), updatedAt: dayKey(addDays(today, -3)), sections: { overview: a, routes: b } })
  s.lockers = seed % 2 ? { Marketing: lk('Fast, creative and measured. Suits people who like writing, design and numbers.', 'Degrees in marketing or business, plus short courses. Many start in social or content roles.') } : { Technology: lk('Mix of building and problem solving. Many roles are hybrid.', 'Degrees, apprenticeships and free online courses all lead in.') }
  s.swaps = [{ id: newId(), team: 'finance', at: dayKey(addDays(today, -10)), note: 'Saw how a sign up cost is worked out.' }]
  s.kudos = [{ id: newId(), to: 'Aoife', text: 'Great clean handover on the calendar.', at: dayKey(addDays(today, -4)) }]
  return s
}

export function sampleTeam() {
  const roster = [
    ['Aoife', 'outreach', true], ['Seán', 'outreach'], ['Chloe', 'marketing'], ['Tomás', 'marketing'], ['Niamh', 'finance'], ['Darragh', 'finance', true],
    ['Ciara', 'tech'], ['Eoin', 'tech'], ['Grace', 'legal'], ['Oisín', 'legal', true],
  ]
  return roster.map(([name, team, lead], i) => ({ user_id: `sample-${i}`, name, team, is_lead: !!lead, buddy_user_id: null, data: sampleState(team, 11 + i * 5, name) }))
}

export function enterSample(team) {
  sample = true
  state = sampleState(team || state.profile.team || 'marketing')
  meta = { ...meta, loaded: true }
  emit()
}
export function leaveSample() {
  sample = false
  meta = { ...meta, loaded: false }
  loadHub(uid)
}
export const isSample = () => sample
