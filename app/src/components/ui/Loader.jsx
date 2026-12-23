import { useEffect } from 'react'
import { View, StyleSheet } from 'react-native'
import Svg, { Circle } from 'react-native-svg'
import Animated, { useSharedValue, useAnimatedStyle, withDelay, withRepeat, withSequence, withTiming, useReducedMotion, Easing, interpolate } from 'react-native-reanimated'
import { useTheme } from '../../context/ThemeContext'
import { PILLARS } from '../../constants/pillars'

// The UBP loader: five dots, one for each pillar, that rise in turn. Use it where a section or page is
// waiting on data. (Small spinners inside buttons stay as the plain system spinner.)
const KEYS = ['foundation', 'elevation', 'lifestyle', 'campus', 'course']
const DARK = ['#8FB0E8', '#B3A3EE', '#F28A98', '#EC9A74', '#62C5B3']

function Dot({ color, index, size, still }) {
  const v = useSharedValue(0)
  useEffect(() => {
    if (still) { v.value = 0.5; return }
    v.value = withDelay(index * 110, withRepeat(withSequence(withTiming(1, { duration: 380 }), withTiming(0, { duration: 380 }), withTiming(0, { duration: 330 })), -1))
  }, [still, index, v])
  const style = useAnimatedStyle(() => ({ opacity: 0.4 + v.value * 0.6, transform: [{ translateY: -v.value * size * 0.7 }, { scale: 1 + v.value * 0.15 }] }))
  return <Animated.View style={[{ width: size, height: size, borderRadius: size / 2, backgroundColor: color }, style]} />
}

// The stamp ring: five arcs, one for each pillar, turning slowly like a stamp being inked.
function StampRing({ size, colors, still }) {
  const turn = useSharedValue(0)
  useEffect(() => {
    if (still) { turn.value = 0; return }
    turn.value = withRepeat(withTiming(360, { duration: 1500, easing: Easing.linear }), -1)
  }, [still, turn])
  const style = useAnimatedStyle(() => ({ transform: [{ rotate: `${turn.value}deg` }] }))
  const r = 20
  const c = 2 * Math.PI * r
  const seg = c / 5
  return (
    <Animated.View style={[{ width: size, height: size }, style]}>
      <Svg width={size} height={size} viewBox="0 0 50 50">
        {colors.map((col, i) => (
          <Circle key={i} cx="25" cy="25" r={r} fill="none" stroke={col} strokeWidth="4.5" strokeLinecap="round"
            strokeDasharray={`${seg - 5} ${c - seg + 5}`} strokeDashoffset={-i * seg} rotation="-90" origin="25, 25" />
        ))}
      </Svg>
    </Animated.View>
  )
}

// The underline sweep: a thin line under the page title with a bright stretch that slides across.
function Sweep({ width, colors, still }) {
  const t = useSharedValue(0)
  useEffect(() => {
    if (still) { t.value = 0.5; return }
    t.value = withRepeat(withTiming(1, { duration: 1300, easing: Easing.inOut(Easing.quad) }), -1, true)
  }, [still, t])
  const style = useAnimatedStyle(() => ({ transform: [{ translateX: interpolate(t.value, [0, 1], [0, width * 0.66]) }] }))
  return (
    <View style={{ width, height: 3, borderRadius: 2, overflow: 'hidden', backgroundColor: 'rgba(120,140,170,0.25)' }}>
      <Animated.View style={[{ width: width * 0.34, height: 3, borderRadius: 2, flexDirection: 'row', overflow: 'hidden' }, style]}>
        {colors.map((c, i) => <View key={i} style={{ flex: 1, backgroundColor: c }} />)}
      </Animated.View>
    </View>
  )
}

// variant: 'dots' (default, for sections and pages), 'stamp' (a ring, for a whole screen waiting)
// or 'sweep' (a thin line, for a quick refresh under a title).
export default function Loader({ size = 9, style, variant = 'dots' }) {
  const { isDark } = useTheme()
  const still = useReducedMotion()
  const colors = KEYS.map((k, i) => (isDark ? DARK[i] : PILLARS[k].color))
  if (variant === 'stamp') {
    return (
      <View style={[s.row, style]} accessible accessibilityRole="progressbar" accessibilityLabel="Loading">
        <StampRing size={size * 4} colors={colors} still={still} />
      </View>
    )
  }
  if (variant === 'sweep') {
    return (
      <View style={[s.row, style]} accessible accessibilityRole="progressbar" accessibilityLabel="Loading">
        <Sweep width={size * 12} colors={colors} still={still} />
      </View>
    )
  }
  return (
    <View
      style={[s.row, { gap: size * 0.9, paddingTop: size }, style]}
      accessible
      accessibilityRole="progressbar"
      accessibilityLabel="Loading"
    >
      {KEYS.map((k, i) => <Dot key={k} index={i} size={size} still={still} color={colors[i]} />)}
    </View>
  )
}

const s = StyleSheet.create({ row: { flexDirection: 'row', alignItems: 'center', justifyContent: 'center' } })
