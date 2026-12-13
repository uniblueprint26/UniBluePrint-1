import { useState } from 'react'
import { View, StyleSheet } from 'react-native'
import { LinearGradient } from 'expo-linear-gradient'
import Img from '../ui/Img'
import { layoutById, DEFAULT_LAYOUT, resolveSlots, slotTint, overlayStyle } from '../../lib/weekly/collage'
import { veilAlpha } from '../../lib/weekly/cover'
import { rgba } from '../../lib/weekly/palette'

// The photo collage that fills a page. The layout is a table of rectangles in percent
// (lib/weekly/collage.js), so this component never changes when a layout is added. Any slot with no
// photo, or a photo that fails to load, shows a tint block in the issue colour. Never a broken image.

function Slot({ slot, accent }) {
  const [failed, setFailed] = useState(false)
  const showPhoto = slot.photo && !failed
  const tint = slotTint(accent, slot.index)
  const box = {
    position: 'absolute',
    left: `${slot.x}%`, top: `${slot.y}%`, width: `${slot.w}%`, height: `${slot.h}%`,
  }
  if (slot.frame === 'polaroid') {
    return (
      <View style={[box, { backgroundColor: '#F5F0E8', transform: [{ rotate: `${slot.r || 0}deg` }], shadowColor: '#000', shadowOpacity: 0.35, shadowRadius: 8, shadowOffset: { width: 0, height: 3 }, elevation: 4 }]}>
        <View style={{ position: 'absolute', left: '6%', right: '6%', top: '6%', bottom: '22%', backgroundColor: tint, overflow: 'hidden' }}>
          {showPhoto ? <SlotImage photo={slot.photo} onError={() => setFailed(true)} /> : null}
        </View>
      </View>
    )
  }
  // A thin seam between tiles, so the collage reads as separate photos.
  return (
    <View style={[box, { padding: 0.75 }]}>
      <View style={{ flex: 1, backgroundColor: tint, overflow: 'hidden' }}>
        {showPhoto ? <SlotImage photo={slot.photo} onError={() => setFailed(true)} /> : null}
      </View>
    </View>
  )
}

function SlotImage({ photo, onError }) {
  const f = photo.focus || { x: 50, y: 50 }
  return (
    <Img
      source={{ uri: photo.url }}
      style={StyleSheet.absoluteFill}
      resizeMode="cover"
      contentPosition={{ left: `${f.x}%`, top: `${f.y}%` }}
      onError={onError}
      accessible={false}
      accessibilityElementsHidden
      importantForAccessibility="no-hide-descendants"
    />
  )
}

function Decor({ item }) {
  if (item.t === 'rect') {
    return <View style={{ position: 'absolute', left: `${item.x}%`, top: `${item.y}%`, width: `${item.w}%`, height: `${item.h}%`, backgroundColor: item.c }} />
  }
  if (item.t === 'holes') {
    return (
      <View style={{ position: 'absolute', left: '1%', right: '1%', top: `${item.y}%`, height: `${item.h}%`, flexDirection: 'row', justifyContent: 'space-between' }}>
        {Array.from({ length: item.n }).map((_, i) => <View key={i} style={{ height: '100%', aspectRatio: 1, borderRadius: 2, backgroundColor: item.c }} />)}
      </View>
    )
  }
  return null
}

export default function CollageLayer({ layout = DEFAULT_LAYOUT, photos, accent }) {
  const def = layoutById(layout) || layoutById(DEFAULT_LAYOUT)
  const slots = resolveSlots(def.id, photos)
  return (
    <View style={[StyleSheet.absoluteFill, { backgroundColor: '#08121F' }]} pointerEvents="none">
      {(def.decor || []).map((d, i) => <Decor key={`d${i}`} item={d} />)}
      {slots.map(s => <Slot key={s.index} slot={s} accent={accent} />)}
    </View>
  )
}

// The darkening layer over a cover collage.
export function CoverOverlay({ tint, strength, accent }) {
  const o = overlayStyle(tint, strength, accent)
  return (
    <>
      <View pointerEvents="none" style={[StyleSheet.absoluteFill, { backgroundColor: o.color }]} />
      <LinearGradient pointerEvents="none" colors={['rgba(5,12,24,0.38)', 'rgba(5,12,24,0)', 'rgba(5,12,24,0.42)']} locations={[0, 0.48, 1]} style={StyleSheet.absoluteFill} />
    </>
  )
}

// The veil over a backdrop. The tone decides whether it darkens or lightens.
export function BackdropVeil({ fade, tone, tint, accent }) {
  const a = veilAlpha(fade)
  const color = tone === 'light' ? `rgba(247,242,234,${a})` : rgba(overlayStyle(tint, 100, accent).base, a)
  return <View pointerEvents="none" style={[StyleSheet.absoluteFill, { backgroundColor: color }]} />
}
