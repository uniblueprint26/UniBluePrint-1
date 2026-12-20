import { Platform, Linking } from 'react-native'
import * as Notifications from 'expo-notifications'

// Local reminders for coaching: an hour before a confirmed session, and when a
// check-in is due. Best effort. It never asks for permission by itself: the
// person has to tap "Remind me" first, so there is no cold prompt.

const PREFIX = 'ubp-coach-'

async function clearAll() {
  try {
    const all = await Notifications.getAllScheduledNotificationsAsync()
    await Promise.all(all.filter(n => String(n.identifier || '').startsWith(PREFIX)).map(n => Notifications.cancelScheduledNotificationAsync(n.identifier)))
  } catch { /* best effort */ }
}

export async function remindersAllowed() {
  if (Platform.OS === 'web') return false
  try { return (await Notifications.getPermissionsAsync()).granted } catch { return false }
}

// Returns 'scheduled' | 'denied' | 'unavailable'.
export async function syncCoachingReminders({ bookings = [], checkins = [] }, { ask = false } = {}) {
  if (Platform.OS === 'web') return 'unavailable'
  try {
    let perm = await Notifications.getPermissionsAsync()
    if (!perm.granted && ask) perm = await Notifications.requestPermissionsAsync()
    if (!perm.granted) return 'denied'
    await clearAll()
    const now = Date.now()
    const T = Notifications.SchedulableTriggerInputTypes
    for (const b of bookings) {
      if (b.status !== 'confirmed' || !b.starts_at) continue
      const at = new Date(b.starts_at).getTime() - 60 * 60 * 1000
      if (at <= now) continue
      await Notifications.scheduleNotificationAsync({
        identifier: `${PREFIX}b-${b.id}`,
        content: { title: 'Session in an hour', body: `Your session with ${b.coach_name || 'your coach'} starts soon.` },
        trigger: { type: T.DATE, date: new Date(at) },
      })
    }
    for (const c of checkins) {
      if (c.status !== 'open') continue
      let at = new Date(c.due_at).getTime()
      if (at <= now) { const d = new Date(); d.setDate(d.getDate() + 1); d.setHours(9, 0, 0, 0); at = d.getTime() }
      await Notifications.scheduleNotificationAsync({
        identifier: `${PREFIX}c-${c.id}`,
        content: { title: 'Your coach is checking in', body: c.prompt.length > 90 ? `${c.prompt.slice(0, 87)}...` : c.prompt },
        trigger: { type: T.DATE, date: new Date(at) },
      })
    }
    return 'scheduled'
  } catch {
    return 'unavailable'
  }
}

// A link that adds a session to the phone's calendar without needing any
// calendar permission. Opens Google Calendar's add screen in the browser.
export function calendarLink({ title, startsAt, endsAt, details }) {
  const f = d => new Date(d).toISOString().replace(/[-:]|\.\d{3}/g, '')
  const q = new URLSearchParams({ action: 'TEMPLATE', text: title, dates: `${f(startsAt)}/${f(endsAt || new Date(new Date(startsAt).getTime() + 30 * 60000))}`, details: details || '' })
  return `https://calendar.google.com/calendar/render?${q.toString()}`
}
export const openCalendarLink = opts => Linking.openURL(calendarLink(opts)).catch(() => {})

// Priority tickets: a nudge two hours before doors. Prefix is separate so it
// never clears coaching reminders. Returns 'scheduled' | 'off' | 'denied' | 'unavailable'.
const PRIO = 'ubp-prio-'
export async function syncPriorityReminders(tickets = [], { ask = false, on = true } = {}) {
  if (Platform.OS === 'web') return 'unavailable'
  try {
    const all = await Notifications.getAllScheduledNotificationsAsync()
    await Promise.all(all.filter(n => String(n.identifier || '').startsWith(PRIO)).map(n => Notifications.cancelScheduledNotificationAsync(n.identifier)))
    if (!on) return 'off'
    let perm = await Notifications.getPermissionsAsync()
    if (!perm.granted && ask) perm = await Notifications.requestPermissionsAsync()
    if (!perm.granted) return 'denied'
    const T = Notifications.SchedulableTriggerInputTypes
    const now = Date.now()
    for (const t of tickets) {
      const e = t.event
      if (t.status !== 'valid' || !e) continue
      const doors = new Date(e.doors_at || e.starts_at).getTime()
      const at = doors - 2 * 60 * 60 * 1000
      if (!(at > now)) continue
      await Notifications.scheduleNotificationAsync({
        identifier: `${PRIO}${t.id}`,
        content: { title: 'Doors open in two hours', body: `${e.title}. Your ticket is ready in the app.` },
        trigger: { type: T.DATE, date: new Date(at) },
      })
    }
    return 'scheduled'
  } catch {
    return 'unavailable'
  }
}
