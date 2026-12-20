import { useCallback, useState } from 'react'
import { View, Text, StyleSheet, Alert } from 'react-native'
import { useFocusEffect } from '@react-navigation/native'
import { ToolScreen, Card, Eyebrow, Body, Btn, Field, FormSheet } from '../../components/explore/ToolBits'
import { Busy, SwitchingOn, Empty, Pill, useMyCoach, fmtDay } from '../../components/toolkit/ToolkitBits'
import { listCoachCheckins, replyCheckin, getMyClients, friendly } from '../../lib/coachToolkit'
import { fonts } from '../../constants/theme'
import { useTheme } from '../../context/ThemeContext'

const MOODS = ['', 'Low', 'Flat', 'Okay', 'Good', 'Great']

export default function CoachCheckinsScreen({ navigation }) {
  const { colors } = useTheme()
  const { userId } = useMyCoach()
  const [rows, setRows] = useState([])
  const [names, setNames] = useState({})
  const [loading, setLoading] = useState(true)
  const [missing, setMissing] = useState(false)
  const [target, setTarget] = useState(null)
  const [reply, setReply] = useState('')
  const [busy, setBusy] = useState(false)

  const load = useCallback(async () => {
    if (!userId) return
    const [c, cl] = await Promise.all([listCoachCheckins(userId), getMyClients()])
    setRows(c.data || []); setMissing(c.missing)
    setNames(Object.fromEntries((cl.data || []).map(x => [x.client_id, x.display_name])))
    setLoading(false)
  }, [userId])
  useFocusEffect(useCallback(() => { load() }, [load]))

  async function send() {
    if (reply.trim().length < 2) return Alert.alert('Write a reply', 'Add a few words.')
    setBusy(true)
    const r = await replyCheckin(target.id, reply)
    setBusy(false)
    if (r.error) return Alert.alert('Not sent', friendly(r.error))
    setTarget(null); setReply(''); load()
  }
  const answered = rows.filter(r => r.status === 'answered')
  const waiting = rows.filter(r => r.status === 'open')

  return (
    <ToolScreen navigation={navigation} title="Check-ins" subtitle="Answers waiting for you">
      {loading ? <Busy /> : missing ? <SwitchingOn what="Check-ins" /> : (
        <>
          <Eyebrow style={{ marginTop: 6 }}>To reply to</Eyebrow>
          {answered.length === 0 ? <Empty title="You are all caught up" body="New answers show up here." /> : answered.map(c => (
            <Card key={c.id} style={{ marginTop: 10 }}>
              <View style={st.head}>
                <Text style={[st.name, { color: colors.textPrimary }]}>{names[c.client_id] || 'Member'}</Text>
                {!!c.mood && <Pill label={MOODS[c.mood]} tone={c.mood >= 4 ? 'good' : c.mood <= 2 ? 'warn' : 'plain'} />}
              </View>
              <Body secondary style={{ marginTop: 6 }}>{c.prompt}</Body>
              <Body style={{ marginTop: 6 }}>"{c.answer || 'No words, just a mood.'}"</Body>
              <Btn kind="secondary" label="Reply" onPress={() => { setTarget(c); setReply('') }} style={{ marginTop: 12 }} />
            </Card>
          ))}
          <Eyebrow style={{ marginTop: 26 }}>Waiting on them</Eyebrow>
          {waiting.length === 0 ? <Body secondary style={{ marginTop: 8 }}>Nothing outstanding.</Body> : waiting.map(c => (
            <Card key={c.id} style={{ marginTop: 10 }}>
              <Text style={[st.name, { color: colors.textPrimary }]}>{names[c.client_id] || 'Member'}</Text>
              <Body secondary style={{ marginTop: 4 }}>{c.prompt}</Body>
              <Body secondary style={{ marginTop: 4 }}>Due {fmtDay(c.due_at)}{c.cadence === 'weekly' ? ', weekly' : ''}</Body>
            </Card>
          ))}
        </>
      )}
      <FormSheet visible={!!target} onClose={() => setTarget(null)} title="Reply">
        <View style={{ paddingTop: 6 }}>
          {!!target?.answer && <Body secondary style={{ marginBottom: 10 }}>"{target.answer}"</Body>}
          <Field label="Your reply" value={reply} onChangeText={setReply} multiline maxLength={800} />
          <Btn label={busy ? 'Sending' : 'Send reply'} onPress={send} disabled={busy} style={{ marginTop: 14 }} />
        </View>
      </FormSheet>
    </ToolScreen>
  )
}

const st = StyleSheet.create({
  head: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: 10 },
  name: { fontFamily: fonts.sansSemiBold, fontSize: 15.5 },
})
