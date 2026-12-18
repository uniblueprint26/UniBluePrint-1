import { View, Text, TouchableOpacity, Linking, StyleSheet } from 'react-native'
import { ExternalLink } from 'lucide-react-native'
import UbpStamp from '../ui/UbpStamp'
import { useTheme } from '../../context/ThemeContext'
import { fonts } from '../../constants/theme'

// Starter posts written by UBP (constants/starterPosts.js). Each carries the From UBP
// stamp. Shown on a board while it has few real posts.
export default function StarterPosts({ posts }) {
  const { colors } = useTheme()
  if (!posts?.length) return null
  return (
    <View style={s.wrap}>
      <Text style={[s.heading, { color: colors.textSecondary }]}>To get you started</Text>
      {posts.map(p => (
        <View key={p.id} style={[s.card, { backgroundColor: colors.surface, borderColor: colors.border }]}>
          <UbpStamp label="From UBP" />
          <Text style={[s.title, { color: colors.textPrimary }]} accessibilityRole="header">{p.title}</Text>
          <Text style={[s.body, { color: colors.textSecondary }]}>{p.body}</Text>
          {!!p.link && (
            <TouchableOpacity
              onPress={() => Linking.openURL(p.link.url).catch(() => {})}
              style={s.link}
              accessibilityRole="link"
              accessibilityLabel={`${p.link.label}. Opens in your browser`}
            >
              <Text style={[s.linkText, { color: colors.textPrimary }]}>{p.link.label}</Text>
              <ExternalLink size={14} color={colors.textPrimary} strokeWidth={1.8} />
            </TouchableOpacity>
          )}
        </View>
      ))}
    </View>
  )
}

const s = StyleSheet.create({
  wrap: { marginTop: 20, gap: 10 },
  heading: { fontFamily: fonts.sansSemiBold, fontSize: 13 },
  card: { borderWidth: 1, borderRadius: 16, padding: 14, gap: 8 },
  title: { fontFamily: fonts.sansSemiBold, fontSize: 16, lineHeight: 22 },
  body: { fontFamily: fonts.sans, fontSize: 14.5, lineHeight: 21 },
  link: { flexDirection: 'row', alignItems: 'center', gap: 6, minHeight: 44, alignSelf: 'flex-start' },
  linkText: { fontFamily: fonts.sansSemiBold, fontSize: 14.5, textDecorationLine: 'underline' },
})
