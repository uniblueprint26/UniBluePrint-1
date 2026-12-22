import { StyleSheet, Text, TouchableOpacity, View } from 'react-native'
import { LinearGradient } from 'expo-linear-gradient'
import { ChevronRight } from 'lucide-react-native'
import { PartnerMark } from '../explore/ExploreParts'
import { useTheme } from '../../context/ThemeContext'
import { fonts } from '../../constants/theme'

// A partner card inside the feed. Always labelled "Partner". It wears the
// partner's own brand, the same as the Explore strip.
export default function PartnerFeedCard({ partner: p, onPress }) {
  const { isDark } = useTheme()
  const grad = isDark && p.darkGradient ? p.darkGradient : p.gradient
  const ring = isDark && p.darkRing ? p.darkRing : p.ring
  return (
    <TouchableOpacity
      activeOpacity={0.85}
      onPress={onPress}
      accessibilityRole="button"
      accessibilityLabel={`Partner. ${p.name}. ${p.blurb}`}
      style={[s.card, { backgroundColor: p.bg }, ring ? { borderWidth: 1, borderColor: ring } : null]}
    >
      {!!grad && <LinearGradient colors={grad} start={{ x: 0, y: 0 }} end={{ x: 1, y: 1 }} style={StyleSheet.absoluteFill} pointerEvents="none" />}
      <View style={[s.label, { borderColor: p.accent }]}>
        <Text style={[s.labelText, { color: p.accent, fontFamily: p.ctaFont || fonts.sansSemiBold }]}>PARTNER</Text>
      </View>
      <View style={s.row}>
        <PartnerMark partner={p} size={48} bg={p.markBg} />
        <View style={s.body}>
          <Text style={[s.name, { color: p.fg, fontFamily: p.nameFont || fonts.serif }]} numberOfLines={1}>{p.name}</Text>
          <Text style={[s.blurb, { color: p.fg, fontFamily: p.bodyFont || fonts.sans }]} numberOfLines={2}>{p.blurb}</Text>
        </View>
        <View style={[s.cta, { backgroundColor: p.ctaBg }]}>
          <Text style={[s.ctaText, { color: p.ctaFg, fontFamily: p.ctaFont || fonts.sansSemiBold }]}>{p.cta}</Text>
          <ChevronRight size={14} color={p.ctaFg} strokeWidth={2.4} />
        </View>
      </View>
    </TouchableOpacity>
  )
}

const s = StyleSheet.create({
  card: { marginHorizontal: 16, marginVertical: 8, borderRadius: 18, padding: 16, overflow: 'hidden' },
  label: { alignSelf: 'flex-start', borderWidth: 1, borderRadius: 8, paddingHorizontal: 8, paddingVertical: 2, marginBottom: 12 },
  labelText: { fontSize: 10, letterSpacing: 1.4 },
  row: { flexDirection: 'row', alignItems: 'center', gap: 12 },
  body: { flex: 1 },
  name: { fontSize: 20, lineHeight: 26 },
  blurb: { fontSize: 13, lineHeight: 18, marginTop: 2, opacity: 0.8 },
  cta: { flexDirection: 'row', alignItems: 'center', gap: 2, borderRadius: 14, paddingHorizontal: 12, paddingVertical: 8 },
  ctaText: { fontSize: 13 },
})
