import { useEffect } from 'react'
import { View } from 'react-native'
import Animated, { useSharedValue, useAnimatedStyle, withRepeat, withTiming, useReducedMotion } from 'react-native-reanimated'
import { useTheme } from '../../context/ThemeContext'
import { smooth, radius } from '../../constants/theme'

// Quiet placeholder shapes shown while content loads. They breathe slowly (still with reduced motion).
export function Bone({ width = '100%', height = 12, round = 6, style }) {
  const { isDark } = useTheme()
  const v = useSharedValue(0.55)
  const reduce = useReducedMotion()
  useEffect(() => {
    if (reduce) { v.value = 0.7; return }
    v.value = withRepeat(withTiming(1, { duration: 900 }), -1, true)
  }, [reduce, v])
  const anim = useAnimatedStyle(() => ({ opacity: v.value }))
  return (
    <Animated.View
      style={[{ width, height, borderRadius: round, backgroundColor: isDark ? 'rgba(245,240,232,0.10)' : 'rgba(20,40,74,0.09)' }, anim, style]}
    />
  )
}

// A post-shaped placeholder: avatar, name line, two text lines, action row.
export function PostSkeleton() {
  const { colors, isDark } = useTheme()
  return (
    <View
      accessible={false}
      importantForAccessibility="no-hide-descendants"
      style={[{ marginHorizontal: 16, marginBottom: 14, padding: 16, borderRadius: radius.card, backgroundColor: colors.surface, borderWidth: 1, borderColor: isDark ? colors.border : 'rgba(20,40,74,0.06)' }, smooth]}
    >
      <View style={{ flexDirection: 'row', alignItems: 'center', gap: 12 }}>
        <Bone width={40} height={40} round={20} />
        <View style={{ flex: 1, gap: 8 }}>
          <Bone width="45%" height={12} />
          <Bone width="28%" height={10} />
        </View>
      </View>
      <View style={{ gap: 9, marginTop: 18 }}>
        <Bone width="92%" height={12} />
        <Bone width="70%" height={12} />
      </View>
      <View style={{ flexDirection: 'row', gap: 14, marginTop: 20 }}>
        <Bone width={44} height={26} round={13} />
        <Bone width={26} height={26} round={13} />
        <Bone width={26} height={26} round={13} />
      </View>
    </View>
  )
}
