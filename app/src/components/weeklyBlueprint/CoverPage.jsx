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
const SPINE = 22

const INK = '#1B1B1B'
const PAPER = '#F4EEDF'

function dateline(issue) {
  const d = issue && issue.week_of ? new Date(`${issue.week_of}T12:00:00`) : null
  const when = d && !isNaN(d) ? d.toLocaleDateString('en-IE', { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' }) : ''
  const no = issue && issue.issue_number != null ? `No. ${issue.issue_number}` : ''
  return [no, when].filter(Boolean).join('  |  ')
}

// The newspaper front page: cream paper, a ruled masthead, a big serif headline, a framed photo
// collage with a caption, and a short deck. It stays cream in light and dark mode, like real paper.
function NewspaperCover({ page, index, total, issue, accent, onNext }) {
  const cover = page.cover
  const [width, setWidth] = useState(SCREEN_W)
  const pad = 22
  const fit = fitTitle(cover.title, { width: Math.max(160, width - pad * 2), caps: cover.caps, maxSize: 46 })
  const first = (cover.photos || []).find(p => p && p.url)
  const caption = first ? (first.credit ? `${first.alt || ''}${first.alt ? ' ' : ''}(${first.credit})` : first.alt || '') : ''
  const masthead = (cover.label || 'THE WEEKLY BLUEPRINT').toUpperCase()
  const series = seriesText(cover, issue && issue.issue_number)
  return (
    <TouchableOpacity
      activeOpacity={0.97}
      style={[s.root, { backgroundColor: PAPER }]}
      onPress={onNext}
      accessibilityRole="button"
      accessibilityLabel={coverSummary(cover, issue && issue.issue_number) || 'Front page'}
      accessibilityHint="Opens the next page"
      onLayout={e => setWidth(e.nativeEvent.layout.width || SCREEN_W)}
    >
      <View style={{ flex: 1, paddingHorizontal: pad, paddingTop: 22, paddingBottom: 18 }} pointerEvents="none">
        <View style={{ height: 3, backgroundColor: INK }} />
        <View style={{ height: 1, backgroundColor: INK, marginTop: 3 }} />
        <Text style={n.masthead} numberOfLines={1} adjustsFontSizeToFit minimumFontScale={0.5} maxFontSizeMultiplier={1.1}>{masthead}</Text>
        <View style={{ height: 1, backgroundColor: INK }} />
        <View style={n.dateRow}>
          <Text style={n.small} maxFontSizeMultiplier={1.2}>{dateline(issue)}</Text>
          {!!series && <Text style={n.small} maxFontSizeMultiplier={1.2}>{series}</Text>}
        </View>
        <View style={{ height: 3, backgroundColor: INK, marginBottom: 14 }} />
        {fit.lines.map((line, i) => (
          <Text key={i} style={[n.headline, { fontSize: fit.fontSize, lineHeight: fit.lineHeight }]} numberOfLines={1} adjustsFontSizeToFit minimumFontScale={0.6} maxFontSizeMultiplier={1.1} accessibilityRole={i === 0 ? 'header' : undefined}>{line}</Text>
        ))}
        {!!cover.subtitle && <Text style={n.deck} maxFontSizeMultiplier={1.2}>{cover.subtitle}</Text>}
        <View style={n.photoFrame}>
          <CollageLayer layout={cover.layout} photos={cover.photos} accent={accent} />
          <View style={[StyleSheet.absoluteFill, { backgroundColor: `rgba(244,238,223,${Math.max(0, 0.22 - (cover.overlay.strength || 0) / 600)})` }]} />
        </View>
        {!!caption && <Text style={n.caption} numberOfLines={2} maxFontSizeMultiplier={1.2}>{caption}</Text>}
        <View style={{ flex: 1 }} />
        <View style={{ height: 1, backgroundColor: INK, marginBottom: 8 }} />
        <View style={n.dateRow}>
          {cover.swipe ? <Text style={n.small} maxFontSizeMultiplier={1.2}>TURN THE PAGE</Text> : <View />}
          {cover.counter ? <Text style={n.small} maxFontSizeMultiplier={1.2}>{counterText(index, total)}</Text> : <View />}
        </View>
      </View>
    </TouchableOpacity>
  )
}

export default function CoverPage(props) {
  return props.page.cover.style === 'newspaper' ? <NewspaperCover {...props} /> : <CollageCover {...props} />
}

function CollageCover({ page, index, total, issue, accent, onNext }) {
  const cover = page.cover
  const [width, setWidth] = useState(SCREEN_W)
  const pad = 24
  const fit = fitTitle(cover.title, { width: Math.max(160, width - pad * 2 - SPINE), caps: cover.caps, maxSize: 62 })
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
      {/* The hardback: a darker spine strip down the left and a debossed frame inside the board. */}
      <View pointerEvents="none" style={[StyleSheet.absoluteFill, { left: 0, right: undefined, width: SPINE, backgroundColor: 'rgba(6,14,28,0.5)', borderRightWidth: 1, borderRightColor: 'rgba(245,240,232,0.14)' }]} />
      <View pointerEvents="none" style={{ position: 'absolute', left: SPINE + 12, right: 12, top: 12, bottom: 12, borderWidth: 1, borderColor: 'rgba(245,240,232,0.22)', borderRadius: 3 }} />
      <View style={[s.content, { paddingLeft: pad + SPINE - 6, paddingRight: pad }]} pointerEvents="none">
        <View style={s.topRow}>
          {cover.mark ? <UBPLogo height={28} color={CREAM} /> : <View />}
          {!!series && <Text style={s.series} maxFontSizeMultiplier={1.2}>{series}</Text>}
        </View>
        {titleBlock}
        <View style={s.bottomRow}>
          {cover.swipe ? (
            <View style={s.swipe}>
              <Text style={s.small} maxFontSizeMultiplier={1.2}>TAP OR DRAG TO OPEN</Text>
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

const n = StyleSheet.create({
  masthead: { fontFamily: fonts.serif, fontSize: 34, letterSpacing: 1, color: INK, textAlign: 'center', paddingVertical: 8 },
  dateRow: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', paddingVertical: 6 },
  small: { fontFamily: fonts.sansMedium, fontSize: 10, letterSpacing: 1.4, color: INK },
  headline: { fontFamily: fonts.serif, color: INK, textAlign: 'left' },
  deck: { fontFamily: fonts.serifItalic, fontSize: 16, lineHeight: 23, color: '#3A3A3A', marginTop: 8, marginBottom: 12 },
  photoFrame: { height: 230, borderWidth: 1, borderColor: INK, overflow: 'hidden', backgroundColor: '#08121F' },
  caption: { fontFamily: fonts.sans, fontSize: 11, lineHeight: 15, color: '#4A4A4A', marginTop: 6, fontStyle: 'italic' },
})
