import { View, Text, TouchableOpacity, StyleSheet, useWindowDimensions } from 'react-native'
import { LinearGradient } from 'expo-linear-gradient'
import { Image } from 'expo-image'
import { ChevronRight } from 'lucide-react-native'
import UBPLogo from '../ui/UBPLogo'
import Press from '../ui/Press'
import { fonts } from '../../constants/theme'
import { useAdTokens } from './adTheme'

// The Weekly Blueprint, as the actual book. A portrait softback sits on the page: the real cover photo
// (or navy if there is none), a spine with a hinge groove on the left, the paper edges showing at the
// right and bottom, and a soft shadow on the ground. Tap it to open the issue. The cover is always
// navy with cream type, in light and dark.
const CREAM = '#F5F0E8'

export default function WeeklyHero({ issue, onPress, onPastIssues }) {
  const t = useAdTokens()
  const { width: screenW } = useWindowDimensions()
  const W = Math.min(300, Math.max(240, screenW - 96))
  const H = Math.round(W * 1.36)
  const grad = ['#0B1B30', '#14294A', '#24466F']
  const badge = issue?.number != null ? `ISSUE ${issue.number}` : ''
  const cover = typeof issue?.coverUrl === 'string' && /^https:\/\//i.test(issue.coverUrl) ? issue.coverUrl : ''
  const mins = Number(issue?.readingMinutes) > 0 ? Math.round(Number(issue.readingMinutes)) : 0
  const theme = issue?.theme || 'The structure behind your success.'

  return (
    <View style={s.wrap}>
      <Press
        onPress={onPress}
        accessibilityRole="button"
        accessibilityLabel={`Open this week's issue of The Weekly Blueprint${badge ? `, ${badge.toLowerCase()}` : ''}`}
        scaleTo={0.98}
        style={{ width: W + 8, height: H + 8 }}
      >
        <View style={[s.ground, { width: W * 0.86, left: W * 0.07 }]} pointerEvents="none" />
        <View style={[s.pages, { width: W, height: H }]} pointerEvents="none">
          <View style={[s.pageLine, { top: 3 }]} />
          <View style={[s.pageLine, { top: 6 }]} />
        </View>
        <View style={[s.book, { width: W, height: H }]}>
          <LinearGradient colors={grad} start={{ x: 0, y: 0 }} end={{ x: 1, y: 1 }} style={StyleSheet.absoluteFill} />
          {!!cover && (
            <>
              <Image source={{ uri: cover }} style={StyleSheet.absoluteFill} contentFit="cover" accessible={false} />
              <View style={[StyleSheet.absoluteFill, s.veil]} pointerEvents="none" />
            </>
          )}
          <LinearGradient
            colors={['rgba(5,12,24,0)', 'rgba(5,12,24,0.78)']}
            locations={[0.35, 1]}
            style={StyleSheet.absoluteFill}
            pointerEvents="none"
          />
          <View style={s.spine} pointerEvents="none" />
          <View style={s.hingeDark} pointerEvents="none" />
          <View style={s.hingeLight} pointerEvents="none" />
          <View style={s.inner}>
            <View style={s.topRow}>
              <UBPLogo height={22} color={CREAM} />
              {badge ? <Text style={s.badge}>{badge}</Text> : null}
            </View>
            <View style={{ flex: 1 }} />
            <Text style={s.kicker}>YOUR WEEK, IN ONE ISSUE</Text>
            <Text style={[s.title, { fontSize: Math.round(W * 0.15), lineHeight: Math.round(W * 0.165) }]} numberOfLines={2} adjustsFontSizeToFit>The Weekly{'\n'}Blueprint</Text>
            <Text style={s.theme} numberOfLines={2}>{theme}</Text>
            <View style={s.footer}>
              <Text style={s.open}>Open the issue</Text>
              <ChevronRight size={15} color={CREAM} strokeWidth={2.2} />
              {mins > 0 && <Text style={s.mins}>{mins} min read</Text>}
            </View>
          </View>
        </View>
      </Press>
      {!!onPastIssues && (
        <TouchableOpacity onPress={onPastIssues} style={s.past} activeOpacity={0.7} accessibilityRole="button" accessibilityLabel="Past issues of The Weekly Blueprint">
          <Text style={[s.pastText, { color: t.accentText }]}>Past issues</Text>
          <ChevronRight size={15} color={t.accentText} strokeWidth={2.2} />
        </TouchableOpacity>
      )}
    </View>
  )
}

const s = StyleSheet.create({
  wrap: { alignItems: 'center' },
  ground: { position: 'absolute', bottom: -6, height: 16, borderRadius: 40, backgroundColor: 'rgba(0,0,0,0.16)' },
  pages: { position: 'absolute', left: 8, top: 8, borderTopRightRadius: 9, borderBottomRightRadius: 9, borderBottomLeftRadius: 4, backgroundColor: '#E9E1CF', overflow: 'hidden' },
  pageLine: { position: 'absolute', right: 0, bottom: 0, left: 0, height: 1, backgroundColor: 'rgba(0,0,0,0.08)' },
  book: { position: 'absolute', left: 0, top: 0, overflow: 'hidden', borderTopLeftRadius: 3, borderBottomLeftRadius: 3, borderTopRightRadius: 8, borderBottomRightRadius: 8, borderWidth: StyleSheet.hairlineWidth, borderColor: 'rgba(245,240,232,0.14)' },
  veil: { backgroundColor: 'rgba(11,27,48,0.52)' },
  spine: { position: 'absolute', left: 0, top: 0, bottom: 0, width: 16, backgroundColor: 'rgba(0,0,0,0.26)' },
  hingeDark: { position: 'absolute', left: 16, top: 0, bottom: 0, width: 2, backgroundColor: 'rgba(0,0,0,0.34)' },
  hingeLight: { position: 'absolute', left: 18, top: 0, bottom: 0, width: 1, backgroundColor: 'rgba(245,240,232,0.14)' },
  inner: { flex: 1, paddingLeft: 34, paddingRight: 20, paddingTop: 20, paddingBottom: 20 },
  topRow: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  badge: { fontFamily: fonts.sansBold, fontSize: 10.5, letterSpacing: 1, color: 'rgba(245,240,232,0.8)' },
  kicker: { fontFamily: fonts.sansSemiBold, fontSize: 10.5, letterSpacing: 1.4, color: 'rgba(245,240,232,0.66)' },
  title: { fontFamily: fonts.serif, color: CREAM, marginTop: 6 },
  theme: { fontFamily: fonts.sans, fontSize: 13.5, lineHeight: 19, color: 'rgba(245,240,232,0.84)', marginTop: 10 },
  footer: { flexDirection: 'row', alignItems: 'center', gap: 4, marginTop: 14 },
  open: { fontFamily: fonts.sansSemiBold, fontSize: 13.5, color: CREAM },
  mins: { fontFamily: fonts.sansMedium, fontSize: 12, color: 'rgba(245,240,232,0.7)', marginLeft: 'auto' },
  past: { flexDirection: 'row', alignItems: 'center', alignSelf: 'center', minHeight: 44, gap: 2, marginTop: 8 },
  pastText: { fontFamily: fonts.sansSemiBold, fontSize: 13.5 },
})
