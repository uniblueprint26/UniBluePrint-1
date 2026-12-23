import { View, Animated, StyleSheet } from 'react-native'
import Reanimated, { useAnimatedStyle, interpolate, Extrapolation } from 'react-native-reanimated'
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

const CORNER = 96

export function TurnPage({ page, index, total, active, near, turnX, navigation, onJump, onOpenPost, data, isPro }) {
  const { colors, isDark } = useTheme()
  const styles = weeklyStyles(colors)
  const W = SCREEN_W

  const pageStyle = useAnimatedStyle(() => {
    const p = turnX.value / W - index // 0 when this page is the open one
    // A page that is out of sight needs no turning. Skipping the maths for it means only the two or
    // three pages in view are worked on each frame, not all of them.
    if (p <= -1 || p >= 0.5) return { opacity: 0 }
    const angle = interpolate(p, [0, 1], [0, -180], Extrapolation.CLAMP)
    return {
      zIndex: total - index,
      opacity: p <= -1 || p >= 0.5 ? 0 : 1,
      transform: [
        { translateX: turnX.value - index * W },
        { perspective: 1200 },
        { rotateY: `${angle}deg` },
      ],
      overflow: 'hidden',
      // A softback page bends as it lifts: the free corners round off a little.
      borderTopRightRadius: interpolate(p, [0, 0.25, 1], [0, 22, 10], Extrapolation.CLAMP),
      borderBottomRightRadius: interpolate(p, [0, 0.25, 1], [0, 22, 10], Extrapolation.CLAMP),
    }
  })
  // The bend itself: a band of light and shade along the free edge that grows as the page lifts and
  // fades once it is flat on the far side. This is what makes the paper read as curved, not stiff.
  const curlStyle = useAnimatedStyle(() => {
    const p = turnX.value / W - index
    return { opacity: p <= 0 ? 0 : interpolate(p, [0, 0.12, 0.55, 0.8], [0, 1, 0.9, 0], Extrapolation.CLAMP) }
  })
  // The corner curl: as the page starts to lift, the bottom outer corner folds over and shows the
  // back of the paper, growing until the hinge turn takes over. All strips and rotation, no native
  // module, so it ships over the air.
  const cornerStyle = useAnimatedStyle(() => {
    const p = turnX.value / W - index
    const grow = p <= 0 ? 0 : interpolate(p, [0, 0.08, 0.3, 0.6], [0, 0.45, 1, 0.2], Extrapolation.CLAMP)
    return { opacity: grow > 0 ? 1 : 0, transform: [{ scale: grow }] }
  })
  // Darkens as the page lifts, and the page underneath starts in shadow.
  const shadeStyle = useAnimatedStyle(() => {
    const p = turnX.value / W - index
    return { opacity: p >= 0 ? interpolate(p, [0, 0.5], [0, 0.4], Extrapolation.CLAMP) : interpolate(p, [-1, 0], [0.35, 0], Extrapolation.CLAMP) }
  })

  return (
    <Reanimated.View
      pointerEvents={active ? 'auto' : 'none'}
      style={[
        styles.page,
        { backgroundColor: colors.background, transformOrigin: 'left center', backfaceVisibility: 'hidden' },
        pageStyle,
      ]}
    >
      {near ? <PageContent page={page} index={index} total={total} shotRef={shotRefFor(data, index)} navigation={navigation} onJump={onJump} onOpenPost={onOpenPost} data={data} isPro={isPro} /> : null}
      <Reanimated.View pointerEvents="none" style={[StyleSheet.absoluteFill, { backgroundColor: '#000' }, shadeStyle]} />
      <Reanimated.View pointerEvents="none" style={[{ position: 'absolute', top: 0, bottom: 0, right: 0, width: 72 }, curlStyle]}>
        <LinearGradient
          colors={['rgba(0,0,0,0)', 'rgba(0,0,0,0.22)', 'rgba(255,255,255,0.20)', 'rgba(0,0,0,0.10)']}
          locations={[0, 0.5, 0.82, 1]}
          start={{ x: 0, y: 0 }}
          end={{ x: 1, y: 0 }}
          style={StyleSheet.absoluteFill}
        />
      </Reanimated.View>
      <Reanimated.View pointerEvents="none" style={[{ position: 'absolute', right: 0, bottom: 0, width: CORNER, height: CORNER, overflow: 'hidden', transformOrigin: 'right bottom' }, cornerStyle]}>
        <View style={{ position: 'absolute', width: CORNER * 1.4143, height: CORNER * 1.4143, left: CORNER / 2 - CORNER * 0.70715, top: CORNER / 2 - CORNER * 0.70715, transform: [{ rotate: '-45deg' }] }}>
          <LinearGradient colors={['rgba(0,0,0,0.30)', 'rgba(0,0,0,0)']} start={{ x: 0, y: 0.5 }} end={{ x: 0, y: 1 }} style={{ position: 'absolute', left: 0, right: 0, top: '50%', bottom: 0 }} />
          <LinearGradient colors={['#E9E2D2', '#FBF8F0']} start={{ x: 0, y: 0 }} end={{ x: 0, y: 1 }} style={{ position: 'absolute', left: 0, right: 0, top: 0, height: '50%' }} />
        </View>
      </Reanimated.View>
      <View pointerEvents="none" style={[styles.spine, { backgroundColor: isDark ? 'rgba(0,0,0,0.35)' : 'rgba(30,58,95,0.10)' }]} />
    </Reanimated.View>
  )
}

// ── Fixed 26-page structure ──────────────────────────────────────────────────
// Was 28 pages; trimmed by two, both merges rather than content cuts:
//  - campus-events-highlight (a whole page repeating just the first line of
//    campus-events-1's own list) folded into a highlight card at the top of
//    campus-events-1 — same "week's top event" treatment, no page of its own.
//  - ubp-board + week-ahead (two short bullet-list pages, identical layout)
//    combined onto one page as two stacked sections.

