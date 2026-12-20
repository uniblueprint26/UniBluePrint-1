import { useEffect } from 'react'
import Animated, { useSharedValue, useAnimatedStyle, withSequence, withTiming, useReducedMotion } from 'react-native-reanimated'
import { motion } from '../../constants/theme'

// A tab bar icon that gives a small lift when its tab is chosen, then settles. Off with reduced motion.
export default function TabIcon({ Icon, size = 22, color, focused, strokeWidth }) {
  const v = useSharedValue(1)
  const reduce = useReducedMotion()
  useEffect(() => {
    if (focused && !reduce) {
      v.value = withSequence(withTiming(1.14, { duration: motion.fast }), withTiming(1, { duration: motion.base }))
    }
  }, [focused, reduce, v])
  const style = useAnimatedStyle(() => ({ transform: [{ scale: v.value }] }))
  return (
    <Animated.View style={style}>
      <Icon size={size} color={color} {...(strokeWidth ? { strokeWidth } : {})} />
    </Animated.View>
  )
}
