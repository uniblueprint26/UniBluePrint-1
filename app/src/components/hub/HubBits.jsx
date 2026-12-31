import { View, Text, StyleSheet, TouchableOpacity } from 'react-native'
import { Card, Eyebrow, Body, Btn } from '../explore/ToolBits'
import { useTheme } from '../../context/ThemeContext'
import { useAuth } from '../../context/AuthContext'
import { useHub, leaveSample } from '../../lib/hubStore'
import { teamOf } from '../../constants/placementCurriculum'
import { fonts } from '../../constants/theme'

// The hub data, with the person's team resolved.
export function useHubData() {
  const { user } = useAuth()
  const hub = useHub(user?.id)
  const team = hub.s.profile.team || hub.meta.team || ''
  return { ...hub, userId: user?.id, team, teamInfo: teamOf(team) }
}

export function SampleBanner({ sample }) {
  const { colors } = useTheme()
  if (!sample) return null
  return (
    <View style={[st.banner, { backgroundColor: colors.tabFill, borderColor: colors.border }]}>
      <View style={{ flex: 1 }}>
        <Text style={[st.bannerTitle, { color: colors.textPrimary }]}>Sample data</Text>
        <Text style={[st.bannerBody, { color: colors.textSecondary }]}>This is made up so you can see how it looks. Nothing is saved.</Text>
      </View>
      <TouchableOpacity onPress={leaveSample} accessibilityRole="button" style={[st.bannerBtn, { borderColor: colors.border }]}>
        <Text style={{ fontFamily: fonts.sansSemiBold, fontSize: 13, color: colors.textPrimary }}>Use mine</Text>
      </TouchableOpacity>
    </View>
  )
}

export function Section({ title, action, onAction, children, style }) {
  const { colors } = useTheme()
  return (
    <View style={[{ marginTop: 26 }, style]}>
      <View style={st.secHead}>
        <Eyebrow>{title}</Eyebrow>
        {!!action && <TouchableOpacity onPress={onAction} hitSlop={10} accessibilityRole="button"><Text style={{ fontFamily: fonts.sansSemiBold, fontSize: 13, color: colors.textPrimary }}>{action}</Text></TouchableOpacity>}
      </View>
      <View style={{ marginTop: 10 }}>{children}</View>
    </View>
  )
}

export function Pill({ label, color, solid }) {
  const { colors } = useTheme()
  const c = color || colors.textSecondary
  return (
    <View style={[st.pill, solid ? { backgroundColor: c } : { borderColor: c, borderWidth: 1 }]}>
      <Text style={[st.pillText, { color: solid ? '#fff' : c }]}>{label}</Text>
    </View>
  )
}

export function ChipRow({ options, value, onChange, scroll = false }) {
  const { colors } = useTheme()
  return (
    <View style={st.chips}>
      {options.map(o => {
        const on = value === o.key
        return (
          <TouchableOpacity key={o.key} onPress={() => onChange(o.key)} accessibilityRole="button" accessibilityState={{ selected: on }}
            style={[st.chip, on ? { backgroundColor: colors.accentBg, borderColor: colors.accentBg } : { borderColor: colors.border }]}>
            <Text style={[st.chipText, { color: on ? colors.accentFg : colors.textPrimary }]}>{o.label}</Text>
          </TouchableOpacity>
        )
      })}
    </View>
  )
}

export function Empty({ title, body, actionLabel, onAction }) {
  const { colors } = useTheme()
  return (
    <Card style={{ alignItems: 'center', paddingVertical: 24 }}>
      <Text style={{ fontFamily: fonts.serif, fontSize: 19, textAlign: 'center', color: colors.textPrimary }}>{title}</Text>
      {!!body && <Body secondary style={{ textAlign: 'center', marginTop: 6 }}>{body}</Body>}
      {!!actionLabel && <Btn label={actionLabel} onPress={onAction} kind="secondary" style={{ marginTop: 14 }} />}
    </Card>
  )
}

const st = StyleSheet.create({
  banner: { flexDirection: 'row', alignItems: 'center', gap: 12, padding: 12, borderRadius: 14, borderWidth: StyleSheet.hairlineWidth, marginBottom: 12 },
  bannerTitle: { fontFamily: fonts.sansSemiBold, fontSize: 14 },
  bannerBody: { fontFamily: fonts.sans, fontSize: 12.5, marginTop: 1, lineHeight: 17 },
  bannerBtn: { paddingHorizontal: 12, paddingVertical: 8, borderRadius: 10, borderWidth: 1 },
  secHead: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  pill: { alignSelf: 'flex-start', paddingHorizontal: 9, paddingVertical: 3, borderRadius: 10 },
  pillText: { fontFamily: fonts.sansSemiBold, fontSize: 11 },
  chips: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  chip: { paddingHorizontal: 13, paddingVertical: 8, borderRadius: 18, borderWidth: 1 },
  chipText: { fontFamily: fonts.sansMedium, fontSize: 13 },
})
