import { useCallback, useState } from 'react'
import { View, Text, StyleSheet, Alert } from 'react-native'
import { useFocusEffect } from '@react-navigation/native'
import { X } from 'lucide-react-native'
import { ToolScreen, Card, Eyebrow, Body, Btn, Chip, Field } from '../../components/explore/ToolBits'
import { Busy, useMyCoach } from '../../components/toolkit/ToolkitBits'
import { listExercises, createProgramme, friendly } from '../../lib/coachToolkit'
import { STARTER_EXERCISES } from '../../constants/coachStarters'
import { fonts } from '../../constants/theme'
import { useTheme } from '../../context/ThemeContext'

const DAYS = ['Daily', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun']

export default function ProgrammeBuilderScreen({ route, navigation }) {
  const { clientId, name } = route.params || {}
  const { colors } = useTheme()
  const { userId } = useMyCoach()
  const [lib, setLib] = useState([])
  const [loading, setLoading] = useState(true)
  const [title, setTitle] = useState('')
  const [note, setNote] = useState('')
  const [items, setItems] = useState([])
  const [busy, setBusy] = useState(false)

  useFocusEffect(useCallback(() => {
    if (!userId) return
    listExercises(userId).then(r => { setLib(r.data || []); setLoading(false) })
  }, [userId]))

  const pool = lib.length ? lib : STARTER_EXERCISES
  const add = e => setItems(a => [...a, { uid: `${Date.now()}-${a.length}`, title: e.title, how_to: e.how_to, minutes: e.minutes, video_url: e.video_url, day_label: 'Daily' }])
  const setDay = (uid, d) => setItems(a => a.map(i => i.uid === uid ? { ...i, day_label: d } : i))
  const remove = uid => setItems(a => a.filter(i => i.uid !== uid))

  async function save() {
    if (title.trim().length < 2) return Alert.alert('Name the plan', 'Give the plan a name, like "First month".')
    if (!items.length) return Alert.alert('Add something', 'Add at least one exercise.')
    setBusy(true)
    const r = await createProgramme({ coachId: userId, clientId, title, note, items })
    setBusy(false)
    if (r.error) return Alert.alert('Not saved', friendly(r.error))
    navigation.goBack()
  }

  return (
    <ToolScreen navigation={navigation} title="New plan" subtitle={name ? `For ${name}` : undefined}>
      <Field label="Plan name" value={title} onChangeText={setTitle} placeholder="First month" maxLength={80} />
      <Field label="A note for them" value={note} onChangeText={setNote} multiline maxLength={800} hint="Optional. They see this at the top." />

      <Eyebrow style={{ marginTop: 18 }}>In this plan</Eyebrow>
      {items.length === 0 ? <Body secondary style={{ marginTop: 8 }}>Nothing yet. Add from the list below.</Body> : items.map(it => (
        <Card key={it.uid} style={{ marginTop: 10 }}>
          <View style={st.head}>
            <Text style={[st.title, { color: colors.textPrimary }]}>{it.title}</Text>
            <X size={18} color={colors.textTertiary} onPress={() => remove(it.uid)} accessibilityLabel="Remove" />
          </View>
          <View style={st.chips}>{DAYS.map(d => <Chip key={d} label={d} active={it.day_label === d} onPress={() => setDay(it.uid, d)} />)}</View>
        </Card>
      ))}

      <Eyebrow style={{ marginTop: 26 }}>{lib.length ? 'Your exercises' : 'From UBP'}</Eyebrow>
      {loading ? <Busy /> : pool.map(e => (
        <Card key={e.id || e.key} style={st.pickRow}>
          <View style={{ flex: 1 }}>
            <Text style={[st.pick, { color: colors.textPrimary }]}>{e.title}</Text>
            {!!e.minutes && <Body secondary>{e.minutes} min</Body>}
          </View>
          <Btn kind="secondary" label="Add" onPress={() => add(e)} />
        </Card>
      ))}
      <Btn label={busy ? 'Saving' : 'Send plan'} onPress={save} disabled={busy} style={{ marginTop: 24 }} />
    </ToolScreen>
  )
}

const st = StyleSheet.create({
  head: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: 10 },
  title: { flex: 1, fontFamily: fonts.sansSemiBold, fontSize: 15 },
  chips: { flexDirection: 'row', flexWrap: 'wrap', gap: 6, marginTop: 12 },
  pickRow: { flexDirection: 'row', alignItems: 'center', gap: 10, marginTop: 8, paddingVertical: 12 },
  pick: { fontFamily: fonts.sansMedium, fontSize: 14.5 },
})
