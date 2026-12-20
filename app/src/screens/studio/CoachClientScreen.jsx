import { useCallback, useState } from 'react'
import { View, Text, StyleSheet, Alert } from 'react-native'
import { useFocusEffect } from '@react-navigation/native'
import { ToolScreen, Card, Eyebrow, Body, Btn, Chip, Field, FormSheet } from '../../components/explore/ToolBits'
import { Busy, Pill, useMyCoach, fmtDay } from '../../components/toolkit/ToolkitBits'
import { listCoachProgrammes, listCoachCheckins, sendCheckin, setProgrammeStatus, friendly } from '../../lib/coachToolkit'
import { STARTER_CHECKINS } from '../../constants/coachStarters'
import { fonts } from '../../constants/theme'
import { useTheme } from '../../context/ThemeContext'

export default function CoachClientScreen({ route, navigation }) {
  const { clientId, name } = route.params || {}
  const { colors } = useTheme()
  const { userId } = useMyCoach()
  const [progs, setProgs] = useState([])
  const [checks, setChecks] = useState([])
  const [loading, setLoading] = useState(true)
  const [sheet, setSheet] = useState(false)
  const [prompt, setPrompt] = useState('')
  const [cadence, setCadence] = useState('once')
  const [busy, setBusy] = useState(false)

  const load = useCallback(async () => {
    if (!userId) return
    const [p, c] = await Promise.all([listCoachProgrammes(userId), listCoachCheckins(userId)])
    setProgs((p.data || []).filter(x => x.client_id === clientId))
    setChecks((c.data || []).filter(x => x.client_id === clientId))
    setLoading(false)
  }, [userId, clientId])
  useFocusEffect(useCallback(() => { load() }, [load]))

  async function send() {
    if (prompt.trim().length < 2) return Alert.alert('Add a question', 'Write what you want to ask.')
    setBusy(true)
    const r = await sendCheckin({ coachId: userId, clientId, prompt, cadence })
    setBusy(false)
    if (r.error) return Alert.alert('Not sent', friendly(r.error))
    setSheet(false); setPrompt(''); setCadence('once'); load()
  }

  return (
    <ToolScreen navigation={navigation} title={name || 'Client'} subtitle="Plans and check-ins">
      <View style={{ flexDirection: 'row', gap: 10 }}>
        <Btn style={{ flex: 1 }} label="Set a plan" onPress={() => navigation.navigate('ProgrammeBuilder', { clientId, name })} />
        <Btn style={{ flex: 1 }} kind="secondary" label="Check in" onPress={() => setSheet(true)} />
      </View>
      {loading ? <Busy /> : (
        <>
          <Eyebrow style={{ marginTop: 26 }}>Plans</Eyebrow>
          {progs.length === 0 ? <Body secondary style={{ marginTop: 8 }}>No plan set yet.</Body> : progs.map(p => {
            const items = p.coach_programme_items || []
            const done = items.filter(i => i.done_at).length
            return (
              <Card key={p.id} style={{ marginTop: 10 }}>
                <View style={st.head}>
                  <Text style={[st.title, { color: colors.textPrimary }]}>{p.title}</Text>
                  <Pill label={p.status === 'active' ? 'Active' : p.status === 'paused' ? 'Paused' : 'Done'} tone={p.status === 'active' ? 'good' : 'plain'} />
                </View>
                <Body secondary style={{ marginTop: 4 }}>{done} of {items.length} done, started {fmtDay(p.starts_on)}</Body>
                <View style={st.bar}><View style={[st.fill, { width: `${items.length ? (done / items.length) * 100 : 0}%`, backgroundColor: colors.success || '#1E8F7A' }]} /></View>
                {p.status !== 'done' && (
                  <View style={{ flexDirection: 'row', gap: 8, marginTop: 12 }}>
                    <Btn kind="secondary" label={p.status === 'active' ? 'Pause' : 'Resume'} onPress={async () => { await setProgrammeStatus(p.id, p.status === 'active' ? 'paused' : 'active'); load() }} />
                    <Btn kind="ghost" label="Mark done" onPress={async () => { await setProgrammeStatus(p.id, 'done'); load() }} />
                  </View>
                )}
              </Card>
            )
          })}
          <Eyebrow style={{ marginTop: 26 }}>Check-ins</Eyebrow>
          {checks.length === 0 ? <Body secondary style={{ marginTop: 8 }}>No check-ins yet.</Body> : checks.map(c => (
            <Card key={c.id} style={{ marginTop: 10 }}>
              <Body>{c.prompt}</Body>
              <Body secondary style={{ marginTop: 6 }}>{c.status === 'answered' ? `Answered ${fmtDay(c.answered_at)}${c.mood ? `, mood ${c.mood} of 5` : ''}` : `Waiting for an answer, due ${fmtDay(c.due_at)}`}{c.cadence === 'weekly' ? ', weekly' : ''}</Body>
              {!!c.answer && <Body style={{ marginTop: 8 }}>"{c.answer}"</Body>}
            </Card>
          ))}
        </>
      )}

      <FormSheet visible={sheet} onClose={() => setSheet(false)} title={`Check in with ${name || 'your client'}`}>
        <View style={{ paddingTop: 6 }}>
          <Field label="Your question" value={prompt} onChangeText={setPrompt} multiline maxLength={400} />
          <View style={st.chips}>{STARTER_CHECKINS.map(t => <Chip key={t} label={t} active={prompt === t} onPress={() => setPrompt(t)} />)}</View>
          <Text style={[st.label, { color: colors.textSecondary }]}>How often</Text>
          <View style={st.chips}>
            <Chip label="Just once" active={cadence === 'once'} onPress={() => setCadence('once')} />
            <Chip label="Every week" active={cadence === 'weekly'} onPress={() => setCadence('weekly')} />
          </View>
          <Btn label={busy ? 'Sending' : 'Send check-in'} onPress={send} disabled={busy} style={{ marginTop: 18 }} />
        </View>
      </FormSheet>
    </ToolScreen>
  )
}

const st = StyleSheet.create({
  head: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: 10 },
  title: { flex: 1, fontFamily: fonts.serif, fontSize: 18 },
  bar: { height: 6, borderRadius: 3, backgroundColor: 'rgba(128,128,128,0.2)', marginTop: 10, overflow: 'hidden' },
  fill: { height: 6, borderRadius: 3 },
  chips: { flexDirection: 'row', flexWrap: 'wrap', gap: 8, marginTop: 10 },
  label: { fontFamily: fonts.sansMedium, fontSize: 12.5, marginTop: 18 },
})
