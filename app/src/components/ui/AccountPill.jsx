import { Text, TouchableOpacity } from 'react-native'
import { useTheme } from '../../context/ThemeContext'
import { fonts } from '../../constants/theme'

// Shown beside the title when a coach or partner page is their Profile tab: the way to their own account.
export default function AccountPill({ navigation }) {
  const { colors } = useTheme()
  return (
    <TouchableOpacity onPress={() => navigation.navigate('ProfileAccount')} activeOpacity={0.7} accessibilityRole="button" accessibilityLabel="My account"
      style={{ minHeight: 36, paddingHorizontal: 12, alignItems: 'center', justifyContent: 'center' }}>
      <Text style={{ fontFamily: fonts.sansSemiBold, fontSize: 13, color: colors.textPrimary }}>My account</Text>
    </TouchableOpacity>
  )
}
