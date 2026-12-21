import { useEffect, useState } from 'react'
import { View, Text, StyleSheet, ActivityIndicator } from 'react-native'
import { Check, Clock, MessageCircle } from 'lucide-react-native'
import { Card, Eyebrow, Body } from '../explore/ToolBits'
import { PERK_STATUS_LABEL } from '../../constants/perks'
import { fonts } from '../../constants/theme'
import { useTheme } from '../../context/ThemeContext'
import { useAuth } from '../../context/AuthContext'
import { supabase } from '../../lib/supabase'

// Small shared pieces for the coach, partner and ticket screens.

// The coach record of the signed in person: their slug and name.
export function useMyCoach() {
  const { user } = useAuth()
  const [state, setState] = useState({ loading: true, coach: null })
  useEffect(() => {
    let off = false
    if (!user?.id) { setState({ loading: false, coach: null }); return }
    supabase.from('coach_profiles').select('user_id, coach_slug, specialisation').eq('user_id', user.id).maybeSingle()
      .then(({ data }) => { if (!off) setState({ loading: false, coach: data || null }) })
      .catch(() => { if (!off) setState({ loading: false, coach: null }) })
    return () => { off = true }
  }, [user?.id])
  return { ...state, userId: user?.id }
}

// The partner record of the signed in person.
export function useMyPartner() {
  const { user } = useAuth()
  const [state, setState] = useState({ loading: true, partner: null })
  useEffect(() => {
    let off = false
    if (!user?.id) { setState({ loading: false, partner: null }); return }
    supabase.from('partner_users').select('partner_id, partners(id, name, partner_slug, logo_url, verified)').eq('user_id', user.id).limit(1)
      .then(({ data }) => { if (!off) setState({ loading: false, partner: data?.[0]?.partners || null }) })
      .catch(() => { if (!off) setState({ loading: false, partner: null }) })
    return () => { off = true }
  }, [user?.id])
  return { ...state, userId: user?.id }
}

export function Busy() {
  const { colors } = useTheme()
  return <View style={{ paddingVertical: 36, alignItems: 'center' }}><ActivityIndicator color={colors.textSecondary} /></View>
}

// Shown while the database side is not switched on yet.
export function SwitchingOn({ what = 'This' }) {
  return (
    <Card style={{ marginTop: 16 }}>
      <Eyebrow>Switching on soon</Eyebrow>
      <Body secondary style={{ marginTop: 8 }}>{what} is built and waiting for the next update to go live. Check back soon.</Body>
    </Card>
  )
}

export function Empty({ title, body }) {
  const { colors } = useTheme()
  return (
    <Card style={{ marginTop: 14 }}>
      <Text style={[s.emptyTitle, { color: colors.textPrimary }]}>{title}</Text>
      {!!body && <Body secondary style={{ marginTop: 6 }}>{body}</Body>}
    </Card>
  )
}

export function Pill({ label, tone = 'plain' }) {
  const { colors } = useTheme()
  const bg = tone === 'good' ? 'rgba(46,160,120,0.16)' : tone === 'warn' ? 'rgba(217,150,60,0.18)' : colors.tabFill
  const fg = tone === 'good' ? colors.success || '#1E8F7A' : tone === 'warn' ? '#B7791F' : colors.textSecondary
  return (
    <View style={[s.pill, { backgroundColor: bg }]}>
      <Text style={[s.pillText, { color: fg }]}>{label}</Text>
    </View>
  )
}

// The perks list: what is included, what is coming, what to ask the team for.
export function PerksList({ perks, title = 'Your perks' }) {
  const { colors } = useTheme()
  return (
    <View>
      <Eyebrow style={{ marginTop: 28 }}>{title}</Eyebrow>
      <Card style={{ marginTop: 10, paddingVertical: 6 }}>
        {perks.map((p, i) => {
          const Icon = p.status === 'live' ? Check : p.status === 'soon' ? Clock : MessageCircle
          const tone = p.status === 'live' ? 'good' : p.status === 'ask' ? 'warn' : 'plain'
          return (
            <View key={p.key} style={[s.perk, i > 0 && { borderTopWidth: StyleSheet.hairlineWidth, borderTopColor: colors.border }]}>
              <View style={[s.perkIcon, { backgroundColor: colors.tabFill }]}>
                <Icon size={15} color={colors.textPrimary} strokeWidth={2} />
              </View>
              <View style={{ flex: 1, minWidth: 0 }}>
                <View style={s.perkHead}>
                  <Text style={[s.perkTitle, { color: colors.textPrimary }]}>{p.title}</Text>
                  <Pill label={PERK_STATUS_LABEL[p.status]} tone={tone} />
                </View>
                <Text style={[s.perkBody, { color: colors.textSecondary }]}>{p.body}</Text>
              </View>
            </View>
          )
        })}
      </Card>
    </View>
  )
}

// Date helpers for Irish time, shared by booking screens.
export function fmtWhen(iso) {
  if (!iso) return ''
  const d = new Date(iso)
  return d.toLocaleString('en-IE', { weekday: 'short', day: 'numeric', month: 'short', hour: 'numeric', minute: '2-digit', timeZone: 'Europe/Dublin' })
}
export function fmtDay(iso) {
  return new Date(iso).toLocaleDateString('en-IE', { weekday: 'short', day: 'numeric', month: 'short', timeZone: 'Europe/Dublin' })
}
export function fmtTime(iso) {
  return new Date(iso).toLocaleTimeString('en-IE', { hour: 'numeric', minute: '2-digit', timeZone: 'Europe/Dublin' })
}
export function dayKey(iso) {
  return new Date(iso).toLocaleDateString('en-CA', { timeZone: 'Europe/Dublin' })
}
export function euros(cents) {
  if (!cents) return 'Free'
  const e = cents / 100
  return `€${Number.isInteger(e) ? e : e.toFixed(2)}`
}

const s = StyleSheet.create({
  emptyTitle: { fontFamily: fonts.serif, fontSize: 18 },
  pill: { alignSelf: 'flex-start', paddingHorizontal: 9, paddingVertical: 3, borderRadius: 999 },
  pillText: { fontFamily: fonts.sansSemiBold, fontSize: 11 },
  perk: { flexDirection: 'row', gap: 12, paddingVertical: 14 },
  perkIcon: { width: 30, height: 30, borderRadius: 16, alignItems: 'center', justifyContent: 'center', marginTop: 1 },
  perkHead: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: 8 },
  perkTitle: { flex: 1, fontFamily: fonts.sansSemiBold, fontSize: 14.5 },
  perkBody: { fontFamily: fonts.sans, fontSize: 13.5, lineHeight: 20, marginTop: 4 },
})
