import { createContext, useContext } from 'react'
import { Image, Modal, Pressable, ScrollView, Text, TextInput, TouchableOpacity, View, KeyboardAvoidingView, Platform } from 'react-native'
import Svg, { Circle, Defs, LinearGradient, Line as SvgLine, Path, Stop, Text as SvgText } from 'react-native-svg'
import { Check } from 'lucide-react-native'
import { fonts, radius, smooth } from '../../constants/theme'
import { useTheme } from '../../context/ThemeContext'

// The phone version of the website portal's building blocks (portal/ui.jsx).
// One hub colour runs through all of it, from the hub palette.

export const HubTone = createContext({ a: '#1E3A5F', d: '#1E3A5F', s: '#E8EEF5', m: '#9DB2CC', ink: '#1E3A5F' })
export const useTone = () => useContext(HubTone)

export function initials(name = '') {
  const p = String(name).trim().split(/\s+/).filter(Boolean)
  if (!p.length) return '?'
  return (p[0][0] + (p[1] ? p[1][0] : '')).toUpperCase()
}

export function Txt({ children, style, size = 14, weight = 'sans', color, ...rest }) {
  const { colors } = useTheme()
  const family = weight === 'bold' ? fonts.sansBold : weight === 'semi' ? fonts.sansSemiBold : weight === 'serif' ? fonts.serif : fonts.sans
  return <Text {...rest} style={[{ fontFamily: family, fontSize: size, color: color || colors.textPrimary }, style]}>{children}</Text>
}
export function Sub({ children, style, ...rest }) {
  const { colors } = useTheme()
  return <Txt {...rest} size={12.5} color={colors.textSecondary} style={[{ lineHeight: 17 }, style]}>{children}</Txt>
}

export function Avatar({ name, url, size = 40 }) {
  const tone = useTone()
  const base = { width: size, height: size, borderRadius: size / 2 }
  if (url) return <Image source={{ uri: url }} style={base} />
  return (
    <View style={[base, { backgroundColor: tone.a, alignItems: 'center', justifyContent: 'center' }]}>
      <Txt weight="bold" size={Math.round(size * 0.32)} color="#fff">{initials(name)}</Txt>
    </View>
  )
}

const PILL = { ok: ['#E3F1DD', '#28601F'], warn: ['#FDEBD3', '#8A4A0C'], wait: null }
export function Pill({ tone = 'wait', children }) {
  const { colors, isDark } = useTheme()
  const hub = useTone()
  const c = PILL[tone]
  const bg = c ? (isDark ? 'rgba(255,255,255,0.1)' : c[0]) : (isDark ? 'rgba(255,255,255,0.08)' : hub.s)
  const fg = c ? (isDark ? colors.textPrimary : c[1]) : (isDark ? colors.textPrimary : hub.ink)
  return (
    <View style={{ backgroundColor: bg, borderRadius: 999, paddingHorizontal: 10, paddingVertical: 3, alignSelf: 'flex-start' }}>
      <Txt weight="semi" size={11.5} color={fg}>{children}</Txt>
    </View>
  )
}

export function Kpi({ label, value, sub }) {
  const { colors, isDark } = useTheme()
  return (
    <View style={{ flexBasis: '47.5%', flexGrow: 1, backgroundColor: colors.surface, borderRadius: radius.card, padding: 14, borderWidth: 1, borderColor: colors.border, ...smooth }}>
      <Sub numberOfLines={2}>{label}</Sub>
      <Txt weight="serif" size={28} style={{ marginTop: 4 }} numberOfLines={1} adjustsFontSizeToFit>{value ?? '-'}</Txt>
      <Sub numberOfLines={2}>{sub || ' '}</Sub>
    </View>
  )
}
export function KpiGrid({ children }) {
  return <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 10 }}>{children}</View>
}

export function Card({ title, link, onLink, children, style }) {
  const { colors, isDark } = useTheme()
  const tone = useTone()
  return (
    <View style={[{ backgroundColor: colors.surface, borderRadius: radius.card, padding: 16, borderWidth: 1, borderColor: colors.border, ...smooth }, style]}>
      {(title || link) ? (
        <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', marginBottom: 6 }}>
          {title ? <Txt weight="serif" size={19}>{title}</Txt> : <View />}
          {link ? <TouchableOpacity onPress={onLink} hitSlop={10}><Txt weight="semi" size={13} color={isDark ? tone.m : tone.ink}>{link}</Txt></TouchableOpacity> : null}
        </View>
      ) : null}
      {children}
    </View>
  )
}

export function Empty({ children }) { return <Sub style={{ marginTop: 8 }}>{children}</Sub> }

export function Row({ left, right, onPress, last }) {
  const { colors } = useTheme()
  const Body = onPress ? TouchableOpacity : View
  return (
    <Body onPress={onPress} activeOpacity={0.7} style={{ flexDirection: 'row', alignItems: 'center', gap: 12, paddingVertical: 11, borderTopWidth: 1, borderTopColor: colors.border }}>
      <View style={{ flex: 1, minWidth: 0 }}>{left}</View>
      {right}
    </Body>
  )
}

export function Check48({ done, onToggle, onOpen, label, sub, right }) {
  const { colors } = useTheme()
  const tone = useTone()
  return (
    <View style={{ flexDirection: 'row', alignItems: 'center', gap: 10, borderTopWidth: 1, borderTopColor: colors.border, minHeight: 56 }}>
      <TouchableOpacity onPress={onToggle} accessibilityRole="checkbox" accessibilityState={{ checked: done }} accessibilityLabel={done ? 'Mark as not done' : 'Mark as done'} hitSlop={8} style={{ width: 44, height: 48, alignItems: 'center', justifyContent: 'center' }}>
        <View style={{ width: 24, height: 24, borderRadius: 8, borderWidth: 2, borderColor: done ? tone.a : colors.border, backgroundColor: done ? tone.a : 'transparent', alignItems: 'center', justifyContent: 'center' }}>
          {done ? <Check size={14} color="#fff" strokeWidth={3} /> : null}
        </View>
      </TouchableOpacity>
      <TouchableOpacity onPress={onOpen || onToggle} activeOpacity={0.7} style={{ flex: 1, minWidth: 0, paddingVertical: 8 }}>
        <Txt weight="semi" size={14.5} style={{ textDecorationLine: done ? 'line-through' : 'none', opacity: done ? 0.6 : 1 }}>{label}</Txt>
        {sub ? <Sub numberOfLines={2}>{sub}</Sub> : null}
      </TouchableOpacity>
      {right}
    </View>
  )
}

export function ItemList({ items, empty }) {
  if (!items.length) return <Empty>{empty || 'Nothing here yet.'}</Empty>
  return items.map((it, i) => (
    <Row key={i} left={<><Txt weight="semi" size={14}>{it.t}</Txt>{it.s ? <Sub>{it.s}</Sub> : null}</>} right={it.pill ? <Pill>{it.pill}</Pill> : null} />
  ))
}

export function Bars({ rows, money, pct }) {
  const { colors } = useTheme()
  const tone = useTone()
  const max = Math.max(1, ...rows.map(r => r.value))
  const fmt = v => (money ? `\u20AC${Number(v).toLocaleString('en-IE')}` : pct ? `${Math.round(v)}%` : Number(v).toLocaleString('en-IE'))
  if (!rows.length) return <Empty>Nothing to show yet.</Empty>
  return (
    <View style={{ gap: 11, marginTop: 4 }}>
      {rows.map(r => (
        <View key={r.label}>
          <View style={{ flexDirection: 'row', justifyContent: 'space-between' }}>
            <Txt size={13} style={{ flex: 1 }}>{r.label}</Txt><Txt weight="bold" size={13}>{fmt(r.value)}</Txt>
          </View>
          <View style={{ height: 8, borderRadius: 4, backgroundColor: colors.surfaceAlt, marginTop: 4, overflow: 'hidden' }}>
            <View style={{ height: 8, borderRadius: 4, width: `${Math.max(4, (r.value / max) * 100)}%`, backgroundColor: tone.a }} />
          </View>
        </View>
      ))}
    </View>
  )
}

function smoothPath(pts) {
  let d = `M${pts[0][0].toFixed(1)} ${pts[0][1].toFixed(1)}`
  for (let i = 1; i < pts.length; i++) {
    const [x0, y0] = pts[i - 1], [x1, y1] = pts[i], cx = (x0 + x1) / 2
    d += ` C${cx.toFixed(1)} ${y0.toFixed(1)} ${cx.toFixed(1)} ${y1.toFixed(1)} ${x1.toFixed(1)} ${y1.toFixed(1)}`
  }
  return d
}
let areaId = 0
export function LineChart({ points, money }) {
  const { colors } = useTheme()
  const tone = useTone()
  if (!points.length) return <Empty>Nothing to show yet.</Empty>
  const id = `ar${areaId++}`
  const w = 300, h = 130, pad = 8
  const max = Math.max(1, ...points.map(p => p.value)) * 1.15
  const step = points.length > 1 ? (w - pad * 2) / (points.length - 1) : 0
  const xy = points.map((p, i) => [pad + i * step, h - 18 - (p.value / max) * (h - 34)])
  const last = xy[xy.length - 1]
  const d = points.length > 1 ? smoothPath(xy) : `M${pad} ${last[1]} L${w - pad} ${last[1]}`
  return (
    <View>
      <Svg viewBox={`0 0 ${w} ${h}`} width="100%" height={150}>
        <Defs><LinearGradient id={id} x1="0" y1="0" x2="0" y2="1"><Stop offset="0" stopColor={tone.a} stopOpacity="0.3" /><Stop offset="1" stopColor={tone.a} stopOpacity="0" /></LinearGradient></Defs>
        {[0.25, 0.5, 0.75].map(f => <SvgLine key={f} x1="0" x2={w} y1={(h - 18) * f + 4} y2={(h - 18) * f + 4} stroke={colors.textPrimary} strokeOpacity="0.07" />)}
        <Path d={`${d} L${last[0]} ${h - 18} L${xy[0][0]} ${h - 18} Z`} fill={`url(#${id})`} />
        <Path d={d} fill="none" stroke={tone.a} strokeWidth="2.6" strokeLinecap="round" />
        <Circle cx={last[0]} cy={last[1]} r="5" fill={colors.surface} stroke={tone.a} strokeWidth="2.6" />
        {points.map((p, i) => <SvgText key={i} x={pad + i * step} y={h - 3} textAnchor="middle" fontSize="9.5" fill={colors.textSecondary}>{p.label}</SvgText>)}
      </Svg>
      <Sub>Latest: <Txt weight="bold" size={12.5}>{money ? `\u20AC${points[points.length - 1].value}` : points[points.length - 1].value}</Txt></Sub>
    </View>
  )
}

export function Donut({ parts, centre, sub }) {
  const { colors } = useTheme()
  const tone = useTone()
  const r = 38, c = 2 * Math.PI * r
  const tot = parts.reduce((s, p) => s + p.value, 0) || 1
  const cols = [tone.d, tone.a, tone.m, tone.s]
  let off = 0
  return (
    <View style={{ flexDirection: 'row', alignItems: 'center', gap: 16 }}>
      <Svg width={104} height={104} viewBox="0 0 100 100">
        <Circle r={r} cx="50" cy="50" fill="none" stroke={tone.s} strokeWidth="13" />
        {parts.map((p, i) => { const len = (c * p.value) / tot; const el = <Circle key={p.label} r={r} cx="50" cy="50" fill="none" stroke={cols[i % 4]} strokeWidth="13" strokeDasharray={`${len} ${c - len}`} strokeDashoffset={-off} rotation="-90" origin="50, 50" />; off += len; return el })}
        <SvgText x="50" y="52" textAnchor="middle" fontSize="19" fill={colors.textPrimary}>{centre}</SvgText>
        <SvgText x="50" y="65" textAnchor="middle" fontSize="7.5" fill={colors.textSecondary}>{sub}</SvgText>
      </Svg>
      <View style={{ flex: 1 }}>
        {parts.map((p, i) => (
          <View key={p.label} style={{ flexDirection: 'row', alignItems: 'center', gap: 8, marginVertical: 4 }}>
            <View style={{ width: 10, height: 10, borderRadius: 3, backgroundColor: cols[i % 4] }} />
            <Txt size={13} style={{ flex: 1 }}>{p.label}</Txt><Txt weight="bold" size={13}>{p.value}</Txt>
          </View>
        ))}
      </View>
    </View>
  )
}

export function KeyRows({ rows }) {
  if (!rows.length) return <Empty>Nothing to show yet.</Empty>
  return rows.map(([k, v]) => <Row key={k} left={<Txt size={14}>{k}</Txt>} right={<Txt weight="bold" size={14} style={{ maxWidth: '55%', textAlign: 'right' }}>{v}</Txt>} />)
}

export function Chips({ options, value, onChange }) {
  const { colors } = useTheme()
  const tone = useTone()
  return (
    <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 6 }}>
      {options.map(o => {
        const on = o.key === value
        return (
          <TouchableOpacity key={o.key} onPress={() => onChange(o.key)} activeOpacity={0.8} accessibilityRole="button" accessibilityState={{ selected: on }}
            style={{ paddingHorizontal: 13, paddingVertical: 8, borderRadius: 999, borderWidth: 1, borderColor: on ? tone.a : colors.border, backgroundColor: on ? tone.a : colors.surfaceAlt }}>
            <Txt weight="semi" size={13} color={on ? '#fff' : colors.textPrimary}>{o.label}</Txt>
          </TouchableOpacity>
        )
      })}
    </View>
  )
}

export function Field({ label, children }) {
  return (
    <View style={{ marginBottom: 12 }}>
      <Sub style={{ marginBottom: 5, fontFamily: fonts.sansSemiBold }}>{label}</Sub>
      {children}
    </View>
  )
}
export function Input(props) {
  const { colors } = useTheme()
  return (
    <TextInput placeholderTextColor={colors.textTertiary} {...props}
      style={[{ minHeight: 46, borderRadius: 12, borderWidth: 1, borderColor: colors.border, backgroundColor: colors.surfaceAlt, color: colors.textPrimary, paddingHorizontal: 12, fontFamily: fonts.sans, fontSize: 15 }, props.multiline && { minHeight: 76, paddingTop: 11, textAlignVertical: 'top' }, props.style]} />
  )
}

export function Btn({ label, onPress, disabled, ghost, style }) {
  const { colors } = useTheme()
  const tone = useTone()
  return (
    <TouchableOpacity onPress={onPress} disabled={disabled} activeOpacity={0.85} accessibilityRole="button"
      style={[{ minHeight: 48, borderRadius: 14, alignItems: 'center', justifyContent: 'center', paddingHorizontal: 16, marginTop: 12, backgroundColor: ghost ? 'transparent' : tone.a, borderWidth: ghost ? 1 : 0, borderColor: colors.border, opacity: disabled ? 0.5 : 1 }, style]}>
      <Txt weight="bold" size={14.5} color={ghost ? colors.textPrimary : '#fff'}>{label}</Txt>
    </TouchableOpacity>
  )
}

export function Sheet({ title, onClose, children }) {
  const { colors } = useTheme()
  return (
    <Modal transparent animationType="slide" onRequestClose={onClose} visible>
      <KeyboardAvoidingView behavior={Platform.OS === 'ios' ? 'padding' : undefined} style={{ flex: 1, justifyContent: 'flex-end' }}>
        <Pressable onPress={onClose} style={{ ...StyleAbsolute, backgroundColor: 'rgba(0,0,0,0.45)' }} accessibilityLabel="Close" />
        <View style={{ maxHeight: '88%', backgroundColor: colors.surface, borderTopLeftRadius: 24, borderTopRightRadius: 24, padding: 18, paddingBottom: 30 }}>
          <Txt weight="serif" size={22} style={{ marginBottom: 12 }}>{title}</Txt>
          <ScrollView keyboardShouldPersistTaps="handled" showsVerticalScrollIndicator={false}>{children}</ScrollView>
        </View>
      </KeyboardAvoidingView>
    </Modal>
  )
}
const StyleAbsolute = { position: 'absolute', top: 0, left: 0, right: 0, bottom: 0 }

export function Opt({ children, onPress, on }) {
  const { colors } = useTheme()
  const tone = useTone()
  return (
    <TouchableOpacity onPress={onPress} activeOpacity={0.8} style={{ minHeight: 48, justifyContent: 'center', paddingHorizontal: 14, borderRadius: 12, borderWidth: 1, borderColor: on ? tone.a : colors.border, backgroundColor: colors.surfaceAlt, marginTop: 8 }}>
      <Txt weight="semi" size={14.5}>{children}</Txt>
    </TouchableOpacity>
  )
}
