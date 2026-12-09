import { memo, useState } from 'react'
import {
  View,
  Text,
  Pressable,
  Platform,
  StyleSheet,
} from 'react-native'
import Image from '../../ui/Img'
import { ChevronRight } from 'lucide-react-native'
import { fonts } from '../../../constants/theme'
import { NameWithTick } from '../../ui/VerifiedTick'
import { withAlpha } from '../../../data/partnerCards'
import { UBP_TAGLINE } from '../../../data/ubpCard'
import { cardSize, ChipMark, WaveMark } from './BankCard'

// The UniBlueprint card at the top of the Lifestyle wallet. Always shown as a full card face,
// never as a stacked strip. The card is called The Standard and its member number is 0000.
// It opens the plan screen. On iPhone and Android the text shows no price (see ubpCard.js).
// The art is baked (assets/cardart/ubp.jpg) so there are no live blend layers to load.

const FG = '#F5F1E8'
export const UBP_MEMBER_NO = '0000'

function UbpCardBase({ partner, cfg, width, onPress, endLabel }) {
  const { w, h, radius, s } = cardSize(width)
  const [artFailed, setArtFailed] = useState(false)
  const [logoFailed, setLogoFailed] = useState(false)
  const pad = Math.round(14 * s)
  const logoSize = Math.round(46 * s)
  const dividerY = Math.round(h * (152 / 214))
  const label = `UniBlueprint Pro. The Standard card. Member number ${UBP_MEMBER_NO}. ${endLabel}. ${UBP_TAGLINE} Opens your plan.`
  const small = { fontFamily: fonts.sansBold, fontSize: 11, letterSpacing: 1.4, color: FG, opacity: 0.7 }

  return (
    <Pressable
      onPress={onPress}
      accessibilityRole={Platform.OS === 'web' ? undefined : 'button'}
      accessible
      accessibilityLabel={label}
      style={({ pressed }) => ({ opacity: pressed ? 0.94 : 1, alignSelf: 'center' })}
    >
      <View style={[styles.card, { width: w, height: h, borderRadius: radius, backgroundColor: '#1E3A5F' }]}>
        {!artFailed && (
          <Image source={cfg.art} resizeMode="cover" onError={() => setArtFailed(true)} style={[StyleSheet.absoluteFill, { borderRadius: radius }]} />
        )}

        {/* Logo, name and the card name */}
        <View style={{ position: 'absolute', left: pad, top: pad, flexDirection: 'row', alignItems: 'center', right: Math.round(100 * s) }}>
          <View style={[styles.ring, { padding: 3, borderRadius: Math.round(16 * s), borderColor: withAlpha(FG, 0.28), backgroundColor: 'rgba(255,255,255,0.08)' }]}>
            <View style={{ width: logoSize, height: logoSize, borderRadius: Math.round(12 * s), backgroundColor: '#1E3A5F', alignItems: 'center', justifyContent: 'center', overflow: 'hidden' }}>
              {cfg.logo && !logoFailed
                ? <Image source={cfg.logo} resizeMode="contain" onError={() => setLogoFailed(true)} style={{ width: logoSize - 6, height: logoSize - 6 }} />
                : <Text style={{ fontFamily: fonts.serif, fontSize: Math.round(18 * s), color: FG }}>UBP</Text>}
            </View>
          </View>
          <View style={{ flex: 1, minWidth: 0, marginLeft: Math.round(10 * s) }}>
            <NameWithTick name={partner.brand} verified color={FG} tickSize={Math.round(16 * s)} textStyle={{ fontFamily: fonts.serif, fontSize: Math.round(20 * s), lineHeight: Math.round(24 * s) }} />
            <Text style={[small, { marginTop: 3 }]} numberOfLines={1}>THE STANDARD</Text>
          </View>
        </View>

        {/* Chip and wave */}
        <View style={[styles.marks, { right: pad - 2, top: pad - 2 }]}>
          <ChipMark color={FG} s={s} />
          <WaveMark color={FG} size={Math.round(22 * s)} />
        </View>

        {/* Member number and plan status */}
        <View style={{ position: 'absolute', left: pad, top: Math.round(h * 0.44) }}>
          <Text style={small}>MEMBER NO.</Text>
          <Text style={[styles.number, { fontSize: Math.round(28 * s), lineHeight: Math.round(34 * s) }]} accessibilityElementsHidden importantForAccessibility="no-hide-descendants">{UBP_MEMBER_NO}</Text>
        </View>
        <View style={[styles.statusPill, { right: pad, top: Math.round(h * 0.47), borderColor: withAlpha(FG, 0.5) }]}>
          <Text style={{ fontFamily: fonts.sansBold, fontSize: 11, color: FG }} numberOfLines={1}>{endLabel}</Text>
        </View>

        {/* Tagline and the way in */}
        <View style={{ position: 'absolute', left: pad, right: pad, top: dividerY + Math.round(9 * s), bottom: pad - 2, flexDirection: 'row', alignItems: 'center', gap: 10 }}>
          <Text style={{ flex: 1, fontFamily: fonts.sansMedium, fontSize: 12, lineHeight: 16, color: FG, opacity: 0.92 }} numberOfLines={2}>{UBP_TAGLINE}</Text>
          <View style={[styles.go, { borderColor: withAlpha(FG, 0.45) }]}>
            <ChevronRight size={16} color={FG} strokeWidth={2} />
          </View>
        </View>
      </View>
    </Pressable>
  )
}

export default memo(UbpCardBase)

const styles = StyleSheet.create({
  card: { borderWidth: StyleSheet.hairlineWidth, borderColor: 'rgba(255,255,255,0.18)', shadowColor: '#000', shadowOpacity: 0.28, shadowRadius: 9, shadowOffset: { width: 0, height: 3 }, elevation: 4, overflow: 'hidden' },
  ring: { borderWidth: 1 },
  marks: { position: 'absolute', flexDirection: 'row', alignItems: 'center', gap: 8 },
  number: { fontFamily: fonts.sansBold, color: FG, letterSpacing: 6, marginTop: 1 },
  statusPill: { position: 'absolute', borderWidth: 1, borderRadius: 99, paddingHorizontal: 11, paddingVertical: 4, backgroundColor: 'rgba(255,255,255,0.08)' },
  go: { width: 30, height: 30, borderRadius: 15, borderWidth: 1, alignItems: 'center', justifyContent: 'center' },
})
