import { useEffect } from 'react'
import { View, StyleSheet } from 'react-native'
import Animated, { useSharedValue, useAnimatedStyle, withSpring, withDelay, useReducedMotion } from 'react-native-reanimated'
import { Check } from 'lucide-react-native'
import { motion } from '../../constants/theme'

// A quick "done" moment: a teal disc pops in with a tick. Drop it over a screen for a beat, then move on.
export default function SuccessTick({ size = 84 }) {
  const v = useSharedValue(0)
  const reduce = useReducedMotion()
  useEffect(() => { v.value = reduce ? 1 : withSpring(1, motion.spring) }, [reduce, v])
  const disc = useAnimatedStyle(() => ({ opacity: v.value, transform: [{ scale: 0.6 + v.value * 0.4 }] }))
  const tick = useAnimatedStyle(() => ({ opacity: v.value, transform: [{ scale: 0.4 + v.value * 0.6 }] }))
  return (
    <View style={s.scrim} pointerEvents="auto" accessibilityLiveRegion="polite" accessibilityLabel="Done">
      <Animated.View style={[{ width: size, height: size, borderRadius: size / 2, backgroundColor: '#1E8F7A', alignItems: 'center', justifyContent: 'center' }, disc]}>
        <Animated.View style={tick}><Check size={size * 0.5} color="#F5F0E8" strokeWidth={2.6} /></Animated.View>
      </Animated.View>
    </View>
  )
}

const s = StyleSheet.create({ scrim: { ...StyleSheet.absoluteFillObject, alignItems: 'center', justifyContent: 'center', backgroundColor: 'rgba(8,18,34,0.55)' } })
