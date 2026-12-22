import { Platform } from 'react-native'
import * as Haptics from 'expo-haptics'
import { lightTapsEnabled } from '../../../lib/haptics'

// Small safe wrappers. Haptics only run on a real phone, never throw, never sound,
// and stay off when the person has switched Light taps off in Settings.
const on = () => Platform.OS !== 'web' && lightTapsEnabled()

export function tick() { if (on()) Haptics.selectionAsync().catch(() => {}) }
export function light() { if (on()) Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light).catch(() => {}) }
export function medium() { if (on()) Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium).catch(() => {}) }
export function heavy() { if (on()) Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Heavy).catch(() => {}) }
export function done() { if (on()) Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success).catch(() => {}) }
