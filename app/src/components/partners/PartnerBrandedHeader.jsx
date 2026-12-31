import { View, Text, StyleSheet } from 'react-native'
import Image from '../ui/Img'
import { smooth } from '../../constants/theme'

// The hero card of a partner's own page, in that partner's colours and fonts (see
// constants/partnerBrands.js). It sits under the normal AppHeader, the same as every other
// partner page (components/explore/PartnerPage.jsx).
export default function PartnerBrandedHeader({ brand, eyebrow, title, sub }) {
  return (
    <View style={[styles.block, smooth, { backgroundColor: brand.navy }]}>
      <View style={styles.top}>
        {!!brand.logo && (
          <View style={styles.logoTile}>
            <Image source={brand.logo} resizeMode="contain" style={{ width: 52, height: 52 }} accessibilityLabel={`${brand.name} logo`} />
          </View>
        )}
        <View style={[styles.brandPill, { backgroundColor: brand.orange }]}>
          <Text style={[styles.brandPillText, { fontFamily: brand.fonts.bodySemiBold, color: brand.navy }]}>{brand.name}</Text>
        </View>
      </View>
      {!!eyebrow && <Text style={[styles.eyebrow, { fontFamily: brand.fonts.bodySemiBold, color: brand.sky }]}>{eyebrow}</Text>}
      <Text accessibilityRole="header" style={[styles.title, { fontFamily: brand.fonts.headingBold, color: brand.cream }]}>{title}</Text>
      {!!sub && <Text style={[styles.sub, { fontFamily: brand.fonts.body }]}>{sub}</Text>}
      {!!brand.creditLine && <Text style={[styles.credit, { fontFamily: brand.fonts.body }]}>{brand.creditLine}</Text>}
    </View>
  )
}

const styles = StyleSheet.create({
  block: { marginHorizontal: 16, marginTop: 14, borderRadius: 24, padding: 20 },
  top: { flexDirection: 'row', alignItems: 'flex-start', justifyContent: 'space-between', marginBottom: 18 },
  logoTile: { width: 66, height: 66, borderRadius: 18, backgroundColor: '#FFFFFF', alignItems: 'center', justifyContent: 'center' },
  brandPill: { borderRadius: 999, paddingHorizontal: 12, paddingVertical: 6 },
  brandPillText: { fontSize: 12 },
  eyebrow: { fontSize: 11, letterSpacing: 1.4, textTransform: 'uppercase', marginBottom: 6 },
  title: { fontSize: 30, lineHeight: 36 },
  sub: { fontSize: 14.5, lineHeight: 22, color: 'rgba(247,249,251,0.85)', marginTop: 8 },
  credit: { fontSize: 12.5, lineHeight: 18, color: 'rgba(247,249,251,0.72)', marginTop: 14 },
})
