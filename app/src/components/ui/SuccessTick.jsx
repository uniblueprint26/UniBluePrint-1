import { useEffect } from 'react'
import { View, Text, StyleSheet } from 'react-native'
import Animated, { useSharedValue, useAnimatedStyle, withSpring, useReducedMotion } from 'react-native-reanimated'
import { Check } from 'lucide-react-native'
import { motion } from '../../constants/theme'

// A quick "done" moment: a teal disc pops in with a tick. Drop it over a screen for a beat, then move on.
export default function SuccessTick({ size = 84, title, sub }) {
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
      {title ? <Animated.Text style={[s.title, tick]}>{title}</Animated.Text> : null}
      {sub ? <Animated.Text style={[s.sub, tick]}>{sub}</Animated.Text> : null}
    </View>
  )
}

const s = StyleSheet.create({ title: { marginTop: 18, color: '#F5F0E8', fontSize: 22, textAlign: 'center', paddingHorizontal: 32, fontWeight: '600' }, sub: { marginTop: 6, color: 'rgba(245,240,232,0.85)', fontSize: 15, textAlign: 'center', paddingHorizontal: 40 }, scrim: { ...StyleSheet.absoluteFillObject, alignItems: 'center', justifyContent: 'center', backgroundColor: 'rgba(8,18,34,0.55)' } })
