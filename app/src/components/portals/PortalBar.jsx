import { Text, TouchableOpacity, View } from 'react-native'
import { useSafeAreaInsets } from 'react-native-safe-area-context'
import { ArrowLeft } from 'lucide-react-native'
import { fonts } from '../../constants/theme'
import { useTheme } from '../../context/ThemeContext'

// The top bar of the team dashboards: back arrow and the name in the middle. The longer
// reports and the tools pages use it too, so they no longer look like the old dashboards.
export default function PortalBar({ title, onBack }) {
  const { colors } = useTheme()
  const insets = useSafeAreaInsets()
  return (
    <View style={{ paddingTop: insets.top + 6, paddingBottom: 10, paddingHorizontal: 14, flexDirection: 'row', alignItems: 'center', backgroundColor: colors.chromeBg }}>
      <TouchableOpacity onPress={onBack} hitSlop={12} accessibilityRole="button" accessibilityLabel="Back" style={{ width: 40, height: 40, alignItems: 'center', justifyContent: 'center' }}>
        <ArrowLeft size={22} color={colors.chromeFg} />
      </TouchableOpacity>
      <Text accessibilityRole="header" numberOfLines={1} adjustsFontSizeToFit minimumFontScale={0.8} style={{ flex: 1, textAlign: 'center', fontFamily: fonts.serif, fontSize: 21, color: colors.chromeFg }}>{title}</Text>
      <View style={{ width: 40 }} />
    </View>
  )
}
