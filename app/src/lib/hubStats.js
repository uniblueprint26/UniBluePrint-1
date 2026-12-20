// Pure maths for the placement hub. No storage, no screens.
import { CORE_PATH, TEAM_PATHS, BADGES } from '../constants/placementCurriculum'

const pad = n => String(n).padStart(2, '0')
export const dayKey = (d = new Date()) => `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`
export const fromKey = k => { const [y, m, d] = k.split('-').map(Number); return new Date(y, m - 1, d) }
export const addDays = (d, n) => { const x = new Date(d); x.setDate(x.getDate() + n); return x }
export const isWeekday = d => d.getDay() !== 0 && d.getDay() !== 6

// Monday of the week the date falls in.
export function weekStart(d = new Date()) {
  const x = new Date(d.getFullYear(), d.getMonth(), d.getDate())
  const back = (x.getDay() + 6) % 7
  return addDays(x, -back)
}
export const weekKey = (d = new Date()) => dayKey(weekStart(d))
export const shortDay = d => ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'][d.getDay()]
export const shortDate = d => `${d.getDate()} ${['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'][d.getMonth()]}`

// Working days in a row ending today (today may not be tapped yet, so it does not break a streak).
export function streak(online = [], today = new Date()) {
  const set = new Set(online)
  let d = new Date(today.getFullYear(), today.getMonth(), today.getDate())
  let n = 0
  let first = true
  for (let i = 0; i < 400; i++) {
    if (!isWeekday(d)) { d = addDays(d, -1); continue }
    if (set.has(dayKey(d))) n++
    else if (!first) break
    first = false
    d = addDays(d, -1)
  }
  return n
}

// Grid of the last N weeks, Monday to Friday, 1 if online.
export function onlineGrid(online = [], weeks = 8, today = new Date()) {
  const set = new Set(online)
  const start = addDays(weekStart(today), -7 * (weeks - 1))
  return Array.from({ length: weeks }, (_, w) =>
    Array.from({ length: 5 }, (_, i) => {
      const d = addDays(start, w * 7 + i)
      return { key: dayKey(d), on: set.has(dayKey(d)), future: d > today, label: shortDate(d) }
    }))
}

export function hoursByDay(logs = [], wk = weekStart()) {
  const out = Array.from({ length: 5 }, (_, i) => ({ label: shortDay(addDays(wk, i)), value: 0 }))
  for (const l of logs) {
    const d = fromKey(l.at)
    const idx = Math.round((d - wk) / 86400000)
    if (idx >= 0 && idx < 5) out[idx].value += Number(l.hours) || 0
  }
  return out
}

export function hoursByWeek(logs = [], n = 8, today = new Date()) {
  const start = addDays(weekStart(today), -7 * (n - 1))
  const out = Array.from({ length: n }, (_, i) => ({ label: shortDate(addDays(start, i * 7)), value: 0 }))
  for (const l of logs) {
    const idx = Math.floor((fromKey(l.at) - start) / (7 * 86400000))
    if (idx >= 0 && idx < n) out[idx].value += Number(l.hours) || 0
  }
  return out
}

export const sum = a => a.reduce((s, x) => s + (Number(x) || 0), 0)

export function taskStats(tasks = [], wk) {
  const mine = wk ? tasks.filter(t => t.week === wk) : tasks
  const done = mine.filter(t => t.status === 'done')
  const est = sum(mine.map(t => t.hours))
  const estDone = sum(done.map(t => t.hours))
  return {
    total: mine.length, done: done.length,
    doing: mine.filter(t => t.status === 'doing').length,
    blocked: mine.filter(t => t.status === 'blocked').length,
    todo: mine.filter(t => t.status === 'todo').length,
    est, estDone,
    pct: est ? Math.round((estDone / est) * 100) : mine.length ? Math.round((done.length / mine.length) * 100) : 0,
  }
}

export function projectProgress(project, tasks = []) {
  const mine = tasks.filter(t => t.projectId === project.id)
  if (project.status === 'done') return 100
  if (!mine.length) return 0
  const est = sum(mine.map(t => t.hours || 1))
  const done = sum(mine.filter(t => t.status === 'done').map(t => t.hours || 1))
  return Math.round((done / est) * 100)
}

// "Two projects each": at least one comfort and one stretch that are not done.
export function twoProjectCheck(projects = []) {
  const live = projects.filter(p => p.status !== 'done')
  const comfort = live.some(p => p.kind === 'comfort')
  const stretch = live.some(p => p.kind === 'stretch')
  return { comfort, stretch, ok: comfort && stretch }
}

export function pathFor(team) { return [...CORE_PATH, ...(TEAM_PATHS[team] || [])] }
export function learnStats(learn = {}, team) {
  const all = pathFor(team)
  const done = all.filter(m => learn[m.id]).length
  return { done, total: all.length, pct: all.length ? Math.round((done / all.length) * 100) : 0 }
}

export function skillAverage(skills = {}, names = []) {
  if (!names.length) return 0
  return sum(names.map(n => skills[n] || 0)) / names.length
}

export function weeksTracked(principle) { return (principle.log || []).length }
export function principleTrend(p) {
  const log = (p.log || []).slice(-6)
  return log.map(l => l.value)
}
export function principleOnTrack(p) {
  const last = (p.log || []).slice(-1)[0]
  if (!last) return null
  return p.lowerIsBetter ? last.value <= p.target : last.value >= p.target
}

export function earnedBadges(s) {
  const got = {}
  const online = s.online || []
  got.on = online.length > 0
  got.streak5 = streak(online) >= 5
  got.plan = (s.tasks || []).filter(t => t.hours > 0).length >= 3
  got.evidence = (s.evidence || []).length > 0
  got.two = twoProjectCheck(s.projects || []).ok || (s.projects || []).some(p => p.status === 'done') && (s.projects || []).length >= 2
  got.shipped = (s.projects || []).some(p => p.status === 'done')
  got.learner = Object.keys(s.learn || {}).length >= 5
  got.teacher = (s.teach || []).length > 0
  got.mentor = Object.values(s.skills || {}).some(v => v >= 4) && (s.teach || []).length > 0
  got.swap = (s.swaps || []).length > 0
  got.friday = (s.friday || []).length >= 4
  got.numbers = (s.principles || []).some(p => weeksTracked(p) >= 4)
  return BADGES.map(b => ({ ...b, earned: !!got[b.key] }))
}

// One line for the home page.
export function nextStep(s, teamKey) {
  const online = (s.online || []).includes(dayKey())
  if (!online) return { title: 'Tap the green button', body: 'Let your team know you are on today.', go: 'Home' }
  const tp = twoProjectCheck(s.projects || [])
  if (!tp.ok) return { title: 'Start your two projects', body: `You need one in a skill you are comfortable with and one you want to build.${tp.comfort ? ' Add the stretch one.' : tp.stretch ? ' Add the comfort one.' : ''}`, go: 'HubProjects' }
  const wk = weekKey()
  if (!(s.tasks || []).some(t => t.week === wk)) return { title: 'Plan your sprint', body: 'Add three tasks with hours for this week.', go: 'HubSprint' }
  const nextMod = pathFor(teamKey).find(m => !(s.learn || {})[m.id])
  if (nextMod) return { title: `Learn: ${nextMod.title}`, body: `${nextMod.mins} minutes. See it, do it, teach it.`, go: 'HubLearn' }
  return { title: 'Teach your buddy', body: 'Log a teach-back this week.', go: 'HubBuddy' }
}

// Team numbers for leads and the founder.
export function teamRollup(members = [], today = new Date()) {
  const wk = weekStart(today)
  const todayKey = dayKey(today)
  return members.map(m => {
    const d = m.data || {}
    const hours = sum(hoursByDay(d.logs || [], wk).map(x => x.value))
    const ts = taskStats(d.tasks || [], dayKey(wk))
    const ls = learnStats(d.learn || {}, m.team)
    return {
      id: m.user_id, name: m.name || 'Student', team: m.team, isLead: !!m.is_lead,
      online: (d.online || []).includes(todayKey),
      streak: streak(d.online || [], today),
      hours, tasksDone: ts.done, tasksTotal: ts.total, taskPct: ts.pct,
      learnPct: ls.pct, evidence: (d.evidence || []).length,
      projectsLive: (d.projects || []).filter(p => p.status !== 'done').length,
      shipped: (d.projects || []).filter(p => p.status === 'done').length,
      teach: (d.teach || []).length,
      friday: (d.friday || []).some(f => f.week === dayKey(wk)),
      badges: earnedBadges(d).filter(b => b.earned).length,
      skillAvg: sum(Object.values(d.skills || {})) / Math.max(1, Object.keys(d.skills || {}).length),
    }
  })
}
