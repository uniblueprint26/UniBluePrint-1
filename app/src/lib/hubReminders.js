import { Platform } from 'react-native'
import * as Notifications from 'expo-notifications'

// Two gentle nudges for the placement hub, only if the person opts in:
// a weekday morning "tap the green button" and a Friday check-in reminder.
// Both respect quiet hours: nothing is scheduled inside them.
const PREFIX = 'ubp-hub-'

const mins = t => { const [h, m] = String(t || '0:0').split(':').map(Number); return (h || 0) * 60 + (m || 0) }
function inQuiet(at, start, end) {
  const a = mins(start), b = mins(end), x = at
  return a === b ? false : a < b ? x >= a && x < b : x >= a || x < b
}

// Returns 'scheduled' | 'off' | 'denied' | 'unavailable'.
export async function syncHubReminders({ on, quiet, quietStart, quietEnd }, { ask = false } = {}) {
  if (Platform.OS === 'web') return 'unavailable'
  try {
    const all = await Notifications.getAllScheduledNotificationsAsync()
    await Promise.all(all.filter(n => String(n.identifier || '').startsWith(PREFIX)).map(n => Notifications.cancelScheduledNotificationAsync(n.identifier)))
    if (!on) return 'off'
    let perm = await Notifications.getPermissionsAsync()
    if (!perm.granted && ask) perm = await Notifications.requestPermissionsAsync()
    if (!perm.granted) return 'denied'
    const T = Notifications.SchedulableTriggerInputTypes
    const jobs = [
      ...[2, 3, 4, 5, 6].map(weekday => ({ id: `${PREFIX}on-${weekday}`, weekday, hour: 9, minute: 15, title: 'Morning', body: 'Tap the green button when you are on.' })),
      { id: `${PREFIX}fri`, weekday: 6, hour: 15, minute: 0, title: 'Friday check-in', body: 'What shipped, what blocked you, what next. Two minutes.' },
    ]
    for (const j of jobs) {
      if (quiet && inQuiet(j.hour * 60 + j.minute, quietStart, quietEnd)) continue
      await Notifications.scheduleNotificationAsync({ identifier: j.id, content: { title: j.title, body: j.body }, trigger: { type: T.WEEKLY, weekday: j.weekday, hour: j.hour, minute: j.minute } })
    }
    return 'scheduled'
  } catch {
    return 'unavailable'
  }
}
