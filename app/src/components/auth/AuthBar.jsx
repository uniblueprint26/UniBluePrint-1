import { StyleSheet, TouchableOpacity, View } from 'react-native'
import { useSafeAreaInsets } from 'react-native-safe-area-context'
import { ChevronLeft } from 'lucide-react-native'
import { useTheme } from '../../context/ThemeContext'
import UBPLogo from '../ui/UBPLogo'

// The top of every signed out page (sign in, sign up, reset, check your inbox): back on the left, the
// mark in the middle, on the page colour.
export default function AuthBar({ onBack }) {
  const { colors } = useTheme()
  const insets = useSafeAreaInsets()
  return (
    <View style={[s.bar, { paddingTop: insets.top + 12 }]}>
      <TouchableOpacity onPress={onBack} style={s.btn} activeOpacity={0.7} accessibilityRole="button" accessibilityLabel="Go back">
        <ChevronLeft size={24} color={colors.textPrimary} strokeWidth={1.8} />
      </TouchableOpacity>
      <View style={s.logo}><UBPLogo height={32} color={colors.textPrimary} /></View>
      <View style={s.btn} />
    </View>
  )
}

const s = StyleSheet.create({
  bar: { flexDirection: 'row', alignItems: 'center', paddingHorizontal: 6, paddingBottom: 12 },
  btn: { width: 44, height: 44, alignItems: 'center', justifyContent: 'center' },
  logo: { flex: 1, flexDirection: 'row', justifyContent: 'center' },
})
