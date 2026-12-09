import { Text, View } from 'react-native'
import { fonts, radius } from '../../constants/theme'

export function Pill({ label, bg, fg }) {
  return (
    <View style={{ backgroundColor: bg, borderRadius: radius.badge, paddingHorizontal: 10, paddingVertical: 4 }}>
      <Text style={{ fontFamily: fonts.sansSemiBold, fontSize: 11, color: fg }}>{label}</Text>
    </View>
  )
}
