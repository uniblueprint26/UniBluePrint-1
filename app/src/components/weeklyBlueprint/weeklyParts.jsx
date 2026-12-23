import { useState } from 'react'
import { View, Animated, StyleSheet, Dimensions } from 'react-native'
import Reanimated, { useAnimatedStyle, useSharedValue } from 'react-native-reanimated'
import { LinearGradient } from 'expo-linear-gradient'
import { useTheme } from '../../context/ThemeContext'
import { SCREEN_W } from './weeklyData'
import { weeklyStyles } from './weeklyStyles'
import PageContent from './PageContent'

// The screen keeps a ref to each open page so it can share the page as a picture.
function shotRefFor(data, index) {
  return data && typeof data.registerShot === 'function' ? el => data.registerShot(index, el) : undefined
}

export function MagazinePage({ page, index, total, active, near, scrollX, navigation, onJump, onOpenPost, data, isPro, reduce }) {
  const { colors, isDark } = useTheme()
  const styles = weeklyStyles(colors)
  const W = SCREEN_W
  const range = [(index - 1) * W, index * W, (index + 1) * W]
  const rotateY = scrollX.interpolate({ inputRange: range, outputRange: ['0deg', '0deg', '-62deg'], extrapolate: 'clamp' })
  const opacity = scrollX.interpolate({ inputRange: range, outputRange: [0.9, 1, 0.5], extrapolate: 'clamp' })
  const inShadow = scrollX.interpolate({ inputRange: range, outputRange: [0.32, 0, 0], extrapolate: 'clamp' })
  const outShade = scrollX.interpolate({ inputRange: range, outputRange: [0, 0, 0.4], extrapolate: 'clamp' })

  if (reduce) {
    // Reduced motion: plain paging, no turn, no fade, no shading.
    return (
      <View pointerEvents={active ? 'auto' : 'none'} style={[styles.page, { backgroundColor: colors.background }]}>
        {near ? <PageContent page={page} index={index} total={total} shotRef={shotRefFor(data, index)} navigation={navigation} onJump={onJump} onOpenPost={onOpenPost} data={data} isPro={isPro} /> : null}
        <View pointerEvents="none" style={[styles.spine, { backgroundColor: isDark ? 'rgba(0,0,0,0.35)' : 'rgba(30,58,95,0.10)' }]} />
      </View>
    )
  }

  return (
    <Animated.View
      pointerEvents={active ? 'auto' : 'none'}
      style={[
        styles.page,
        {
          backgroundColor: colors.background,
          transformOrigin: 'left center',
          transform: [{ perspective: 1000 }, { rotateY }],
          opacity,
        },
      ]}
    >
      {near ? <PageContent page={page} index={index} total={total} shotRef={shotRefFor(data, index)} navigation={navigation} onJump={onJump} onOpenPost={onOpenPost} data={data} isPro={isPro} /> : null}
      <Animated.View pointerEvents="none" style={[StyleSheet.absoluteFill, { backgroundColor: '#000', opacity: inShadow }]} />
      <Animated.View pointerEvents="none" style={[StyleSheet.absoluteFill, { backgroundColor: '#000', opacity: outShade }]} />
      {/* The fold at the spine. */}
      <View pointerEvents="none" style={[styles.spine, { backgroundColor: isDark ? 'rgba(0,0,0,0.35)' : 'rgba(30,58,95,0.10)' }]} />
    </Animated.View>
  )
}

// ── True page turn (reanimated) ─────────────────────────────────────────────
// Every page is pinned to the same spot on screen, stacked with the earlier
// pages on top. As you swipe, the top page swings about its left edge (the
// spine) like a leaf of a book, to the far side, and reveals the next page
// that was lying underneath. The turning page darkens as it lifts and the
// page underneath starts in its shadow. Runs on the UI thread. Used when
// reduced motion is off; otherwise the hinge and fade version above is used.

// The turn follows the approved page turn mockup: the page peels from its bottom corner and the fold
// sweeps across on a diagonal, with the paper rolling over a small cylinder, so you see the back of the
// page, a soft roll of light and a shadow on the page underneath. It is built from plain clipped views
// and rotations, with no native module, so it ships over the air.
//
// The page is drawn in a frame turned by the fold angle. In that frame "u" runs across the fold and the
// fold line sits at u = uf. Three pieces are drawn:
//   flat   the page up to the roll, drawn from the real page counter turned back to upright
//   back   the plain back of the paper, the part past the roll reflected over to the other side
//   shade  a shadow on the page underneath, beside the roll
// At rest the angles cancel out exactly, so the page looks and touches as it always did.

const TH0 = 0.64 // fold angle at the start, as in the mockup's softback

function smoothstep(a, b, x) {
  'worklet'
  const v = Math.min(1, Math.max(0, (x - a) / (b - a)))
  return v * v * (3 - 2 * v)
}

// Everything about the fold at progress p (0 flat, 1 fully turned), for a page W by H.
function foldGeom(p, W, H) {
  'worklet'
  const t = Math.min(1, Math.max(0, p))
  const k = W / 300
  const th = TH0 * Math.pow(1 - t, 1.1)
  let R = (20 + 28 * Math.sin(t * Math.PI) + 9 * t) * k
  R = Math.max(0.8, R * (1 - smoothstep(0.8, 1, t)))
  const nx = Math.cos(th)
  const ny = Math.sin(th)
  const um = W * nx + H * ny
  const U0 = um + 0.6
  const uf = (1 - t) * U0 + t * (-Math.PI * R / 2)
  return { t, th, R, um, uf, smin: -W * ny, hh: H * nx + W * ny }
}

const ORIGIN = '0 0'

// flow: the pages sit side by side in a scroll view (the old reader). Without it they are stacked in one
// spot and a drag drives turnX. sgSV is 1 for a turn from the bottom corner and -1 from the top corner.
export function TurnPage({ page, index, total, active, near, turnX, navigation, onJump, onOpenPost, data, isPro, flow = true, sgSV }) {
  const { colors, isDark } = useTheme()
  const styles = weeklyStyles(colors)
  const W = SCREEN_W
  const [h, setH] = useState(Math.round(Dimensions.get('window').height * 0.72))
  const hSV = useSharedValue(h)
  const paper = colors.background

  const rootStyle = useAnimatedStyle(() => {
    const p = turnX.value / W - index // 0 when this page is the open one
    // A page that is out of sight needs no work. Only the two or three in view are drawn each frame.
    if (p <= -1 || p >= 1) return { opacity: 0, zIndex: total - index }
    return flow
      ? { opacity: 1, zIndex: total - index, transform: [{ translateX: turnX.value - index * W }] }
      : { opacity: 1, zIndex: total - index }
  })
  // A turn from the top corner is the bottom corner turn drawn upside down, with the page put right way up again.
  const flipStyle = useAnimatedStyle(() => ({ transform: [{ scaleY: sgSV ? sgSV.value : 1 }] }))
  // The flat part of the page, up to and including the roll.
  const flatBox = useAnimatedStyle(() => {
    const g = foldGeom(turnX.value / W - index, W, hSV.value)
    return { width: Math.max(0, Math.min(g.uf + g.R, g.um + 2)), height: g.hh, transform: [{ rotate: `${g.th}rad` }, { translateY: g.smin }] }
  })
  const flatInner = useAnimatedStyle(() => {
    const g = foldGeom(turnX.value / W - index, W, hSV.value)
    return { transform: [{ translateY: -g.smin }, { rotate: `${-g.th}rad` }] }
  })
  // The page's own content is put right way up again when the whole turn is drawn upside down.
  const contentFlip = useAnimatedStyle(() => {
    const sg = sgSV ? sgSV.value : 1
    return { transform: [{ translateY: sg < 0 ? hSV.value : 0 }, { scaleY: sg }] }
  })
  // Light and shade across the roll itself.
  const rollStyle = useAnimatedStyle(() => {
    const g = foldGeom(turnX.value / W - index, W, hSV.value)
    return {
      width: g.R, height: g.hh,
      opacity: g.t > 0.002 ? 1 - smoothstep(0.9, 1, g.t) : 0,
      transform: [{ rotate: `${g.th}rad` }, { translateX: g.uf }, { translateY: g.smin }],
    }
  })
  // The back of the paper: the part past the roll, reflected over the roll's centre line.
  const backBox = useAnimatedStyle(() => {
    const g = foldGeom(turnX.value / W - index, W, hSV.value)
    const x0 = 2 * g.uf + Math.PI * g.R - g.um
    const wB = g.um - g.uf - Math.PI * g.R
    return {
      width: Math.max(0, wB), height: g.hh, opacity: g.t > 0.002 && wB > 1 ? 1 : 0,
      borderTopRightRadius: Math.min(g.R * 1.1, 46), borderBottomRightRadius: Math.min(g.R * 1.1, 46),
      transform: [{ rotate: `${g.th}rad` }, { translateX: x0 }, { translateY: g.smin }],
    }
  })
  const backMirror = useAnimatedStyle(() => {
    const g = foldGeom(turnX.value / W - index, W, hSV.value)
    const x0 = 2 * g.uf + Math.PI * g.R - g.um
    const u0 = g.uf + Math.PI * g.R / 2
    return { transform: [{ translateX: 2 * u0 - x0 }, { translateY: -g.smin }, { scaleX: -1 }] }
  })
  const backPage = useAnimatedStyle(() => {
    const g = foldGeom(turnX.value / W - index, W, hSV.value)
    return { transform: [{ rotate: `${-g.th}rad` }] }
  })
  const backShade = useAnimatedStyle(() => {
    const g = foldGeom(turnX.value / W - index, W, hSV.value)
    return { width: g.R * 1.6, height: g.hh, transform: [{ rotate: `${g.th}rad` }, { translateX: g.uf + Math.PI * g.R }, { translateY: g.smin }] }
  })
  // The shadow the lifted page casts on the page underneath.
  const castStyle = useAnimatedStyle(() => {
    const g = foldGeom(turnX.value / W - index, W, hSV.value)
    return {
      width: g.R * 4.5, height: g.hh,
      opacity: g.t > 0.002 ? 1 - smoothstep(0.85, 1, g.t) : 0,
      transform: [{ rotate: `${g.th}rad` }, { translateX: g.uf + g.R }, { translateY: g.smin }],
    }
  })

  const back = isDark ? '#1B2F4F' : '#FAF5EC'
  return (
    <Reanimated.View
      pointerEvents={active ? 'auto' : 'none'}
      onLayout={e => { const nh = Math.round(e.nativeEvent.layout.height); if (nh > 0 && nh !== h) { setH(nh); hSV.value = nh } }}
      style={[styles.page, { overflow: 'hidden' }, flow ? null : { position: 'absolute', left: 0, top: 0, bottom: 0 }, rootStyle]}
    >
      <Reanimated.View style={[StyleSheet.absoluteFill, flipStyle]}>
      {/* The shadow on the page underneath. Kept to the page's own outline. */}
      <View pointerEvents="none" style={StyleSheet.absoluteFill}>
        <Reanimated.View style={[s2.band, castStyle]}>
          <LinearGradient
            colors={['rgba(0,0,0,0.40)', 'rgba(0,0,0,0.17)', 'rgba(0,0,0,0.05)', 'rgba(0,0,0,0)']}
            locations={[0, 0.25, 0.6, 1]}
            start={{ x: 0, y: 0 }} end={{ x: 1, y: 0 }}
            style={StyleSheet.absoluteFill}
          />
        </Reanimated.View>
      </View>

      {/* The flat page, drawn upright inside the turned frame. */}
      <Reanimated.View style={[s2.band, { overflow: 'hidden' }, flatBox]}>
        <Reanimated.View style={[s2.band, { width: W, height: h, overflow: 'hidden', backgroundColor: paper }, flatInner]}>
          <Reanimated.View style={[StyleSheet.absoluteFill, { transformOrigin: ORIGIN }, contentFlip]}>
            {near ? <PageContent page={page} index={index} total={total} shotRef={shotRefFor(data, index)} navigation={navigation} onJump={onJump} onOpenPost={onOpenPost} data={data} isPro={isPro} /> : null}
            <View pointerEvents="none" style={[styles.spine, { backgroundColor: isDark ? 'rgba(0,0,0,0.35)' : 'rgba(30,58,95,0.10)' }]} />
          </Reanimated.View>
          <Reanimated.View pointerEvents="none" style={[s2.band, rollStyle]}>
            <LinearGradient
              colors={['rgba(0,0,0,0.10)', 'rgba(255,255,255,0.30)', 'rgba(0,0,0,0.22)']}
              locations={[0, 0.45, 1]}
              start={{ x: 0, y: 0 }} end={{ x: 1, y: 0 }}
              style={StyleSheet.absoluteFill}
            />
          </Reanimated.View>
        </Reanimated.View>
      </Reanimated.View>

      {/* The back of the page. */}
      <Reanimated.View pointerEvents="none" style={[s2.band, { overflow: 'hidden' }, backBox]}>
        <Reanimated.View style={[s2.band, { width: 0, height: 0 }, backMirror]}>
          <Reanimated.View style={[s2.band, { width: W, height: h, overflow: 'hidden', backgroundColor: back }, backPage]}>
            <Reanimated.View style={[s2.band, backShade]}>
              <LinearGradient
                colors={['rgba(0,0,0,0.24)', 'rgba(0,0,0,0.06)', 'rgba(0,0,0,0)']}
                locations={[0, 0.5, 1]}
                start={{ x: 0, y: 0 }} end={{ x: 1, y: 0 }}
                style={StyleSheet.absoluteFill}
              />
            </Reanimated.View>
          </Reanimated.View>
        </Reanimated.View>
      </Reanimated.View>
      </Reanimated.View>
    </Reanimated.View>
  )
}

const s2 = StyleSheet.create({
  band: { position: 'absolute', left: 0, top: 0, transformOrigin: ORIGIN },
})

// ── Fixed 26-page structure ──────────────────────────────────────────────────
// Was 28 pages; trimmed by two, both merges rather than content cuts:
//  - campus-events-highlight (a whole page repeating just the first line of
//    campus-events-1's own list) folded into a highlight card at the top of
//    campus-events-1 — same "week's top event" treatment, no page of its own.
//  - ubp-board + week-ahead (two short bullet-list pages, identical layout)
//    combined onto one page as two stacked sections.

