import { useState } from 'react'
import { View, Text, ScrollView, TouchableOpacity, StyleSheet } from 'react-native'
import { ChevronLeft, ChevronRight, ImageOff } from 'lucide-react-native'
import Img from '../../ui/Img'
import { fonts } from '../../../constants/theme'
import { slotTint } from '../../../lib/weekly/collage'

// Picture blocks: photo, two photos, photo strip, gallery. Every picture is an https address, is
// cropped to fill (resizeMode cover) around its focus point, and has alt text for screen readers.
// A picture that will not load shows a tint block, never a broken image.

const RATIOS = { '16:9': 16 / 9, '4:3': 4 / 3, '3:2': 3 / 2, '1:1': 1, '3:4': 3 / 4 }

function Pic({ photo, style, ctx, index = 0 }) {
  const [failed, setFailed] = useState(false)
  const f = photo.focus || { x: 50, y: 50 }
  if (failed) {
    return (
      <View style={[style, s.fallback, { backgroundColor: slotTint(ctx.accent, index) }]} accessible={false}>
        <ImageOff size={22} color="rgba(255,255,255,0.7)" />
      </View>
    )
  }
  return (
    <Img
      source={{ uri: photo.url }}
      style={[style, { backgroundColor: ctx.P.surfaceStrong }]}
      resizeMode="cover"
      contentPosition={{ left: `${f.x}%`, top: `${f.y}%` }}
      onError={() => setFailed(true)}
      accessible
      accessibilityRole="image"
      accessibilityLabel={photo.alt || 'Photo'}
    />
  )
}

function Caption({ text, photos, ctx }) {
  const credits = [...new Set((photos || []).map(p => p && p.credit).filter(Boolean))]
  if (!text && credits.length === 0) return null
  return (
    <View style={{ marginTop: 6 }}>
      {!!text && <Text style={{ fontFamily: fonts.sans, fontSize: 12.5, lineHeight: 18, color: ctx.P.mute }} maxFontSizeMultiplier={1.3}>{text}</Text>}
      {credits.length > 0 && <Text style={{ fontFamily: fonts.sans, fontSize: 11, lineHeight: 15, color: ctx.P.faint, marginTop: text ? 2 : 0 }} maxFontSizeMultiplier={1.3}>{`Photo: ${credits.join(', ')}`}</Text>}
    </View>
  )
}

export function PhotoBlock({ block, ctx }) {
  const ratio = RATIOS[block.ratio] || RATIOS['4:3']
  const bleed = block.bleed || ctx.bleedFirst
  const margin = bleed ? { marginHorizontal: -ctx.pad } : null
  return (
    <View style={margin}>
      <Pic photo={block.photo} ctx={ctx} style={{ width: '100%', aspectRatio: ratio, borderRadius: bleed ? 0 : 14 }} />
      <View style={bleed ? { paddingHorizontal: ctx.pad } : null}><Caption text={block.caption} photos={[block.photo]} ctx={ctx} /></View>
    </View>
  )
}

export function PhotoPair({ block, ctx }) {
  return (
    <View>
      <View style={{ flexDirection: 'row', gap: 8 }}>
        {block.photos.slice(0, 2).map((p, i) => <Pic key={i} photo={p} ctx={ctx} index={i} style={{ flex: 1, aspectRatio: 3 / 4, borderRadius: 12 }} />)}
      </View>
      <Caption text={block.caption} photos={block.photos} ctx={ctx} />
    </View>
  )
}

export function PhotoStrip({ block, ctx }) {
  return (
    <View>
      <ScrollView horizontal showsHorizontalScrollIndicator={false} nestedScrollEnabled contentContainerStyle={{ gap: 8 }}>
        {block.photos.map((p, i) => <Pic key={i} photo={p} ctx={ctx} index={i} style={{ width: 116, height: 148, borderRadius: 12 }} />)}
      </ScrollView>
      <Caption text={block.caption} photos={block.photos} ctx={ctx} />
    </View>
  )
}

export function Gallery({ block, ctx }) {
  const [w, setW] = useState(0)
  const [at, setAt] = useState(0)
  const [ref, setRef] = useState(null)
  const total = block.photos.length
  const go = n => {
    const next = Math.max(0, Math.min(total - 1, n))
    setAt(next)
    if (ref && w) ref.scrollTo({ x: next * w, animated: true })
  }
  return (
    <View onLayout={e => setW(e.nativeEvent.layout.width)}>
      <View>
        <ScrollView
          ref={setRef}
          horizontal
          pagingEnabled
          nestedScrollEnabled
          showsHorizontalScrollIndicator={false}
          onMomentumScrollEnd={e => w && setAt(Math.round(e.nativeEvent.contentOffset.x / w))}
          style={{ borderRadius: 14 }}
        >
          {block.photos.map((p, i) => (
            <View key={i} style={{ width: w || 300 }}>
              <Pic photo={p} ctx={ctx} index={i} style={{ width: '100%', aspectRatio: 4 / 3 }} />
            </View>
          ))}
        </ScrollView>
        {total > 1 && (
          <>
            <TouchableOpacity onPress={() => go(at - 1)} disabled={at === 0} accessibilityRole="button" accessibilityLabel="Previous photo" style={[s.arrow, { left: 6, opacity: at === 0 ? 0.35 : 1 }]}>
              <ChevronLeft size={20} color="#FFFFFF" />
            </TouchableOpacity>
            <TouchableOpacity onPress={() => go(at + 1)} disabled={at === total - 1} accessibilityRole="button" accessibilityLabel="Next photo" style={[s.arrow, { right: 6, opacity: at === total - 1 ? 0.35 : 1 }]}>
              <ChevronRight size={20} color="#FFFFFF" />
            </TouchableOpacity>
          </>
        )}
      </View>
      {total > 1 && <Text style={{ fontFamily: fonts.sansMedium, fontSize: 12, color: ctx.P.mute, textAlign: 'center', marginTop: 8 }} accessibilityLiveRegion="polite">{`${at + 1} of ${total}`}</Text>}
      <Caption text={block.caption} photos={[block.photos[at]]} ctx={ctx} />
    </View>
  )
}

const s = StyleSheet.create({
  fallback: { alignItems: 'center', justifyContent: 'center' },
  arrow: { position: 'absolute', top: '50%', marginTop: -22, width: 44, height: 44, borderRadius: 22, backgroundColor: 'rgba(8,18,31,0.55)', alignItems: 'center', justifyContent: 'center' },
})
