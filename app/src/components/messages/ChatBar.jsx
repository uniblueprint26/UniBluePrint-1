import { StyleSheet, Text, TouchableOpacity, View } from 'react-native'
import { useSafeAreaInsets } from 'react-native-safe-area-context'
import { ChevronLeft, MoreVertical } from 'lucide-react-native'
import { fonts } from '../../constants/theme'
import { useTheme } from '../../context/ThemeContext'
import { initialsOf } from '../../lib/campus'
import PersonPhoto from '../ui/PersonPhoto'

// The top of a conversation: the same navy bar as every other page, with the other person's
// photo and name where the wordmark normally sits.
export default function ChatBar({ title, subtitle, personId, personName, onBack, onMore }) {
  const { colors } = useTheme()
  const insets = useSafeAreaInsets()
  return (
    <View style={[s.bar, { paddingTop: insets.top + 6, backgroundColor: colors.chromeBg }]}>
      <TouchableOpacity style={s.btn} onPress={onBack} activeOpacity={0.7} accessibilityRole="button" accessibilityLabel="Go back">
        <ChevronLeft size={24} color={colors.chromeFg} strokeWidth={1.8} />
      </TouchableOpacity>
      {!!personId && (
        <View style={s.photo}>
          <Text style={s.initials}>{initialsOf(personName || title)}</Text>
          <PersonPhoto userId={personId} name={personName || title} />
        </View>
      )}
      <View style={{ flex: 1, minWidth: 0 }}>
        <Text accessibilityRole="header" numberOfLines={1} style={[s.name, { color: colors.chromeFg }]}>{title}</Text>
        {!!subtitle && <Text numberOfLines={1} style={s.sub}>{subtitle}</Text>}
      </View>
      <TouchableOpacity style={s.btn} onPress={onMore} activeOpacity={0.7} accessibilityRole="button" accessibilityLabel="More options">
        <MoreVertical size={20} color={colors.chromeFg} strokeWidth={1.8} />
      </TouchableOpacity>
    </View>
  )
}

const s = StyleSheet.create({
  bar: { flexDirection: 'row', alignItems: 'center', gap: 8, paddingHorizontal: 6, paddingBottom: 10 },
  btn: { width: 44, height: 44, alignItems: 'center', justifyContent: 'center' },
  photo: { width: 36, height: 36, borderRadius: 18, overflow: 'hidden', alignItems: 'center', justifyContent: 'center', backgroundColor: 'rgba(245,240,232,0.16)' },
  initials: { fontFamily: fonts.sansBold, fontSize: 12.5, color: '#F5F0E8' },
  name: { fontFamily: fonts.serif, fontSize: 20, includeFontPadding: false },
  sub: { fontFamily: fonts.sans, fontSize: 12.5, color: 'rgba(245,240,232,0.72)', marginTop: 1 },
})
