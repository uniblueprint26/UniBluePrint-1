import { useState } from 'react'
import { View, Text, TouchableOpacity, StyleSheet } from 'react-native'
import { Check } from 'lucide-react-native'
import { fonts } from '../../../constants/theme'

// Number and list blocks: big number, number row, checklist, numbered steps, timeline, event list.

export function BigStat({ block, ctx }) {
  return (
    <View accessible accessibilityLabel={`${block.value}. ${block.label}`}>
      <Text numberOfLines={1} adjustsFontSizeToFit minimumFontScale={0.5} maxFontSizeMultiplier={1.1} style={{ fontFamily: fonts.serif, fontSize: 72, lineHeight: 80, color: ctx.P.ink }}>{block.value}</Text>
      {!!block.label && <Text style={{ fontFamily: fonts.serif, fontSize: 20, lineHeight: 27, color: ctx.P.ink, marginTop: 2 }} maxFontSizeMultiplier={1.25}>{block.label}</Text>}
    </View>
  )
}

export function StatRow({ block, ctx }) {
  return (
    <View style={{ flexDirection: 'row', gap: 8 }}>
      {block.stats.map((st, i) => (
        <View key={i} style={[s.statCell, { backgroundColor: ctx.P.surface, borderColor: ctx.P.rule }]} accessible accessibilityLabel={`${st.value}. ${st.label}`}>
          <Text numberOfLines={1} adjustsFontSizeToFit minimumFontScale={0.6} maxFontSizeMultiplier={1.1} style={{ fontFamily: fonts.serif, fontSize: 28, lineHeight: 34, color: ctx.P.ink }}>{st.value}</Text>
          {!!st.label && <Text style={{ fontFamily: fonts.sans, fontSize: 12, lineHeight: 16, color: ctx.P.mute, marginTop: 2 }} maxFontSizeMultiplier={1.3}>{st.label}</Text>}
        </View>
      ))}
    </View>
  )
}

function Title({ text, ctx }) {
  if (!text) return null
  return <Text accessibilityRole="header" style={{ fontFamily: fonts.serif, fontSize: 21, lineHeight: 27, color: ctx.P.ink, marginBottom: 10 }} maxFontSizeMultiplier={1.25}>{text}</Text>
}

export function Checklist({ block, ctx }) {
  const [done, setDone] = useState({})
  return (
    <View>
      <Title text={block.title} ctx={ctx} />
      {block.items.map((it, i) => {
        const on = !!done[i]
        return (
          <TouchableOpacity
            key={i}
            activeOpacity={0.7}
            onPress={() => setDone(d => ({ ...d, [i]: !d[i] }))}
            accessibilityRole="checkbox"
            accessibilityState={{ checked: on }}
            accessibilityLabel={it}
            style={s.checkRow}
          >
            <View style={[s.box, { borderColor: ctx.P.ink, backgroundColor: on ? ctx.P.buttonBg : 'transparent' }]}>
              {on ? <Check size={14} color={ctx.P.buttonInk} strokeWidth={3} /> : null}
            </View>
            <Text style={{ flex: 1, fontFamily: fonts.sans, fontSize: 15, lineHeight: 22, color: ctx.P.ink, textDecorationLine: on ? 'line-through' : 'none', opacity: on ? 0.6 : 1 }} maxFontSizeMultiplier={1.4}>{it}</Text>
          </TouchableOpacity>
        )
      })}
    </View>
  )
}

export function Steps({ block, ctx }) {
  return (
    <View>
      <Title text={block.title} ctx={ctx} />
      {block.items.map((it, i) => (
        <View key={i} style={s.stepRow} accessible accessibilityLabel={`Step ${i + 1}. ${it.title}. ${it.text}`}>
          <View style={[s.stepNum, { backgroundColor: ctx.P.buttonBg }]}><Text style={{ fontFamily: fonts.sansBold, fontSize: 13, color: ctx.P.buttonInk }}>{i + 1}</Text></View>
          <View style={{ flex: 1 }}>
            <Text style={{ fontFamily: fonts.sansSemiBold, fontSize: 15, lineHeight: 21, color: ctx.P.ink }} maxFontSizeMultiplier={1.35}>{it.title}</Text>
            {!!it.text && <Text style={{ fontFamily: fonts.sans, fontSize: 13.5, lineHeight: 20, color: ctx.P.mute, marginTop: 2 }} maxFontSizeMultiplier={1.35}>{it.text}</Text>}
          </View>
        </View>
      ))}
    </View>
  )
}

export function Timeline({ block, ctx }) {
  return (
    <View>
      <Title text={block.title} ctx={ctx} />
      {block.items.map((it, i) => (
        <View key={i} style={s.tlRow} accessible accessibilityLabel={`${it.date}. ${it.text}`}>
          <View style={s.tlRail}>
            <View style={[s.tlDot, { backgroundColor: ctx.P.accent }]} />
            {i < block.items.length - 1 && <View style={[s.tlLine, { backgroundColor: ctx.P.rule }]} />}
          </View>
          <View style={{ flex: 1, paddingBottom: 14 }}>
            <Text style={{ fontFamily: fonts.sansSemiBold, fontSize: 11.5, letterSpacing: 1, color: ctx.P.mute, textTransform: 'uppercase' }} maxFontSizeMultiplier={1.3}>{it.date}</Text>
            <Text style={{ fontFamily: fonts.sans, fontSize: 14.5, lineHeight: 21, color: ctx.P.ink, marginTop: 2 }} maxFontSizeMultiplier={1.35}>{it.text}</Text>
          </View>
        </View>
      ))}
    </View>
  )
}

export function EventList({ block, ctx }) {
  return (
    <View>
      <Title text={block.title} ctx={ctx} />
      {block.items.map((it, i) => (
        <View key={i} style={[s.evRow, { borderTopColor: ctx.P.rule }]} accessible accessibilityLabel={`${it.title}. ${it.date}. ${it.place}`}>
          {!!it.date && <View style={[s.evDate, { backgroundColor: ctx.P.surface, borderColor: ctx.P.rule }]}><Text style={{ fontFamily: fonts.sansSemiBold, fontSize: 12, color: ctx.P.ink, textAlign: 'center' }} maxFontSizeMultiplier={1.3}>{it.date}</Text></View>}
          <View style={{ flex: 1 }}>
            <Text style={{ fontFamily: fonts.sansSemiBold, fontSize: 15, lineHeight: 21, color: ctx.P.ink }} maxFontSizeMultiplier={1.35}>{it.title}</Text>
            {!!it.place && <Text style={{ fontFamily: fonts.sans, fontSize: 13, color: ctx.P.mute, marginTop: 2 }} maxFontSizeMultiplier={1.35}>{it.place}</Text>}
          </View>
        </View>
      ))}
    </View>
  )
}

const s = StyleSheet.create({
  statCell: { flex: 1, borderRadius: 14, borderWidth: StyleSheet.hairlineWidth, paddingVertical: 12, paddingHorizontal: 10, minWidth: 0 },
  checkRow: { flexDirection: 'row', alignItems: 'center', gap: 12, minHeight: 44, paddingVertical: 4 },
  box: { width: 24, height: 24, borderRadius: 7, borderWidth: 2, alignItems: 'center', justifyContent: 'center' },
  stepRow: { flexDirection: 'row', gap: 12, paddingVertical: 8 },
  stepNum: { width: 28, height: 28, borderRadius: 14, alignItems: 'center', justifyContent: 'center', marginTop: 1 },
  tlRow: { flexDirection: 'row', gap: 12 },
  tlRail: { width: 14, alignItems: 'center' },
  tlDot: { width: 10, height: 10, borderRadius: 5, marginTop: 5 },
  tlLine: { flex: 1, width: 2, marginTop: 4 },
  evRow: { flexDirection: 'row', gap: 12, alignItems: 'center', paddingVertical: 12, borderTopWidth: StyleSheet.hairlineWidth },
  evDate: { minWidth: 70, maxWidth: 96, borderRadius: 10, borderWidth: StyleSheet.hairlineWidth, paddingVertical: 8, paddingHorizontal: 8 },
})
