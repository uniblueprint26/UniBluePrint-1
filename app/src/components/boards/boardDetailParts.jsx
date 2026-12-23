import { View } from 'react-native'
import { Star } from 'lucide-react-native'
import { useTheme } from '../../context/ThemeContext'

export function Stars({ value, size = 12 }) {
  const { colors } = useTheme()
  return (
    <View style={{ flexDirection: 'row', gap: 1 }}>
      {[1, 2, 3, 4, 5].map(n => (
        <Star key={n} size={size} color={colors.accentBg} fill={n <= Math.round(value) ? colors.accentBg : 'transparent'} strokeWidth={1.4} />
      ))}
    </View>
  )
}
