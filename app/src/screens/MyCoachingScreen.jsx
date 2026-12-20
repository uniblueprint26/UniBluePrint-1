import { useCallback, useState } from 'react'
import { View, Text, StyleSheet, Alert, Linking } from 'react-native'
import { useFocusEffect } from '@react-navigation/native'
import { Check, Circle, Video } from 'lucide-react-native'
import { ToolScreen, Card, Eyebrow, Body, Btn, Chip, Field, FormSheet } from '../components/explore/ToolBits'
import Press from '../components/ui/Press'
import { Busy, Empty, Pill, fmtWhen, fmtDay, euros } from '../components/toolkit/ToolkitBits'
import { listMyBookings, listMyProgrammes, listMyCheckins, completeItem, answerCheckin, cancelMyBooking, friendly } from '../lib/coachToolkit'
import { syncCoachingReminders, remindersAllowed, openCalendarLink } from '../lib/coachReminders'
import { fonts } from '../constants/theme'
import { useTheme } from '../context/ThemeContext'
import { useAuth } from '../context/AuthContext'

const STATUS = { requested: ['Waiting for your coach', 'plain'], confirmed: ['Confirmed', 'good'], pending_payment: ['Payment needed', 'warn'], cancelled: ['Cancelled', 'plain'] }
const MOODS = [[1, 'Low'], [2, 'Flat'], [3, 'Okay'], [4, 'Good'], [5, 'Great']]

// The member's coaching home: sessions, the plan their coach set, and
// check-ins to answer.
export default function MyCoachingScreen({ navigation }) {
  const { colors } = useTheme()
  const { user } = useAuth()
  const [bookings, setBookings] = useState([])
  const [progs, setProgs] = useState([])
  const [checks, setChecks] = useState([])
  const [loading, setLoading] = useState(true)
  const [target, setTarget] = useState(null)
  const [mood, setMood] = useState(null)
  const [answer, setAnswer] = useState('')
  const [busy, setBusy] = useState(false)
  const [remind, setRemind] = useState('unknown')

  const load = useCallback(async () => {
    if (!user?.id) return
    const [b, p, c] = await Promise.all([listMyBookings(user.id), listMyProgrammes(user.id), listMyCheckins(user.id)])
    setBookings(b.data || []); setProgs(p.data || []); setChecks(c.data || [])
    setLoading(false)
    if (await remindersAllowed()) { setRemind('on'); syncCoachingReminders({ bookings: b.data || [], checkins: c.data || [] }) }
    else setRemind('off')
  }, [user?.id])
  useFocusEffect(useCallback(() => { load() }, [load]))

  async function tick(item) {
    const done = !item.done_at
    setProgs(ps => ps.map(p => ({ ...p, coach_programme_items: p.coach_programme_items.map(i => i.id === item.id ? { ...i, done_at: done ? new Date().toISOString() : null } : i) })))
    const r = await completeItem(item.id, done)
    if (r.error) { Alert.alert('Not saved', friendly(r.error)); load() }
  }
  async function send() {
    if (!mood) return Alert.alert('Pick a mood', 'Tap how you are doing.')
    setBusy(true)
    const r = await answerCheckin(target.id, mood, answer.trim())
    setBusy(false)
    if (r.error) return Alert.alert('Not sent', friendly(r.error))
    setTarget(null); setMood(null); setAnswer(''); load()
  }
  function cancel(b) {
    Alert.alert('Cancel this session?', 'Your coach will see it is cancelled.', [
      { text: 'Keep it', style: 'cancel' },
      { text: 'Cancel session', style: 'destructive', onPress: async () => { await cancelMyBooking(b.id); load() } },
    ])
  }
  async function turnOnReminders() {
    const r = await syncCoachingReminders({ bookings, checkins: checks }, { ask: true })
    setRemind(r === 'scheduled' ? 'on' : 'off')
    if (r === 'denied') Alert.alert('Notifications are off', 'Turn them on for UniBlueprint in your phone settings.')
  }

  const upcoming = bookings.filter(b => b.status !== 'cancelled' && (!b.starts_at || new Date(b.starts_at) > new Date(Date.now() - 3600000)))
  const open = checks.filter(c => c.status === 'open')
  const replied = checks.filter(c => c.status !== 'open' && c.coach_reply).slice(0, 3)

  return (
    <ToolScreen navigation={navigation} title="My coaching" subtitle="Sessions, plans and check-ins">
      {loading ? <Busy /> : (
        <>
          {remind === 'off' && (upcoming.length > 0 || open.length > 0) && (
            <Card><Body>Want a nudge before a session or when a check-in is due?</Body><Btn kind="secondary" label="Remind me" onPress={turnOnReminders} style={{ marginTop: 10 }} /></Card>
          )}
          <Eyebrow style={{ marginTop: 22 }}>Sessions</Eyebrow>
          {upcoming.length === 0 ? <Empty title="No sessions booked" body="Find a coach in Elevation and pick a time that suits you." /> : upcoming.map(b => {
            const [label, tone] = STATUS[b.status] || ['', 'plain']
            return (
              <Card key={b.id} style={{ marginTop: 10 }}>
                <View style={st.head}>
                  <Text style={[st.title, { color: colors.textPrimary }]}>{b.coach_name}</Text>
                  <Pill label={label} tone={tone} />
                </View>
                <Body style={{ marginTop: 6 }}>{b.starts_at ? fmtWhen(b.starts_at) : `${b.slot_date || ''} ${b.slot_label || ''}`}</Body>
                {!!b.pricelist_item && <Body secondary style={{ marginTop: 2 }}>{b.pricelist_item}{b.amount_cents ? ` · ${euros(b.amount_cents)}` : ''}</Body>}
                <View style={st.btns}>
                  {b.status === 'confirmed' && !!b.meeting_link && <Btn Icon={Video} label="Join" onPress={() => Linking.openURL(b.meeting_link).catch(() => {})} />}
                  {b.status === 'confirmed' && !!b.starts_at && <Btn kind="secondary" label="Add to calendar" onPress={() => openCalendarLink({ title: `Session with ${b.coach_name}`, startsAt: b.starts_at, endsAt: b.ends_at, details: b.meeting_link || '' })} />}
                  {b.status !== 'cancelled' && <Btn kind="ghost" label="Cancel" onPress={() => cancel(b)} />}
                </View>
              </Card>
            )
          })}

          <Eyebrow style={{ marginTop: 28 }}>Check-ins</Eyebrow>
          {open.length === 0 ? <Body secondary style={{ marginTop: 8 }}>Nothing to answer right now.</Body> : open.map(c => (
            <Card key={c.id} style={{ marginTop: 10 }}>
              <Body>{c.prompt}</Body>
              <Btn label="Answer" onPress={() => { setTarget(c); setMood(null); setAnswer('') }} style={{ marginTop: 12 }} />
            </Card>
          ))}
          {replied.map(c => (
            <Card key={c.id} style={{ marginTop: 10 }}>
              <Body secondary>{c.prompt}</Body>
              <Body style={{ marginTop: 8 }}>Your coach: {c.coach_reply}</Body>
            </Card>
          ))}

          <Eyebrow style={{ marginTop: 28 }}>My plan</Eyebrow>
          {progs.length === 0 ? <Body secondary style={{ marginTop: 8 }}>Your coach has not set a plan yet.</Body> : progs.map(p => {
            const items = [...(p.coach_programme_items || [])].sort((a, b) => a.position - b.position)
            const done = items.filter(i => i.done_at).length
            return (
              <Card key={p.id} style={{ marginTop: 10 }}>
                <View style={st.head}>
                  <Text style={[st.title, { color: colors.textPrimary }]}>{p.title}</Text>
                  <Pill label={`${done} of ${items.length}`} tone={done === items.length && items.length ? 'good' : 'plain'} />
                </View>
                {!!p.note && <Body secondary style={{ marginTop: 6 }}>{p.note}</Body>}
                {items.map(i => (
                  <Press key={i.id} onPress={() => tick(i)} style={st.item} accessibilityRole="checkbox" accessibilityState={{ checked: !!i.done_at }}>
                    {i.done_at ? <Check size={20} color={colors.success || '#1E8F7A'} /> : <Circle size={20} color={colors.textTertiary} />}
                    <View style={{ flex: 1 }}>
                      <Text style={[st.itemTitle, { color: colors.textPrimary }, !!i.done_at && { textDecorationLine: 'line-through', opacity: 0.6 }]}>{i.title}</Text>
                      <Text style={[st.itemSub, { color: colors.textSecondary }]}>{[i.day_label, i.minutes && `${i.minutes} min`].filter(Boolean).join(' · ')}</Text>
                      {!!i.how_to && <Text style={[st.itemSub, { color: colors.textSecondary, marginTop: 4 }]}>{i.how_to}</Text>}
                      {!!i.video_url && <Text style={[st.link, { color: colors.textPrimary }]} onPress={() => Linking.openURL(i.video_url).catch(() => {})}>Watch the video</Text>}
                    </View>
                  </Press>
                ))}
              </Card>
            )
          })}
        </>
      )}
      <FormSheet visible={!!target} onClose={() => setTarget(null)} title="Check-in">
        <View style={{ paddingTop: 6 }}>
          <Body style={{ marginBottom: 12 }}>{target?.prompt}</Body>
          <View style={st.chips}>{MOODS.map(([n, l]) => <Chip key={n} label={l} active={mood === n} onPress={() => setMood(n)} />)}</View>
          <Field style={{ marginTop: 14 }} label="Anything to add?" value={answer} onChangeText={setAnswer} multiline maxLength={1200} />
          <Btn label={busy ? 'Sending' : 'Send to my coach'} onPress={send} disabled={busy} style={{ marginTop: 14 }} />
        </View>
      </FormSheet>
    </ToolScreen>
  )
}

const st = StyleSheet.create({
  head: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: 10 },
  title: { flex: 1, fontFamily: fonts.serif, fontSize: 18 },
  btns: { flexDirection: 'row', flexWrap: 'wrap', gap: 8, marginTop: 14 },
  chips: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  item: { flexDirection: 'row', gap: 12, paddingVertical: 12 },
  itemTitle: { fontFamily: fonts.sansMedium, fontSize: 15 },
  itemSub: { fontFamily: fonts.sans, fontSize: 13, lineHeight: 19, marginTop: 2 },
  link: { fontFamily: fonts.sansSemiBold, fontSize: 13, marginTop: 6, textDecorationLine: 'underline' },
})
