import { Platform } from 'react-native'
import * as Haptics from 'expo-haptics'
import AsyncStorage from '@react-native-async-storage/async-storage'

// Light taps for the app. One switch turns them all off (Settings, Light taps).
// Safe everywhere: does nothing on web, never throws, never makes a sound.
const KEY = 'ubp_light_taps_off'
let enabled = true
let loaded = false
const listeners = new Set()

async function load() {
  if (loaded) return
  loaded = true
  try { enabled = (await AsyncStorage.getItem(KEY)) !== '1' } catch { /* keep default */ }
  listeners.forEach(fn => fn(enabled))
}
load()

export function lightTapsEnabled() { return enabled }
export async function setLightTaps(next) {
  enabled = !!next
  listeners.forEach(fn => fn(enabled))
  try { await AsyncStorage.setItem(KEY, enabled ? '0' : '1') } catch { /* ignore */ }
}
export function subscribeLightTaps(fn) { listeners.add(fn); return () => listeners.delete(fn) }

const live = () => enabled && Platform.OS !== 'web'
export const tap = () => { if (live()) Haptics.selectionAsync().catch(() => {}) }
export const press = () => { if (live()) Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light).catch(() => {}) }
export const success = () => { if (live()) Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success).catch(() => {}) }
