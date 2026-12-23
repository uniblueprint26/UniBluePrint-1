import { View, Text, StyleSheet } from 'react-native'
import { fonts } from '../../../constants/theme'
import { parseInline } from '../../../lib/weekly/text'

// Text blocks: headline, small label, subheading, paragraph, pull quote, callout, byline.
// Sizes use fixed fonts but allow the reader's text size up to a limit, so nothing breaks.

export function Inline({ text, style, bold }) {
  const parts = parseInline(text)
  return (
    <Text style={style} maxFontSizeMultiplier={1.4}>
      {parts.map((p, i) => (
        <Text key={i} style={[p.bold && { fontFamily: bold || fonts.sansBold }, p.italic && { fontStyle: 'italic' }]}>{p.text}</Text>
      ))}
    </Text>
  )
}

const SIZES = { l: [31, 37], m: [24, 30], s: [19, 25] }

export function Headline({ block, ctx }) {
  const [fs, lh] = SIZES[block.size] || SIZES.l
  return (
    <Text
      accessibilityRole="header"
      maxFontSizeMultiplier={1.25}
      style={{ fontFamily: fonts.serif, fontSize: fs, lineHeight: lh, color: ctx.P.ink, textAlign: block.align === 'centre' ? 'center' : 'left' }}
    >
      {block.text}
    </Text>
  )
}

export function Kicker({ block, ctx }) {
  return (
    <Text
      maxFontSizeMultiplier={1.3}
      style={{ fontFamily: fonts.sansSemiBold, fontSize: 11, letterSpacing: 2.6, color: ctx.P.kick || ctx.P.mute, textAlign: block.align === 'centre' ? 'center' : 'left' }}
    >
      {block.text.toUpperCase()}
    </Text>
  )
}

export function Subhead({ block, ctx }) {
  return (
    <Text accessibilityRole="header" maxFontSizeMultiplier={1.3} style={{ fontFamily: fonts.serifItalic, fontSize: 18, lineHeight: 25, color: ctx.P.mute }}>
      {block.text}
    </Text>
  )
}

export function Paragraph({ block, ctx }) {
  const centre = block.align === 'centre'
  const style = block.style === 'serif'
    ? { fontFamily: fonts.serif, fontSize: 17, lineHeight: 27 }
    : block.style === 'italic'
      ? { fontFamily: fonts.serifItalic, fontSize: 17.5, lineHeight: 28 }
      : { fontFamily: fonts.sans, fontSize: 15, lineHeight: 24 }
  const paras = block.text.split('\n\n')
  const textStyle = [style, { color: ctx.P.ink, textAlign: centre ? 'center' : 'left' }]
  return (
    <View style={{ gap: 12 }}>
      {paras.map((para, i) => {
        const flat = para.replace(/\n/g, ' ')
        // The opening paragraph of a page starts with a raised initial, as in a printed magazine.
        if (i === 0 && !centre && ctx.dropCapId === block.id && ctx.P.kick && flat.length >= 140 && !/[*_]/.test(flat)) {
          return (
            <Text key={i} style={textStyle} maxFontSizeMultiplier={1.4}>
              <Text style={{ fontFamily: fonts.serif, fontSize: 46, lineHeight: 40, color: ctx.P.kick }}>{flat.charAt(0)}</Text>
              {flat.slice(1)}
            </Text>
          )
        }
        return <Inline key={i} text={flat} style={textStyle} />
      })}
    </View>
  )
}

export function PullQuote({ block, ctx }) {
  return (
    <View style={[s.quoteWrap, { borderLeftColor: ctx.P.accent }]} accessible accessibilityLabel={`Quote. ${block.text}${block.by ? `. ${block.by}` : ''}`}>
      <Text style={{ fontFamily: fonts.serifItalic, fontSize: 22, lineHeight: 31, color: ctx.P.ink }} maxFontSizeMultiplier={1.25}>{`“${block.text}”`}</Text>
      {!!block.by && <Text style={{ fontFamily: fonts.sansSemiBold, fontSize: 13, color: ctx.P.mute, marginTop: 10 }} maxFontSizeMultiplier={1.3}>{block.by}</Text>}
    </View>
  )
}

export function Callout({ block, ctx }) {
  const bg = block.tone === 'tip' ? ctx.P.calloutTip : block.tone === 'warn' ? ctx.P.calloutWarn : ctx.P.calloutInfo
  return (
    <View style={[s.callout, { backgroundColor: bg, borderColor: ctx.P.rule }]}>
      {!!block.title && <Text style={{ fontFamily: fonts.sansSemiBold, fontSize: 14, color: ctx.P.ink, marginBottom: 4 }} maxFontSizeMultiplier={1.3}>{block.title}</Text>}
      <Inline text={block.text.replace(/\n/g, ' ')} style={{ fontFamily: fonts.sans, fontSize: 14, lineHeight: 21, color: ctx.P.ink }} />
    </View>
  )
}

export function Byline({ block, ctx }) {
  const bits = [block.role, block.date].filter(Boolean).join('  ·  ')
  return (
    <View>
      <Text style={{ fontFamily: fonts.sansSemiBold, fontSize: 13.5, color: ctx.P.ink }} maxFontSizeMultiplier={1.3}>{`By ${block.name}`}</Text>
      {!!bits && <Text style={{ fontFamily: fonts.sans, fontSize: 12.5, color: ctx.P.mute, marginTop: 2 }} maxFontSizeMultiplier={1.3}>{bits}</Text>}
    </View>
  )
}

const s = StyleSheet.create({
  quoteWrap: { borderLeftWidth: 3, paddingLeft: 16, paddingVertical: 4 },
  callout: { borderRadius: 14, borderWidth: StyleSheet.hairlineWidth, paddingHorizontal: 14, paddingVertical: 12 },
})
