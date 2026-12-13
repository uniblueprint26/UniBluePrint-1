import { View, Text, TouchableOpacity, StyleSheet } from 'react-native'
import * as Clipboard from 'expo-clipboard'
import { ChevronRight } from 'lucide-react-native'
import Img from '../../ui/Img'
import { fonts } from '../../../constants/theme'
import { COACHES } from '../../../screens/ElevationScreen'
import { PARTNERS } from '../../../data/lifestylePartners'
import { useRoster } from '../../../lib/rosterStore'
import { targetOf, openTarget } from './actions'

// Offers and buttons: offer card, partner slot, coach card, partner card, button, link row.
// Coach and partner cards read the roster by slug, so a change in the portal shows here with no
// new build. A card whose slug is not found draws nothing.

function Pill({ ctx, children }) {
  return (
    <View style={[s.pill, { borderColor: ctx.P.rule, backgroundColor: ctx.P.surface }]}>
      <Text style={{ fontFamily: fonts.sansSemiBold, fontSize: 10.5, letterSpacing: 1.2, color: ctx.P.mute, textTransform: 'uppercase' }} maxFontSizeMultiplier={1.3}>{children}</Text>
    </View>
  )
}

function ActionButton({ label, onPress, ctx, ghost }) {
  return (
    <TouchableOpacity
      activeOpacity={0.85}
      onPress={onPress}
      accessibilityRole="button"
      accessibilityLabel={label}
      style={[s.btn, ghost ? { borderWidth: 1.5, borderColor: ctx.P.rule } : { backgroundColor: ctx.P.buttonBg }]}
    >
      <Text style={{ fontFamily: fonts.sansSemiBold, fontSize: 14, color: ghost ? ctx.P.ink : ctx.P.buttonInk, flexShrink: 1, textAlign: 'center' }} maxFontSizeMultiplier={1.3}>{label}</Text>
      <ChevronRight size={15} color={ghost ? ctx.P.ink : ctx.P.buttonInk} />
    </TouchableOpacity>
  )
}

export function OfferCard({ block, ctx }) {
  const target = targetOf(block, ctx.navigation)
  return (
    <View style={[s.card, { backgroundColor: ctx.P.surface, borderColor: ctx.P.rule }]}>
      <Pill ctx={ctx}>Partner</Pill>
      <Text style={{ fontFamily: fonts.sansSemiBold, fontSize: 12, letterSpacing: 0.6, color: ctx.P.mute, marginTop: 10, textTransform: 'uppercase' }} maxFontSizeMultiplier={1.3}>{block.partner}</Text>
      <Text style={{ fontFamily: fonts.serif, fontSize: 22, lineHeight: 28, color: ctx.P.ink, marginTop: 4 }} maxFontSizeMultiplier={1.25}>{block.deal}</Text>
      {!!block.note && <Text style={{ fontFamily: fonts.sans, fontSize: 13, lineHeight: 19, color: ctx.P.mute, marginTop: 6 }} maxFontSizeMultiplier={1.3}>{block.note}</Text>}
      {!!block.code && (
        <View style={s.codeRow}>
          <Text selectable style={{ fontFamily: fonts.sansSemiBold, fontSize: 13, color: ctx.P.ink, backgroundColor: ctx.P.surfaceStrong, paddingHorizontal: 10, paddingVertical: 6, borderRadius: 8, overflow: 'hidden' }}>{block.code}</Text>
          <TouchableOpacity onPress={() => { Clipboard.setStringAsync(block.code).catch(() => {}) }} accessibilityRole="button" accessibilityLabel={`Copy code ${block.code}`} style={{ minHeight: 44, justifyContent: 'center', paddingHorizontal: 8 }}>
            <Text style={{ fontFamily: fonts.sansSemiBold, fontSize: 13, color: ctx.P.accent }}>Copy</Text>
          </TouchableOpacity>
        </View>
      )}
      {target ? <View style={{ marginTop: 12 }}><ActionButton label={block.buttonLabel || 'See the offer'} onPress={() => openTarget(target, ctx.navigation)} ctx={ctx} /></View> : null}
    </View>
  )
}

// A paid or partner slot. It always carries its label, so readers can tell it from editorial.
export function Sponsor({ block, ctx }) {
  const target = targetOf(block, ctx.navigation)
  return (
    <View style={[s.card, { borderStyle: 'dashed', borderColor: ctx.P.faint, backgroundColor: 'transparent' }]} accessible={false}>
      <Pill ctx={ctx}>{block.label}</Pill>
      <View style={{ flexDirection: 'row', alignItems: 'center', gap: 12, marginTop: 10 }}>
        {!!block.image && <Img source={{ uri: block.image }} style={{ width: 52, height: 52, borderRadius: 12, backgroundColor: '#FFFFFF' }} resizeMode="contain" accessibilityLabel={block.name} />}
        <Text style={{ flex: 1, fontFamily: fonts.serif, fontSize: 20, lineHeight: 26, color: ctx.P.ink }} maxFontSizeMultiplier={1.25}>{block.name}</Text>
      </View>
      {!!block.text && <Text style={{ fontFamily: fonts.sans, fontSize: 14, lineHeight: 21, color: ctx.P.ink, marginTop: 8 }} maxFontSizeMultiplier={1.35}>{block.text}</Text>}
      {target && block.buttonLabel ? <View style={{ marginTop: 12 }}><ActionButton label={block.buttonLabel} onPress={() => openTarget(target, ctx.navigation)} ctx={ctx} ghost /></View> : null}
    </View>
  )
}

export function CoachCard({ block, ctx }) {
  useRoster()
  const coach = COACHES.find(c => c.slug === block.slug && !c.shell)
  if (!coach) return null
  const open = () => {
    try { ctx.navigation.getParent()?.navigate('Home', { screen: 'CoachProfile', params: { coach } }) } catch { /* no profile screen */ }
  }
  return (
    <View style={[s.card, { backgroundColor: ctx.P.surface, borderColor: ctx.P.rule }]}>
      <Pill ctx={ctx}>Coach</Pill>
      <Text style={{ fontFamily: fonts.serif, fontSize: 22, lineHeight: 28, color: ctx.P.ink, marginTop: 10 }} maxFontSizeMultiplier={1.25}>{coach.name}</Text>
      <Text style={{ fontFamily: fonts.sans, fontSize: 13, color: ctx.P.mute, marginTop: 2 }} maxFontSizeMultiplier={1.3}>{coach.title || coach.category}</Text>
      {!!coach.bio && <Text numberOfLines={4} style={{ fontFamily: fonts.sans, fontSize: 14, lineHeight: 21, color: ctx.P.ink, marginTop: 8 }} maxFontSizeMultiplier={1.35}>{coach.bio}</Text>}
      {!!block.note && <Text style={{ fontFamily: fonts.sansSemiBold, fontSize: 13, color: ctx.P.ink, marginTop: 8 }} maxFontSizeMultiplier={1.3}>{block.note}</Text>}
      <View style={{ marginTop: 12 }}><ActionButton label="View coach profile" onPress={open} ctx={ctx} /></View>
    </View>
  )
}

export function PartnerCard({ block, ctx }) {
  useRoster()
  const partner = PARTNERS.find(p => p.id === block.slug && p.status === 'live')
  if (!partner) return null
  const open = () => {
    try { ctx.navigation.getParent()?.navigate('Home', { screen: 'Lifestyle' }) } catch { /* no Lifestyle screen */ }
  }
  return (
    <View style={[s.card, { backgroundColor: ctx.P.surface, borderColor: ctx.P.rule }]}>
      <Pill ctx={ctx}>Partner</Pill>
      <Text style={{ fontFamily: fonts.serif, fontSize: 22, lineHeight: 28, color: ctx.P.ink, marginTop: 10 }} maxFontSizeMultiplier={1.25}>{partner.brand}</Text>
      <Text style={{ fontFamily: fonts.sans, fontSize: 13, color: ctx.P.mute, marginTop: 2 }} maxFontSizeMultiplier={1.3}>{partner.tagline || partner.category}</Text>
      {!!partner.deal && <Text style={{ fontFamily: fonts.sansSemiBold, fontSize: 14, color: ctx.P.ink, marginTop: 8 }} maxFontSizeMultiplier={1.3}>{partner.deal}</Text>}
      {!!block.note && <Text style={{ fontFamily: fonts.sans, fontSize: 13.5, lineHeight: 20, color: ctx.P.mute, marginTop: 6 }} maxFontSizeMultiplier={1.35}>{block.note}</Text>}
      <View style={{ marginTop: 12 }}><ActionButton label="See it in Lifestyle" onPress={open} ctx={ctx} /></View>
    </View>
  )
}

export function ButtonBlock({ block, ctx }) {
  const target = targetOf(block, ctx.navigation)
  if (!target) return null
  return <ActionButton label={block.label} onPress={() => openTarget(target, ctx.navigation)} ctx={ctx} />
}

export function LinkRow({ block, ctx }) {
  const links = block.items.map(it => ({ it, target: targetOf(it, ctx.navigation) })).filter(x => x.target)
  if (links.length === 0) return null
  return (
    <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 8 }}>
      {links.map(({ it, target }, i) => (
        <TouchableOpacity
          key={i}
          activeOpacity={0.8}
          onPress={() => openTarget(target, ctx.navigation)}
          accessibilityRole="link"
          accessibilityLabel={it.label}
          style={[s.chip, { borderColor: ctx.P.rule, backgroundColor: ctx.P.surface }]}
        >
          <Text style={{ fontFamily: fonts.sansSemiBold, fontSize: 13.5, color: ctx.P.ink }} maxFontSizeMultiplier={1.3}>{it.label}</Text>
          <ChevronRight size={14} color={ctx.P.ink} />
        </TouchableOpacity>
      ))}
    </View>
  )
}

const s = StyleSheet.create({
  card: { borderRadius: 18, borderWidth: 1, padding: 16 },
  pill: { alignSelf: 'flex-start', borderRadius: 999, borderWidth: StyleSheet.hairlineWidth, paddingHorizontal: 10, paddingVertical: 4 },
  btn: { flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 6, borderRadius: 14, minHeight: 48, paddingHorizontal: 16, paddingVertical: 12 },
  codeRow: { flexDirection: 'row', alignItems: 'center', gap: 6, marginTop: 10 },
  chip: { flexDirection: 'row', alignItems: 'center', gap: 4, borderRadius: 999, borderWidth: 1, minHeight: 44, paddingHorizontal: 14 },
})
