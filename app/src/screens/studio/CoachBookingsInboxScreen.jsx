import { useCallback, useState } from 'react'
import { View, Text, StyleSheet, Alert } from 'react-native'
import { useFocusEffect } from '@react-navigation/native'
import { ToolScreen, Card, Eyebrow, Body, Btn, Field, FormSheet } from '../../components/explore/ToolBits'
import { Busy, SwitchingOn, Empty, Pill, useMyCoach, fmtWhen, euros } from '../../components/toolkit/ToolkitBits'
import { listCoachBookings, answerBooking, friendly } from '../../lib/coachToolkit'
import { fonts } from '../../constants/theme'
import { useTheme } from '../../context/ThemeContext'

const KIND = { video: 'Video call', phone: 'Phone call', in_person: 'In person' }

export default function CoachBookingsInboxScreen({ navigation }) {
  const { colors } = useTheme()
  const { coach, loading: coachLoading } = useMyCoach()
  const [rows, setRows] = useState([])
  const [loading, setLoading] = useState(true)
  const [missing, setMissing] = useState(false)
  const [target, setTarget] = useState(null)
  const [link, setLink] = useState('')
  const [busy, setBusy] = useState(false)

  const load = useCallback(async () => {
    if (!coach?.coach_slug) return
    const r = await listCoachBookings(coach.coach_slug)
    setRows(r.data || []); setMissing(r.missing); setLoading(false)
  }, [coach?.coach_slug])
  useFocusEffect(useCallback(() => { load() }, [load]))

  async function decide(accept) {
    if (accept && link.trim() && !/^https:\/\//i.test(link.trim())) return Alert.alert('Check the link', 'A call link must start with https://')
    setBusy(true)
    const r = await answerBooking(target.id, accept, link.trim())
    setBusy(false)
    if (r.error) return Alert.alert('Not saved', friendly(r.error))
    setTarget(null); setLink(''); load()
  }
  const asks = rows.filter(r => r.status === 'requested')
  const coming = rows.filter(r => r.status === 'confirmed')

  const Line = ({ b }) => (
    <>
      <Text style={[st.when, { color: colors.textPrimary }]}>{b.starts_at ? fmtWhen(b.starts_at) : `${b.slot_date || ''} ${b.slot_label || ''}`}</Text>
      <Body secondary style={{ marginTop: 2 }}>{[b.call_kind && KIND[b.call_kind], b.pricelist_item, b.amount_cents ? euros(b.amount_cents) : null].filter(Boolean).join(' · ')}</Body>
      {!!b.message && <Body style={{ marginTop: 8 }}>"{b.message}"</Body>}
    </>
  )

  return (
    <ToolScreen navigation={navigation} title="Bookings" subtitle="Requests and upcoming sessions">
      {coachLoading || loading ? <Busy /> : missing ? <SwitchingOn what="Bookings" /> : (
        <>
          <Eyebrow>Asking for a time</Eyebrow>
          {asks.length === 0 ? <Empty title="No requests right now" body="New requests show up here, and we nudge you." /> : asks.map(b => (
            <Card key={b.id} style={{ marginTop: 10 }}>
              <Line b={b} />
              <View style={st.btns}>
                <Btn style={{ flex: 1 }} label="Accept" onPress={() => { setTarget(b); setLink('') }} />
                <Btn style={{ flex: 1 }} kind="secondary" label="Decline" onPress={() => Alert.alert('Decline this request?', 'They will be told it did not work out.', [{ text: 'Cancel', style: 'cancel' }, { text: 'Decline', style: 'destructive', onPress: async () => { await answerBooking(b.id, false); load() } }])} />
              </View>
            </Card>
          ))}
          <Eyebrow style={{ marginTop: 26 }}>Coming up</Eyebrow>
          {coming.length === 0 ? <Body secondary style={{ marginTop: 8 }}>Nothing confirmed yet.</Body> : coming.map(b => (
            <Card key={b.id} style={{ marginTop: 10 }}>
              <View style={st.head}><View style={{ flex: 1 }}><Line b={b} /></View><Pill label="Confirmed" tone="good" /></View>
              {!!b.meeting_link && <Body secondary style={{ marginTop: 8 }}>Link: {b.meeting_link}</Body>}
            </Card>
          ))}
        </>
      )}
      <FormSheet visible={!!target} onClose={() => setTarget(null)} title="Confirm this session">
        <View style={{ paddingTop: 6 }}>
          <Field label="Call link" hint="Optional. Leave blank if you use the link from your hours." value={link} onChangeText={setLink} autoCapitalize="none" placeholder="https://" />
          <Btn label={busy ? 'Saving' : 'Confirm'} onPress={() => decide(true)} disabled={busy} style={{ marginTop: 14 }} />
        </View>
      </FormSheet>
    </ToolScreen>
  )
}

const st = StyleSheet.create({
  when: { fontFamily: fonts.sansSemiBold, fontSize: 15.5 },
  btns: { flexDirection: 'row', gap: 10, marginTop: 14 },
  head: { flexDirection: 'row', alignItems: 'flex-start', gap: 10 },
})
