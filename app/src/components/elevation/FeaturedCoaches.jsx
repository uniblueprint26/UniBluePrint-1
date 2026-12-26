import { useRef, useState } from 'react'
import {
  View,
  Text,
  Pressable,
  ScrollView,
  Platform,
  StyleSheet,
  useWindowDimensions,
} from 'react-native'
import Image from '../ui/Img'
import { LinearGradient } from 'expo-linear-gradient'
import { fonts } from '../../constants/theme'
import { useTheme } from '../../context/ThemeContext'
import { NameWithTick } from '../ui/VerifiedTick'
import { coachDisplayName, coachFirstName, coachTagline, coachChips, coachAvailability } from '../../lib/coachDisplay'
import AvailabilityBadge from './AvailabilityBadge'
import { pillarTint } from '../../constants/pillarTints'

// Featured coach hero cards: swipe sideways, one coach at a time, snap, the
// neighbours peek in at the edges, dots below. Tall portrait cards (about 3 wide
// to 4.1 high). Each card shows the photo, the name large in the display font with
// the verified tick, and the tagline (the speciality when there is no tagline).

export const HERO_ASPECT = 4.1 / 3
// An Image must be given an explicit width and height to fill its box on the web build.
const FILL = { position: 'absolute', left: 0, top: 0, width: '100%', height: '100%' }

export function CoachHeroCard({ coach, width, aspect = HERO_ASPECT, onPress, style }) {
  const { isDark } = useTheme()
  const height = Math.round(width * aspect)
  const raw = coach.cardImage || coach.heroImage
  const src = typeof raw === 'string' ? { uri: raw } : raw
  const contain = coach.cardFit === 'contain'
  const tint = pillarTint('elevation', isDark)
  const name = coachDisplayName(coach)
  const tagline = coachTagline(coach)
  const chips = coachChips(coach)
  const status = coachAvailability(coach)
  const big = width >= 220
  const soon = coach.comingSoon === true
  const body = (
    <View style={[styles.card, { width, height, borderRadius: 22, backgroundColor: contain ? (coach.cardBg || '#1E1B2E') : '#1E1B2E' }, style]}>
      {src ? (
        <Image
          source={src}
          resizeMode={contain ? 'contain' : 'cover'}
          style={contain ? { position: 'absolute', left: 0, top: '14%', height: '56%', width: '100%' } : FILL}
          accessibilityIgnoresInvertColors
        />
      ) : (
        <View style={[StyleSheet.absoluteFill, { backgroundColor: tint, alignItems: 'center', justifyContent: 'center' }]}>
          <Text style={{ fontFamily: fonts.serif, fontSize: 64, color: '#FFFFFF', opacity: 0.9 }}>{name.slice(0, 1)}</Text>
        </View>
      )}
      <LinearGradient
        pointerEvents="none"
        colors={['rgba(0,0,0,0)', 'rgba(0,0,0,0.5)', 'rgba(0,0,0,0.88)']}
        locations={[0.3, 0.6, 1]}
        style={StyleSheet.absoluteFill}
      />
      {!!status && !soon && <AvailabilityBadge coach={coach} variant="photo" style={styles.status} />}
      <View style={[styles.text, { padding: big ? 18 : 14 }]}>
        <NameWithTick
          name={name}
          verified={coach.verified !== false}
          color="#FFFFFF"
          tickSize={big ? 20 : 17}
          textStyle={{ fontFamily: fonts.serif, fontSize: big ? 28 : 22, lineHeight: big ? 32 : 26 }}
        />
        {!!tagline && (
          <Text style={{ fontFamily: fonts.sansMedium, fontSize: big ? 13.5 : 12.5, lineHeight: big ? 19 : 17, color: 'rgba(255,255,255,0.94)', marginTop: 6 }} numberOfLines={chips.length ? 2 : 3}>{tagline}</Text>
        )}
        {chips.length > 0 && (
          <View style={styles.chips}>
            {chips.map(c => (
              <View key={c} style={styles.chip}>
                <Text style={{ fontFamily: fonts.sansSemiBold, fontSize: 11, color: '#FFFFFF' }} numberOfLines={1}>{c}</Text>
              </View>
            ))}
          </View>
        )}
      </View>
      {soon && (
        <View pointerEvents="none" style={[StyleSheet.absoluteFill, styles.soonVeil]}>
          <View style={styles.soonPill}>
            <Text style={styles.soonText}>Coming soon</Text>
          </View>
        </View>
      )}
    </View>
  )
  if (soon) {
    return (
      <View accessible accessibilityLabel={`${name}. Coming soon.`} style={{ opacity: 0.95 }}>
        {body}
      </View>
    )
  }
  if (!onPress) return body
  return (
    <Pressable onPress={onPress} accessible accessibilityRole={Platform.OS === 'web' ? undefined : 'button'} accessibilityLabel={`${name}. ${tagline}.${status ? ` ${status.label}.` : ""} View profile`}>
      {body}
    </Pressable>
  )
}

export default function FeaturedCoaches({ coaches, onOpen }) {
  const { colors } = useTheme()
  const { width } = useWindowDimensions()
  const cardW = Math.min(Math.round(width * 0.68), 300)
  const gap = 12
  const side = Math.round((width - cardW) / 2)
  const [index, setIndex] = useState(0)
  const ref = useRef(null)
  if (!coaches || coaches.length === 0) return null
  const current = coaches[Math.min(index, coaches.length - 1)]

  return (
    <View>
      <ScrollView
        ref={ref}
        horizontal
        showsHorizontalScrollIndicator={false}
        snapToInterval={cardW + gap}
        snapToAlignment="start"
        decelerationRate="fast"
        scrollEventThrottle={16}
        onScroll={e => setIndex(Math.max(0, Math.min(coaches.length - 1, Math.round(e.nativeEvent.contentOffset.x / (cardW + gap)))))}
        contentContainerStyle={{ paddingHorizontal: side, columnGap: gap }}
        accessibilityLabel="Featured coaches, swipe sideways"
      >
        {/* Only the card on screen and the ones beside it are built. Each holds a large
            portrait photo, and building every coach at once uses a lot of memory. */}
        {coaches.map((c, i) => (
          Math.abs(i - index) <= 2 ? (
            <View key={c.id} style={{ opacity: i === index ? 1 : 0.72 }}>
              <CoachHeroCard coach={c} width={cardW} onPress={c.comingSoon === true ? undefined : () => onOpen(c)} />
            </View>
          ) : (
            <View key={c.id} style={{ width: cardW }} />
          )
        ))}
      </ScrollView>

      <View style={styles.dots} accessibilityElementsHidden importantForAccessibility="no-hide-descendants">
        {coaches.map((c, i) => (
          <View key={c.id} style={[styles.dot, { backgroundColor: i === index ? colors.textPrimary : colors.border, width: i === index ? 18 : 6 }]} />
        ))}
      </View>

      {current.comingSoon === true ? (
        <View
          accessibilityRole="text"
          accessibilityLabel={`${coachFirstName(current)} is coming soon`}
          style={[styles.btn, { width: cardW, backgroundColor: colors.border, opacity: 0.7 }]}
        >
          <Text style={{ fontFamily: fonts.sansBold, fontSize: 16, color: colors.textSecondary }}>Coming soon</Text>
        </View>
      ) : (
        <Pressable
          onPress={() => onOpen(current)}
          accessibilityRole="button"
          accessibilityLabel={`Meet ${coachFirstName(current)}`}
          style={[styles.btn, { width: cardW, backgroundColor: colors.accentBg }]}
        >
          <Text style={{ fontFamily: fonts.sansBold, fontSize: 16, color: colors.accentFg }}>{`Meet ${coachFirstName(current)}`}</Text>
        </Pressable>
      )}
    </View>
  )
}

const styles = StyleSheet.create({
  soonVeil: { backgroundColor: 'rgba(10,10,20,0.62)', alignItems: 'center', justifyContent: 'center' },
  soonPill: { paddingHorizontal: 18, paddingVertical: 9, borderRadius: 999, backgroundColor: 'rgba(255,255,255,0.94)' },
  soonText: { fontFamily: fonts.sansBold, fontSize: 15, color: '#1E1B2E' },
  card: { overflow: 'hidden', shadowColor: '#000', shadowOpacity: 0.22, shadowRadius: 14, shadowOffset: { width: 0, height: 8 }, elevation: 6 },
  text: { position: 'absolute', left: 0, right: 0, bottom: 0 },
  status: { position: 'absolute', top: 12, left: 12 },
  chips: { flexDirection: 'row', flexWrap: 'wrap', gap: 5, marginTop: 9 },
  chip: { borderWidth: 1, borderColor: 'rgba(255,255,255,0.42)', backgroundColor: 'rgba(0,0,0,0.34)', borderRadius: 99, paddingHorizontal: 8, paddingVertical: 3 },
  dots: { flexDirection: 'row', justifyContent: 'center', alignItems: 'center', gap: 6, marginTop: 16, minHeight: 10 },
  dot: { height: 6, borderRadius: 3 },
  btn: { alignSelf: 'center', alignItems: 'center', justifyContent: 'center', minHeight: 52, borderRadius: 14, marginTop: 16 },
})
