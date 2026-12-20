import { useCallback, useState } from 'react'
import { View, Text, StyleSheet, Alert } from 'react-native'
import { useFocusEffect } from '@react-navigation/native'
import { ToolScreen, Card, Eyebrow, Body, Btn, Chip, Field, FormSheet } from '../../components/explore/ToolBits'
import { Busy, SwitchingOn, Empty, useMyCoach, fmtDay } from '../../components/toolkit/ToolkitBits'
import { listAvailability, replaceAvailability, listTimeOff, addTimeOff, removeTimeOff, friendly } from '../../lib/coachToolkit'
import { fonts } from '../../constants/theme'
import { useTheme } from '../../context/ThemeContext'

const DAYS = [['Mon', 1], ['Tue', 2], ['Wed', 3], ['Thu', 4], ['Fri', 5], ['Sat', 6], ['Sun', 0]]
const KINDS = [['video', 'Video call'], ['phone', 'Phone call'], ['in_person', 'In person']]
const LENGTHS = [20, 30, 45, 60]
const hm = t => String(t || '').slice(0, 5)
const okTime = t => /^([01]\d|2[0-3]):[0-5]\d$/.test(t)

export default function CoachScheduleScreen({ navigation }) {
  const { colors } = useTheme()
  const { userId } = useMyCoach()
  const [loading, setLoading] = useState(true)
  const [missing, setMissing] = useState(false)
  const [days, setDays] = useState({}) // weekday -> { on, start, end }
  const [length, setLength] = useState(30)
  const [kind, setKind] = useState('video')
  const [link, setLink] = useState('')
  const [off, setOff] = useState([])
  const [offSheet, setOffSheet] = useState(false)
  const [offDay, setOffDay] = useState('')
  const [busy, setBusy] = useState(false)
  const [saved, setSaved] = useState(false)

  const load = useCallback(async () => {
    if (!userId) return
    const [a, t] = await Promise.all([listAvailability(userId), listTimeOff(userId)])
    setMissing(a.missing)
    const d = {}
    ;(a.data || []).forEach(w => { d[w.weekday] = { on: true, start: hm(w.start_time), end: hm(w.end_time) } })
    setDays(d)
    if (a.data?.[0]) { setLength(a.data[0].slot_minutes); setKind(a.data[0].call_kind); setLink(a.data[0].meeting_link || '') }
    setOff(t.data || [])
    setLoading(false)
  }, [userId])
  useFocusEffect(useCallback(() => { load() }, [load]))

  const toggle = wd => setDays(d => ({ ...d, [wd]: d[wd]?.on ? { ...d[wd], on: false } : { on: true, start: d[wd]?.start || '09:00', end: d[wd]?.end || '17:00' } }))
  const setT = (wd, k, v) => setDays(d => ({ ...d, [wd]: { ...d[wd], [k]: v.replace(/[^0-9:]/g, '').slice(0, 5) } }))

  async function save() {
    const windows = []
    for (const [label, wd] of DAYS) {
      const d = days[wd]
      if (!d?.on) continue
      if (!okTime(d.start) || !okTime(d.end) || d.end <= d.start) return Alert.alert('Check the times', `${label}: use 24 hour times like 09:00 and 17:00, with the end after the start.`)
      windows.push({ weekday: wd, start_time: d.start, end_time: d.end, slot_minutes: length, call_kind: kind, meeting_link: link.trim() || null })
    }
    if (link.trim() && !/^https:\/\//i.test(link.trim())) return Alert.alert('Check the link', 'Your call link must start with https://')
    setBusy(true)
    const r = await replaceAvailability(userId, windows)
    setBusy(false)
    if (r.error) return Alert.alert('Not saved', friendly(r.error))
    setSaved(true); setTimeout(() => setSaved(false), 2500)
  }
  async function addOff() {
    if (!/^\d{4}-\d{2}-\d{2}$/.test(offDay)) return Alert.alert('Check the date', 'Use the format 2027-01-15.')
    const r = await addTimeOff(userId, offDay)
    if (r.error) return Alert.alert('Not added', friendly(r.error))
    setOffSheet(false); setOffDay(''); load()
  }

  return (
    <ToolScreen navigation={navigation} title="Your hours" subtitle="When members can book you">
      {loading ? <Busy /> : missing ? <SwitchingOn what="Booking hours" /> : (
        <>
          <Eyebrow>Days you work</Eyebrow>
          {DAYS.map(([label, wd]) => {
            const d = days[wd]
            return (
              <Card key={wd} style={st.dayRow}>
                <Chip label={label} active={!!d?.on} onPress={() => toggle(wd)} />
                {d?.on ? (
                  <View style={st.times}>
                    <Field style={st.time} value={d.start} onChangeText={v => setT(wd, 'start', v)} keyboardType="numbers-and-punctuation" placeholder="09:00" maxLength={5} />
                    <Text style={[st.to, { color: colors.textSecondary }]}>to</Text>
                    <Field style={st.time} value={d.end} onChangeText={v => setT(wd, 'end', v)} keyboardType="numbers-and-punctuation" placeholder="17:00" maxLength={5} />
                  </View>
                ) : <Text style={[st.to, { color: colors.textTertiary }]}>Off</Text>}
              </Card>
            )
          })}
          <Eyebrow style={{ marginTop: 26 }}>Length of each slot</Eyebrow>
          <View style={st.chips}>{LENGTHS.map(n => <Chip key={n} label={`${n} min`} active={length === n} onPress={() => setLength(n)} />)}</View>
          <Eyebrow style={{ marginTop: 22 }}>How you meet</Eyebrow>
          <View style={st.chips}>{KINDS.map(([k, l]) => <Chip key={k} label={l} active={kind === k} onPress={() => setKind(k)} />)}</View>
          {kind !== 'in_person' && (
            <Field style={{ marginTop: 14 }} label="Your call link" hint="Optional. A Zoom, Meet or Teams link. You can also add one per booking when you confirm." value={link} onChangeText={setLink} autoCapitalize="none" placeholder="https://" />
          )}
          <Btn label={busy ? 'Saving' : saved ? 'Saved' : 'Save my hours'} onPress={save} disabled={busy} style={{ marginTop: 20 }} />
          <Body secondary style={{ marginTop: 10 }}>Times are Irish time. Members cannot book anything less than two hours away.</Body>

          <Eyebrow style={{ marginTop: 30 }}>Days off</Eyebrow>
          {off.length === 0 ? <Body secondary style={{ marginTop: 8 }}>No days off set.</Body> : off.map(o => (
            <Card key={o.id} style={st.offRow}>
              <Text style={[st.offDay, { color: colors.textPrimary }]}>{fmtDay(`${o.day}T12:00:00Z`)}</Text>
              <Btn kind="ghost" label="Remove" onPress={async () => { await removeTimeOff(o.id); load() }} />
            </Card>
          ))}
          <Btn kind="secondary" label="Add a day off" onPress={() => setOffSheet(true)} style={{ marginTop: 12 }} />
        </>
      )}
      <FormSheet visible={offSheet} onClose={() => setOffSheet(false)} title="Add a day off">
        <View style={{ paddingTop: 6 }}>
          <Field label="Date" hint="Year, month, day. Like 2027-01-15." value={offDay} onChangeText={v => setOffDay(v.replace(/[^0-9-]/g, '').slice(0, 10))} keyboardType="numbers-and-punctuation" placeholder="2027-01-15" />
          <Btn label="Add" onPress={addOff} style={{ marginTop: 14 }} />
        </View>
      </FormSheet>
    </ToolScreen>
  )
}

const st = StyleSheet.create({
  dayRow: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', marginTop: 8, paddingVertical: 10 },
  times: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  time: { width: 82 },
  to: { fontFamily: fonts.sans, fontSize: 13 },
  chips: { flexDirection: 'row', flexWrap: 'wrap', gap: 8, marginTop: 10 },
  offRow: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', marginTop: 8, paddingVertical: 8 },
  offDay: { fontFamily: fonts.sansMedium, fontSize: 14.5 },
})
