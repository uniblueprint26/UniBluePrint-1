import { Pressable } from 'react-native'
import Animated, { useSharedValue, useAnimatedStyle, withTiming, useReducedMotion } from 'react-native-reanimated'
import { motion } from '../../constants/theme'

// A tap target that sinks a little when pressed, then comes back. Quiet, fast, and off when the
// person has reduced motion on. Takes the same props as Pressable; `style` goes on the outer view.
const AnimatedPressable = Animated.createAnimatedComponent(Pressable)

export default function Press({ children, style, onPressIn, onPressOut, scaleTo = motion.press, ...rest }) {
  const v = useSharedValue(1)
  const reduce = useReducedMotion()
  const anim = useAnimatedStyle(() => ({ transform: [{ scale: v.value }] }))
  return (
    <AnimatedPressable
      {...rest}
      onPressIn={e => { if (!reduce) v.value = withTiming(scaleTo, { duration: motion.fast }); onPressIn?.(e) }}
      onPressOut={e => { if (!reduce) v.value = withTiming(1, { duration: motion.base }); onPressOut?.(e) }}
      style={[anim, style]}
    >
      {children}
    </AnimatedPressable>
  )
}
