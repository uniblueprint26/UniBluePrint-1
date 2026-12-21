import { useEffect, useRef } from 'react'
import { AppState, Platform, View, Text, TouchableOpacity, StyleSheet } from 'react-native'
import { useSafeAreaInsets } from 'react-native-safe-area-context'
import * as Updates from 'expo-updates'
import { fonts } from '../../constants/theme'
import { useTheme } from '../../context/ThemeContext'

// Keeps the app on the latest version without anyone having to find it in a store.
//  - On start, and each time the app comes back to the front (at most every 2 minutes), it checks
//    for a new update and downloads it quietly.
//  - When one is ready, a small bar at the top says so, with a Restart button. Nothing restarts
//    while someone is in the middle of something.
//  - If the person leaves the app and comes back, the new version is applied then, because that
//    is a natural break and nothing is lost.
// It does nothing on the web, in development, or if updates are off.
const MIN_GAP_MS = 2 * 60 * 1000

export default function UpdateBanner() {
  const insets = useSafeAreaInsets()
  const { colors } = useTheme()
  const enabled = Platform.OS !== 'web' && Updates.isEnabled
  const { isUpdatePending } = Updates.useUpdates()
  const lastCheck = useRef(0)
  const pendingRef = useRef(false)
  const wentToBackground = useRef(false)
  pendingRef.current = enabled && isUpdatePending

  useEffect(() => {
    if (!enabled) return undefined
    let alive = true
    async function check() {
      const now = Date.now()
      if (now - lastCheck.current < MIN_GAP_MS || pendingRef.current) return
      lastCheck.current = now
      try {
        const r = await Updates.checkForUpdateAsync()
        if (alive && r.isAvailable) await Updates.fetchUpdateAsync()
      } catch { /* offline or no update: try again next time */ }
    }
    check()
    const sub = AppState.addEventListener('change', state => {
      if (state === 'background') { wentToBackground.current = true; return }
      if (state !== 'active') return
      if (wentToBackground.current && pendingRef.current) {
        wentToBackground.current = false
        Updates.reloadAsync().catch(() => {})
        return
      }
      wentToBackground.current = false
      check()
    })
    return () => { alive = false; sub.remove() }
  }, [enabled])

  if (!enabled || !isUpdatePending) return null
  return (
    <View pointerEvents="box-none" style={[styles.wrap, { top: insets.top + 6 }]}>
      <View style={[styles.pill, { backgroundColor: colors.chromeBg }]} accessibilityRole="alert">
        <Text style={[styles.text, { color: colors.chromeFg }]}>A new version is ready.</Text>
        <TouchableOpacity
          onPress={() => { Updates.reloadAsync().catch(() => {}) }}
          accessibilityRole="button"
          accessibilityLabel="Restart to update"
          hitSlop={8}
          style={[styles.btn, { backgroundColor: colors.chromeFg }]}
        >
          <Text style={[styles.btnText, { color: colors.chromeBg }]}>Restart</Text>
        </TouchableOpacity>
      </View>
    </View>
  )
}

const styles = StyleSheet.create({
  wrap: { position: 'absolute', left: 0, right: 0, alignItems: 'center', zIndex: 998 },
  pill: { flexDirection: 'row', alignItems: 'center', gap: 10, paddingLeft: 14, paddingRight: 6, paddingVertical: 6, borderRadius: 999 },
  text: { fontFamily: fonts.sansSemiBold, fontSize: 13 },
  btn: { paddingHorizontal: 12, paddingVertical: 6, borderRadius: 999 },
  btnText: { fontFamily: fonts.sansSemiBold, fontSize: 13 },
})
