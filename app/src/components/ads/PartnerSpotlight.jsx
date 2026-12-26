import { View, Text, StyleSheet } from 'react-native'
import { Image } from 'expo-image'
import { LinearGradient } from 'expo-linear-gradient'
import { ChevronRight } from 'lucide-react-native'
import Press from '../ui/Press'
import { ORBITS } from '../../constants/partnerBrands'

// Partner spotlight on the Ad Board. One partner at a time, drawn in the partner's own colours (the
// same in light and dark, like the Weekly Blueprint cover). Today it is Orbits, the jobs app for
// students. Every line follows Orbits' own words. No claims or numbers on their behalf.
// Tap anywhere to open the partner page, where the store links live.
export default function PartnerSpotlight({ onPress }) {
  return (
    <Press
      onPress={onPress}
      accessibilityRole="button"
      accessibilityLabel="Partner spotlight: Orbits, jobs for students. Join Orbits."
      scaleTo={0.985}
      style={s.card}
    >
      <LinearGradient colors={[ORBITS.indigoMid, ORBITS.indigo, ORBITS.indigoDeep]} start={{ x: 0, y: 0 }} end={{ x: 1, y: 1 }} style={StyleSheet.absoluteFill} />
      <Text style={s.eyebrow}>PARTNER SPOTLIGHT</Text>
      <View style={s.row}>
        <View style={s.logoTile}>
          <Image source={require('../../../assets/partners/orbits/logo.png')} style={s.logo} contentFit="contain" accessible={false} />
        </View>
        <View style={s.text}>
          <Text style={s.title}>Orbits</Text>
          <Text style={s.tag}>Jobs for students. Find your orbit.</Text>
        </View>
      </View>
      <Text style={s.body}>Skip the CV. Build one living profile, apply in the app and find local student jobs.</Text>
      <View style={s.cta}>
        <Text style={s.ctaText}>Join Orbits</Text>
        <ChevronRight size={16} color={ORBITS.indigo} strokeWidth={2.4} />
      </View>
    </Press>
  )
}

const s = StyleSheet.create({
  card: { borderRadius: 22, overflow: 'hidden', padding: 20, borderWidth: 1, borderColor: 'rgba(126,192,248,0.28)' },
  eyebrow: { fontFamily: ORBITS.fonts.bodySemi, fontSize: 11, letterSpacing: 1.6, color: ORBITS.lilac, marginBottom: 14 },
  row: { flexDirection: 'row', alignItems: 'center', gap: 14 },
  logoTile: { width: 96, height: 60, borderRadius: 14, backgroundColor: ORBITS.paper, alignItems: 'center', justifyContent: 'center' },
  logo: { width: 80, height: 32 },
  text: { flex: 1 },
  title: { fontFamily: ORBITS.fonts.heading, fontSize: 24, color: ORBITS.paper },
  tag: { fontFamily: ORBITS.fonts.body, fontSize: 14, lineHeight: 19, color: 'rgba(240,239,237,0.82)', marginTop: 2 },
  body: { fontFamily: ORBITS.fonts.body, fontSize: 15, lineHeight: 22, color: 'rgba(240,239,237,0.9)', marginTop: 16 },
  cta: { alignSelf: 'flex-start', flexDirection: 'row', alignItems: 'center', gap: 4, height: 44, paddingLeft: 20, paddingRight: 14, borderRadius: 22, backgroundColor: ORBITS.sky, marginTop: 18 },
  ctaText: { fontFamily: ORBITS.fonts.bodySemi, fontSize: 15, color: ORBITS.indigo },
})
