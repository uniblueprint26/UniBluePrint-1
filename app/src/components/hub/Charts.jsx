import { View, Text, StyleSheet } from 'react-native'
import Svg, { Rect, Path, Circle, Line, Polygon, Text as SText, Defs, LinearGradient, Stop, G } from 'react-native-svg'
import { useTheme } from '../../context/ThemeContext'
import { fonts } from '../../constants/theme'

// Small charts drawn with react-native-svg. No chart library, so they work on
// every phone and on web. Colours come from the theme so light and dark both work.
export const CHART = { blue: '#4A8FE0', teal: '#2E9E83', amber: '#D2833A', rose: '#C45A9B' }

export function BarChart({ data, height = 120, color = CHART.blue, width = 300, unit = '', showValues = true, max }) {
  const { colors } = useTheme()
  const top = max || Math.max(1, ...data.map(d => d.value))
  const gap = 8
  const bw = Math.min(46, (width - gap * (data.length - 1)) / data.length)
  const x0 = (width - (bw * data.length + gap * (data.length - 1))) / 2
  const h = height - 34
  return (
    <Svg width="100%" height={height} viewBox={`0 0 ${width} ${height}`}>
      <Line x1="0" y1={h + 6} x2={width} y2={h + 6} stroke={colors.border} strokeWidth="1" />
      {data.map((d, i) => {
        const bh = Math.max(d.value > 0 ? 3 : 0, (d.value / top) * (h - 10))
        const x = x0 + i * (bw + gap)
        return (
          <G key={i}>
            <Rect x={x} y={h + 6 - bh} width={bw} height={bh} rx={Math.min(6, bw / 2)} fill={d.color || color} opacity={d.value > 0 ? 1 : 0.2} />
            {showValues && d.value > 0 && <SText x={x + bw / 2} y={h + 6 - bh - 4} fontSize="10" fill={colors.textSecondary} textAnchor="middle" fontFamily={fonts.sansMedium}>{Math.round(d.value * 10) / 10}{unit}</SText>}
            <SText x={x + bw / 2} y={height - 8} fontSize="10" fill={colors.textSecondary} textAnchor="middle" fontFamily={fonts.sans}>{d.label}</SText>
          </G>
        )
      })}
    </Svg>
  )
}

export function AreaChart({ values, labels = [], height = 110, color = CHART.blue, width = 300, max }) {
  const { colors } = useTheme()
  if (!values.length) return null
  const top = max || Math.max(1, ...values) * 1.15
  const h = height - 26
  const step = values.length > 1 ? width / (values.length - 1) : 0
  const pts = values.map((v, i) => [values.length > 1 ? i * step : width / 2, h + 4 - (v / top) * (h - 6)])
  const line = pts.map((p, i) => `${i ? 'L' : 'M'}${p[0].toFixed(1)} ${p[1].toFixed(1)}`).join(' ')
  const area = `${line} L${pts[pts.length - 1][0]} ${h + 4} L${pts[0][0]} ${h + 4} Z`
  return (
    <Svg width="100%" height={height} viewBox={`0 0 ${width} ${height}`}>
      <Defs>
        <LinearGradient id="ag" x1="0" y1="0" x2="0" y2="1">
          <Stop offset="0" stopColor={color} stopOpacity="0.35" />
          <Stop offset="1" stopColor={color} stopOpacity="0" />
        </LinearGradient>
      </Defs>
      {[0.25, 0.5, 0.75].map(f => <Line key={f} x1="0" x2={width} y1={h + 4 - f * (h - 6)} y2={h + 4 - f * (h - 6)} stroke={colors.border} strokeWidth="0.6" strokeDasharray="3 4" />)}
      <Path d={area} fill="url(#ag)" />
      <Path d={line} stroke={color} strokeWidth="2.4" fill="none" strokeLinecap="round" strokeLinejoin="round" />
      {pts.map((p, i) => <Circle key={i} cx={p[0]} cy={p[1]} r={i === pts.length - 1 ? 4 : 2.6} fill={colors.surface} stroke={color} strokeWidth="2" />)}
      {labels.map((l, i) => (i === labels.length - 1 || (i % Math.ceil(labels.length / 4) === 0 && labels.length - 1 - i > Math.ceil(labels.length / 4) / 2)) && (
        <SText key={i} x={Math.min(width - 14, Math.max(14, pts[i]?.[0] ?? 0))} y={height - 6} fontSize="9.5" fill={colors.textSecondary} textAnchor="middle" fontFamily={fonts.sans}>{l}</SText>
      ))}
    </Svg>
  )
}

export function Donut({ value, max = 100, size = 96, stroke = 10, color = CHART.blue, label, sub }) {
  const { colors } = useTheme()
  const r = (size - stroke) / 2
  const c = 2 * Math.PI * r
  const f = Math.max(0, Math.min(1, max ? value / max : 0))
  return (
    <View style={{ width: size, height: size, alignItems: 'center', justifyContent: 'center' }}>
      <Svg width={size} height={size}>
        <Circle cx={size / 2} cy={size / 2} r={r} stroke={colors.tabFill} strokeWidth={stroke} fill="none" />
        <Circle cx={size / 2} cy={size / 2} r={r} stroke={color} strokeWidth={stroke} fill="none" strokeLinecap="round"
          strokeDasharray={`${c * f} ${c}`} transform={`rotate(-90 ${size / 2} ${size / 2})`} />
      </Svg>
      <View style={StyleSheet.absoluteFill} pointerEvents="none">
        <View style={s.donutMid}>
          <Text style={[s.donutLabel, { color: colors.textPrimary }]}>{label ?? `${Math.round(f * 100)}%`}</Text>
          {!!sub && <Text style={[s.donutSub, { color: colors.textSecondary }]}>{sub}</Text>}
        </View>
      </View>
    </View>
  )
}

// Skills map. values are 0 to 4.
export function Radar({ labels, values, size = 260, color = CHART.blue, maxValue = 4, targets }) {
  const { colors } = useTheme()
  const n = labels.length
  if (n < 3) return null
  const cx = size / 2, cy = size / 2, R = size / 2 - 40
  const pt = (i, v) => { const a = -Math.PI / 2 + (i * 2 * Math.PI) / n; return [cx + Math.cos(a) * R * (v / maxValue), cy + Math.sin(a) * R * (v / maxValue)] }
  const poly = vals => vals.map((v, i) => pt(i, v).map(x => x.toFixed(1)).join(',')).join(' ')
  return (
    <Svg width="100%" height={size} viewBox={`0 0 ${size} ${size}`}>
      {[1, 2, 3, 4].map(l => <Polygon key={l} points={poly(labels.map(() => l))} fill="none" stroke={colors.border} strokeWidth="0.8" />)}
      {labels.map((_, i) => { const [x, y] = pt(i, maxValue); return <Line key={i} x1={cx} y1={cy} x2={x} y2={y} stroke={colors.border} strokeWidth="0.6" /> })}
      {targets && <Polygon points={poly(targets)} fill="none" stroke={CHART.teal} strokeWidth="1.4" strokeDasharray="4 4" />}
      <Polygon points={poly(values)} fill={color} fillOpacity="0.28" stroke={color} strokeWidth="2.2" />
      {values.map((v, i) => { const [x, y] = pt(i, v); return <Circle key={i} cx={x} cy={y} r="3.4" fill={color} /> })}
      {labels.map((l, i) => {
        const [x, y] = pt(i, maxValue + 0.95)
        return <SText key={l} x={x} y={y + 3} fontSize="10.5" fill={colors.textSecondary} textAnchor="middle" fontFamily={fonts.sansMedium}>{l}</SText>
      })}
    </Svg>
  )
}

// Weeks of working days. Filled when online.
export function HeatGrid({ weeks, color = CHART.teal }) {
  const { colors } = useTheme()
  return (
    <View style={{ flexDirection: 'row', gap: 6 }}>
      {weeks.map((w, wi) => (
        <View key={wi} style={{ flex: 1, gap: 6 }}>
          {w.map(d => (
            <View key={d.key} accessibilityLabel={`${d.label} ${d.on ? 'online' : d.future ? 'to come' : 'not online'}`}
              style={{ aspectRatio: 1, borderRadius: 8, backgroundColor: d.on ? color : colors.tabFill, opacity: d.future ? 0.35 : 1 }} />
          ))}
        </View>
      ))}
    </View>
  )
}

export function Meter({ value, max = 100, color = CHART.blue, height = 8, style }) {
  const { colors } = useTheme()
  const f = Math.max(0, Math.min(1, max ? value / max : 0))
  return (
    <View style={[{ height, borderRadius: height / 2, backgroundColor: colors.tabFill, overflow: 'hidden' }, style]}>
      <View style={{ width: `${f * 100}%`, height: '100%', borderRadius: height / 2, backgroundColor: color }} />
    </View>
  )
}

// One number with a label and a small note.
export function StatTile({ value, label, note, color, style }) {
  const { colors } = useTheme()
  return (
    <View style={[s.tile, { backgroundColor: colors.surface, borderColor: colors.border }, style]}>
      <Text style={[s.tileValue, { color: color || colors.textPrimary }]}>{value}</Text>
      <Text style={[s.tileLabel, { color: colors.textPrimary }]}>{label}</Text>
      {!!note && <Text style={[s.tileNote, { color: colors.textSecondary }]}>{note}</Text>}
    </View>
  )
}

export function Legend({ items }) {
  const { colors } = useTheme()
  return (
    <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 14, marginTop: 8 }}>
      {items.map(i => (
        <View key={i.label} style={{ flexDirection: 'row', alignItems: 'center', gap: 6 }}>
          <View style={{ width: 9, height: 9, borderRadius: 6, backgroundColor: i.color }} />
          <Text style={{ fontFamily: fonts.sans, fontSize: 12, color: colors.textSecondary }}>{i.label}</Text>
        </View>
      ))}
    </View>
  )
}

const s = StyleSheet.create({
  donutMid: { flex: 1, alignItems: 'center', justifyContent: 'center' },
  donutLabel: { fontFamily: fonts.sansBold, fontSize: 18 },
  donutSub: { fontFamily: fonts.sans, fontSize: 10.5, marginTop: -1 },
  tile: { flex: 1, minWidth: 0, borderRadius: 16, borderWidth: StyleSheet.hairlineWidth, paddingVertical: 14, paddingHorizontal: 14 },
  tileValue: { fontFamily: fonts.serif, fontSize: 30, lineHeight: 34 },
  tileLabel: { fontFamily: fonts.sansSemiBold, fontSize: 13, marginTop: 4 },
  tileNote: { fontFamily: fonts.sans, fontSize: 11.5, marginTop: 2, lineHeight: 16 },
})
