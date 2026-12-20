import { useEffect, useMemo, useRef, useState } from 'react'
import { View, Animated, Easing, Image, Platform, StyleSheet, AccessibilityInfo, useWindowDimensions } from 'react-native'
import AsyncStorage from '@react-native-async-storage/async-storage'
import { LinearGradient } from 'expo-linear-gradient'
import { useTheme } from '../../context/ThemeContext'

/**
 * LoadingScreen: the app's single splash and loading surface (splash design I).
 *
 * Frame 0 draws the same cream lockup as the native splash (assets/splash.png, contain,
 * on navy), so the hand over from the phone's own splash is invisible. It dissolves into a
 * faint blueprint grid with corner marks, the grid lines draw, UBP blooms out of a soft
 * light, a cream shine crosses it, the grid fades away, then an underline, UniBlueprint and
 * "EST. 2026" settle in and hold.
 *
 * Runs:
 *   full  about 2.7s   first launch of the app on this phone
 *   fast  about 1.7s   every later cold start, and reduced motion shows the final frame for 0.6s
 *   still no animation: any later mount in the same session (the auth wait, SlowLoad). It shows
 *                      the final frame, so the screen never replays or flickers.
 * The total never goes past 3 seconds.
 *
 * Image only: it must be safe to render before the brand fonts have loaded (see App.jsx), so
 * there is no live Text. Pictures are in assets/splash. Core Animated with the native driver.
 *
 * Props: still shows only the final frame, never the run (the loading screen the navigator shows
 * after the intro, so the intro can never play twice). onShown() fires once the first frame is on screen (App.jsx hides the native splash
 * then). onDone() fires when the run has finished (App.jsx holds the first screen until then).
 */
const SEEN_KEY = 'ubp_splash_seen_v1'
const FULL_MS = 2700
const FAST_MS = 1700
const REDUCED_MS = 600

// One shared timeline, in seconds of a 2.7s run. Every piece reads from it.
const K = {
  f0Out: [0.25, 0.55],
  gridIn: [0.3, 0.7],
  vDraw: [0.35, 0.85],
  hDraw: [0.45, 0.95],
  glow: [0.5, 1.0],
  ubp: [0.6, 1.05],
  shine: [0.95, 1.5],
  gridOut: [1.2, 1.7],
  line: [1.25, 1.6],
  name: [1.45, 1.85],
  est: [1.6, 2.0],
}
const TOTAL = 2.7

// The web build never plays the intro: a page load should not wait for it.
let playedThisSession = Platform.OS === 'web' && !process.env.EXPO_PUBLIC_FORCE_SPLASH

export default function LoadingScreen({ onShown, onDone, still = false }) {
  const { colors } = useTheme()
  const { width: W, height: H } = useWindowDimensions()
  const isStill = still || playedThisSession
  const t = useRef(new Animated.Value(isStill ? 1 : 0)).current
  const [mode, setMode] = useState(isStill ? 'still' : 'pending')
  const shown = useRef(false)

  // Decide the run once.
  useEffect(() => {
    if (mode !== 'pending') return undefined
    let cancelled = false
    ;(async () => {
      let seen = false
      let reduce = false
      try {
        const [flag, rm] = await Promise.race([
          Promise.all([AsyncStorage.getItem(SEEN_KEY), AccessibilityInfo.isReduceMotionEnabled()]),
          new Promise((resolve) => setTimeout(() => resolve([null, false]), 150)),
        ])
        seen = flag === '1'
        reduce = !!rm
      } catch { /* default to the full run */ }
      if (cancelled) return
      setMode(reduce ? 'reduced' : seen ? 'fast' : 'full')
    })()
    return () => { cancelled = true }
  }, [mode])

  // Play it.
  useEffect(() => {
    if (mode === 'pending') return undefined
    if (mode === 'still') { t.setValue(1); return undefined }
    let timer = null
    let anim = null
    const finish = () => {
      playedThisSession = true
      AsyncStorage.setItem(SEEN_KEY, '1').catch(() => {})
      onDone?.()
    }
    if (mode === 'reduced') {
      t.setValue(1)
      timer = setTimeout(finish, REDUCED_MS)
    } else {
      const ms = Math.min(mode === 'fast' ? FAST_MS : FULL_MS, 3000)
      t.setValue(0)
      anim = Animated.timing(t, { toValue: 1, duration: ms, easing: Easing.linear, useNativeDriver: true })
      anim.start(({ finished }) => { if (finished) finish() })
    }
    return () => { if (timer) clearTimeout(timer); if (anim) anim.stop() }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [mode])

  const L = Math.min(W * 0.66, 340)           // underline width, the width of the lockup
  const ubpW = L * 0.735
  const ubpH = ubpW * (450 / 1176)
  const nameW = L * 0.9775
  const nameH = nameW * (256 / 1564)
  const estW = L * 0.3
  const estH = estW * (59 / 520)
  const blockH = ubpH + 26 + 2 + 22 + nameH + 18 + estH
  const top = (H - blockH) / 2

  // Interpolate a [from, to] pair of seconds into 0..1 on the shared timeline.
  const seg = (pair, out = [0, 1]) => t.interpolate({
    inputRange: [0, pair[0] / TOTAL, pair[1] / TOTAL, 1],
    outputRange: [out[0], out[0], out[1], out[1]],
    extrapolate: 'clamp',
  })

  const gridStep = 30
  const cols = useMemo(() => Array.from({ length: Math.ceil(W / gridStep) + 1 }, (_, i) => i * gridStep), [W])
  const rows = useMemo(() => Array.from({ length: Math.ceil(H / gridStep) + 1 }, (_, i) => i * gridStep), [H])

  const f0 = seg(K.f0Out, [1, 0])
  const gridIn = seg(K.gridIn)
  const gridOut = seg(K.gridOut, [1, 0])
  const gridOpacity = Animated.multiply(gridIn, gridOut)
  const vScale = seg(K.vDraw)
  const hScale = seg(K.hDraw)
  const glowO = t.interpolate({
    inputRange: [0, K.glow[0] / TOTAL, K.glow[1] / TOTAL, 1.7 / TOTAL, 1],
    outputRange: [0, 0, 0.55, 0.35, 0.28],
    extrapolate: 'clamp',
  })
  const glowS = seg(K.glow, [0.6, 1.05])
  const ubpO = seg(K.ubp)
  const ubpS = seg(K.ubp, [0.94, 1])
  const shineX = seg(K.shine, [-ubpW * 0.5, ubpW * 1.4])
  const shineO = t.interpolate({
    inputRange: [0, K.shine[0] / TOTAL, (K.shine[0] + 0.1) / TOTAL, (K.shine[1] - 0.1) / TOTAL, K.shine[1] / TOTAL, 1],
    outputRange: [0, 0, 1, 1, 0, 0],
    extrapolate: 'clamp',
  })
  const lineS = seg(K.line)
  const nameO = seg(K.name)
  const nameY = seg(K.name, [8, 0])
  const estO = seg(K.est)

  const stylesList = styles(colors)

  return (
    <View
      style={stylesList.root}
      accessible
      accessibilityLabel="UniBlueprint is loading"
      onLayout={() => { if (!shown.current) { shown.current = true; onShown?.() } }}
    >
      {/* The scene. Hidden until the run is decided so frame 0 is only the lockup. */}
      {mode !== 'pending' && (
        <>
          {/* Blueprint grid */}
          <Animated.View pointerEvents="none" style={[StyleSheet.absoluteFill, { opacity: gridOpacity }]}>
            <Animated.View style={[StyleSheet.absoluteFill, { transform: [{ scaleY: vScale }], transformOrigin: 'top' }]}>
              {cols.map((x) => <View key={`v${x}`} style={[stylesList.vLine, { left: x }]} />)}
            </Animated.View>
            <Animated.View style={[StyleSheet.absoluteFill, { transform: [{ scaleX: hScale }], transformOrigin: 'left' }]}>
              {rows.map((y) => <View key={`h${y}`} style={[stylesList.hLine, { top: y }]} />)}
            </Animated.View>
            {/* Corner marks */}
            <View style={[stylesList.mark, { top: 44, left: 24 }]}><View style={stylesList.markH} /><View style={stylesList.markV} /></View>
            <View style={[stylesList.mark, { top: 44, right: 24, transform: [{ scaleX: -1 }] }]}><View style={stylesList.markH} /><View style={stylesList.markV} /></View>
            <View style={[stylesList.mark, { bottom: 44, left: 24, transform: [{ scaleY: -1 }] }]}><View style={stylesList.markH} /><View style={stylesList.markV} /></View>
            <View style={[stylesList.mark, { bottom: 44, right: 24, transform: [{ scale: -1 }] }]}><View style={stylesList.markH} /><View style={stylesList.markV} /></View>
          </Animated.View>

          {/* Soft light behind UBP */}
          <Animated.Image
            source={require('../../../assets/splash/glow.png')}
            pointerEvents="none"
            style={{
              position: 'absolute', width: L * 1.7, height: L * 1.7,
              left: (W - L * 1.7) / 2, top: top + ubpH / 2 - L * 0.85,
              opacity: glowO, transform: [{ scale: glowS }],
            }}
          />

          {/* UBP, with the shine crossing it */}
          <Animated.View style={{ position: 'absolute', left: (W - ubpW) / 2, top, width: ubpW, height: ubpH, opacity: ubpO, transform: [{ scale: ubpS }] }}>
            <Image source={require('../../../assets/splash/ubp.png')} style={{ width: ubpW, height: ubpH }} resizeMode="contain" />
            <View style={StyleSheet.absoluteFill} pointerEvents="none">
              <View style={{ flex: 1, overflow: 'hidden' }}>
                <Animated.View style={{ position: 'absolute', top: -ubpH * 0.3, bottom: -ubpH * 0.3, width: ubpW * 0.28, opacity: shineO, transform: [{ translateX: shineX }, { rotate: '20deg' }] }}>
                  <LinearGradient
                    colors={['rgba(251,246,232,0)', 'rgba(251,246,232,0.10)', 'rgba(255,252,242,0.32)', 'rgba(251,246,232,0.10)', 'rgba(251,246,232,0)']}
                    locations={[0, 0.3, 0.5, 0.7, 1]}
                    start={{ x: 0, y: 0 }} end={{ x: 1, y: 0 }}
                    style={StyleSheet.absoluteFill}
                  />
                </Animated.View>
              </View>
            </View>
          </Animated.View>

          {/* Underline */}
          <Animated.View style={{ position: 'absolute', left: (W - L) / 2, top: top + ubpH + 26, width: L, height: 1.5, backgroundColor: '#F5F0E8', transform: [{ scaleX: lineS }] }} />

          {/* UniBlueprint */}
          <Animated.Image
            source={require('../../../assets/splash/name.png')}
            style={{ position: 'absolute', left: (W - nameW) / 2, top: top + ubpH + 26 + 2 + 22, width: nameW, height: nameH, opacity: nameO, transform: [{ translateY: nameY }] }}
            resizeMode="contain"
          />

          {/* EST. 2026 with a hairline each side */}
          <Animated.View style={{ position: 'absolute', left: 0, right: 0, top: top + ubpH + 26 + 2 + 22 + nameH + 18, height: estH, flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 12, opacity: estO }}>
            <View style={{ width: L * 0.16, height: StyleSheet.hairlineWidth, backgroundColor: 'rgba(245,240,232,0.55)' }} />
            <Image source={require('../../../assets/splash/est.png')} style={{ width: estW, height: estH }} resizeMode="contain" />
            <View style={{ width: L * 0.16, height: StyleSheet.hairlineWidth, backgroundColor: 'rgba(245,240,232,0.55)' }} />
          </Animated.View>
        </>
      )}

      {/* Frame 0: the same lockup the phone shows as its own splash */}
      <Animated.Image
        source={require('../../../assets/splash.png')}
        pointerEvents="none"
        resizeMode="contain"
        style={[StyleSheet.absoluteFill, { width: '100%', height: '100%', opacity: mode === 'pending' ? 1 : mode === 'still' || mode === 'reduced' ? 0 : f0 }]}
      />
    </View>
  )
}

function styles(colors) {
  return StyleSheet.create({
    root: { flex: 1, backgroundColor: colors.chromeBg, overflow: 'hidden' },
    vLine: { position: 'absolute', top: 0, bottom: 0, width: StyleSheet.hairlineWidth, backgroundColor: 'rgba(245,240,232,0.13)' },
    hLine: { position: 'absolute', left: 0, right: 0, height: StyleSheet.hairlineWidth, backgroundColor: 'rgba(245,240,232,0.13)' },
    mark: { position: 'absolute', width: 18, height: 18 },
    markH: { position: 'absolute', top: 0, left: 0, width: 18, height: 1.5, backgroundColor: 'rgba(245,240,232,0.5)' },
    markV: { position: 'absolute', top: 0, left: 0, width: 1.5, height: 18, backgroundColor: 'rgba(245,240,232,0.5)' },
  })
}
