import { useState } from 'react'
import { View, Text, TouchableOpacity, StyleSheet } from 'react-native'
import { ArrowRight } from 'lucide-react-native'
import UBPLogo from '../ui/UBPLogo'
import { fonts } from '../../constants/theme'
import { mixHex } from '../../lib/wrappedClean'
import { altList, counterText, coverSummary, fitTitle, seriesText, subtitleSize } from '../../lib/weekly/cover'
import { SCREEN_W } from './weeklyData'
import CollageLayer, { CoverOverlay } from './CollageLayer'

// The cover page, drawn the way the founder's carousel looks: a dark photo collage fills the page,
// the UBP mark with its underline sits top left, a small series code top right, a small spaced
// label above a huge white serif title, an italic subtitle, SWIPE bottom left and the page counter
// bottom right. The cover is dark in light mode and dark mode alike, so the type is always cream
// or white. The layout, photos, darkening and text all come from the page data.

const CREAM = '#F5F0E8'

export default function CoverPage({ page, index, total, issue, accent, onNext }) {
  const cover = page.cover
  const [width, setWidth] = useState(SCREEN_W)
  const pad = 24
  const fit = fitTitle(cover.title, { width: Math.max(160, width - pad * 2), caps: cover.caps, maxSize: 62 })
  const series = seriesText(cover, issue && issue.issue_number)
  const labelColor = mixHex(accent, 0.78)
  const photoAlts = altList(cover.photos)
  const summary = `${coverSummary(cover, issue && issue.issue_number)}${photoAlts.length ? `. Photos: ${photoAlts.join('. ')}` : ''}`

  const titleBlock = (
    <View style={[s.titleBlock, cover.titleAt === 'bottom' && { justifyContent: 'flex-end', paddingBottom: 18 }]}>
      {!!cover.label && (
        <Text style={[s.label, { color: labelColor }]} maxFontSizeMultiplier={1.2}>{cover.label.toUpperCase()}</Text>
      )}
      {fit.lines.map((line, i) => (
        <Text
          key={i}
          style={[s.title, { fontSize: fit.fontSize, lineHeight: fit.lineHeight }]}
          numberOfLines={1}
          adjustsFontSizeToFit
          minimumFontScale={0.6}
          maxFontSizeMultiplier={1.1}
          accessibilityRole={i === 0 ? 'header' : undefined}
        >
          {line}
        </Text>
      ))}
      {!!cover.subtitle && (
        <Text style={[s.subtitle, { fontSize: subtitleSize(cover.subtitle), lineHeight: subtitleSize(cover.subtitle) * 1.5 }]} maxFontSizeMultiplier={1.2}>
          {cover.subtitle}
        </Text>
      )}
    </View>
  )

  return (
    <TouchableOpacity
      activeOpacity={0.96}
      style={s.root}
      onPress={onNext}
      accessibilityRole="button"
      accessibilityLabel={summary || 'Cover'}
      accessibilityHint="Opens the next page"
      onLayout={e => setWidth(e.nativeEvent.layout.width || SCREEN_W)}
    >
      <CollageLayer layout={cover.layout} photos={cover.photos} accent={accent} />
      <CoverOverlay tint={cover.overlay.tint} strength={cover.overlay.strength} accent={accent} />
      <View style={[s.content, { paddingHorizontal: pad }]} pointerEvents="none">
        <View style={s.topRow}>
          {cover.mark ? <UBPLogo height={28} color={CREAM} /> : <View />}
          {!!series && <Text style={s.series} maxFontSizeMultiplier={1.2}>{series}</Text>}
        </View>
        {titleBlock}
        <View style={s.bottomRow}>
          {cover.swipe ? (
            <View style={s.swipe}>
              <Text style={s.small} maxFontSizeMultiplier={1.2}>SWIPE</Text>
              <ArrowRight size={13} color="rgba(245,240,232,0.85)" strokeWidth={2} />
            </View>
          ) : <View />}
          {cover.counter ? <Text style={s.small} maxFontSizeMultiplier={1.2}>{counterText(index, total)}</Text> : <View />}
        </View>
      </View>
    </TouchableOpacity>
  )
}

const shadow = { textShadowColor: 'rgba(0,0,0,0.55)', textShadowRadius: 12, textShadowOffset: { width: 0, height: 2 } }

const s = StyleSheet.create({
  root: { flex: 1, backgroundColor: '#08121F', overflow: 'hidden' },
  content: { ...StyleSheet.absoluteFillObject, paddingTop: 24, paddingBottom: 22 },
  topRow: { flexDirection: 'row', alignItems: 'flex-start', justifyContent: 'space-between' },
  series: { fontFamily: fonts.sansMedium, fontSize: 10.5, letterSpacing: 1.8, color: 'rgba(245,240,232,0.88)', marginTop: 4 },
  titleBlock: { flex: 1, justifyContent: 'center', alignItems: 'center' },
  label: { fontFamily: fonts.sansSemiBold, fontSize: 11, letterSpacing: 3.2, marginBottom: 12, textAlign: 'center', ...shadow },
  title: { fontFamily: fonts.serif, color: '#FFFFFF', textAlign: 'center', alignSelf: 'stretch', ...shadow },
  subtitle: { fontFamily: fonts.serifItalic, color: 'rgba(245,240,232,0.9)', textAlign: 'center', marginTop: 16, maxWidth: '88%', ...shadow },
  bottomRow: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  swipe: { flexDirection: 'row', alignItems: 'center', gap: 6 },
  small: { fontFamily: fonts.sansMedium, fontSize: 10.5, letterSpacing: 1.8, color: 'rgba(245,240,232,0.88)' },
})
