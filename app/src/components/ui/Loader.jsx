import { useEffect } from 'react'
import { View, StyleSheet } from 'react-native'
import Animated, { useSharedValue, useAnimatedStyle, withDelay, withRepeat, withSequence, withTiming, useReducedMotion } from 'react-native-reanimated'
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

export default function Loader({ size = 9, style }) {
  const { isDark } = useTheme()
  const still = useReducedMotion()
  return (
    <View
      style={[s.row, { gap: size * 0.9, paddingTop: size }, style]}
      accessible
      accessibilityRole="progressbar"
      accessibilityLabel="Loading"
    >
      {KEYS.map((k, i) => <Dot key={k} index={i} size={size} still={still} color={isDark ? DARK[i] : PILLARS[k].color} />)}
    </View>
  )
}

const s = StyleSheet.create({ row: { flexDirection: 'row', alignItems: 'center', justifyContent: 'center' } })
