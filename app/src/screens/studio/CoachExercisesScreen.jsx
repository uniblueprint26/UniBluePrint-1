import { useCallback, useState } from 'react'
import { View, Text, StyleSheet, Alert, ScrollView } from 'react-native'
import { useFocusEffect } from '@react-navigation/native'
import { ToolScreen, Card, Eyebrow, Body, Btn, Chip, Field, FormSheet } from '../../components/explore/ToolBits'
import { Busy, SwitchingOn, Empty, Pill, useMyCoach } from '../../components/toolkit/ToolkitBits'
import { listExercises, saveExercise, deleteExercise, friendly } from '../../lib/coachToolkit'
import { STARTER_EXERCISES } from '../../constants/coachStarters'
import { fonts } from '../../constants/theme'
import { useTheme } from '../../context/ThemeContext'

const BLANK = { title: '', how_to: '', category: '', minutes: '', video_url: '' }
const CATS = ['Move', 'Mind', 'Habits', 'Career', 'Money']

export default function CoachExercisesScreen({ navigation }) {
  const { colors } = useTheme()
  const { userId, loading: coachLoading } = useMyCoach()
  const [rows, setRows] = useState([])
  const [loading, setLoading] = useState(true)
  const [missing, setMissing] = useState(false)
  const [form, setForm] = useState(null)
  const [busy, setBusy] = useState(false)
  const [filter, setFilter] = useState('All')

  const load = useCallback(async () => {
    if (!userId) return
    const r = await listExercises(userId)
    setRows(r.data || []); setMissing(r.missing); setLoading(false)
  }, [userId])
  useFocusEffect(useCallback(() => { load() }, [load]))

  const set = (k, v) => setForm(f => ({ ...f, [k]: v }))
  async function save() {
    if (!form.title.trim()) return Alert.alert('Add a name', 'Give the exercise a name.')
    if (form.video_url.trim() && !/^https:\/\//i.test(form.video_url.trim())) return Alert.alert('Check the link', 'A video link must start with https://')
    setBusy(true)
    const r = await saveExercise(userId, form)
    setBusy(false)
    if (r.error) return Alert.alert('Not saved', friendly(r.error))
    setForm(null); load()
  }
  async function addStarter(x) {
    const r = await saveExercise(userId, { title: x.title, how_to: x.how_to, category: x.category, minutes: String(x.minutes) })
    if (r.error) Alert.alert('Not added', friendly(r.error)); else load()
  }
  function confirmDelete(e) {
    Alert.alert('Delete this exercise?', 'Plans you already set keep their own copy.', [
      { text: 'Keep it', style: 'cancel' },
      { text: 'Delete', style: 'destructive', onPress: async () => { await deleteExercise(e.id); load() } },
    ])
  }

  const cats = ['All', ...Array.from(new Set(rows.map(r => r.category).filter(Boolean)))]
  const shown = rows.filter(r => filter === 'All' || r.category === filter)
  const have = new Set(rows.map(r => r.title))
  const starters = STARTER_EXERCISES.filter(x => !have.has(x.title))

  return (
    <ToolScreen navigation={navigation} title="Exercises" subtitle="Your library, ready to drop into a plan">
      {coachLoading || loading ? <Busy /> : missing ? <SwitchingOn what="The exercise library" /> : (
        <>
          <Btn label="Add an exercise" onPress={() => setForm({ ...BLANK })} />
          {rows.length > 1 && (
            <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{ gap: 8, paddingVertical: 14 }}>
              {cats.map(c => <Chip key={c} label={c} active={filter === c} onPress={() => setFilter(c)} />)}
            </ScrollView>
          )}
          {rows.length === 0 && <Empty title="Your library is empty" body="Add your own, or take any of ours below and make it yours." />}
          {shown.map(e => (
            <Card key={e.id} style={{ marginTop: 12 }}>
              <View style={st.head}>
                <Text style={[st.title, { color: colors.textPrimary }]}>{e.title}</Text>
                {!!e.category && <Pill label={e.category} />}
              </View>
              {!!e.minutes && <Body secondary style={{ marginTop: 2 }}>{e.minutes} min</Body>}
              {!!e.how_to && <Body style={{ marginTop: 8 }}>{e.how_to}</Body>}
              <View style={st.foot}>
                <Btn kind="secondary" label="Edit" onPress={() => setForm({ id: e.id, title: e.title, how_to: e.how_to || '', category: e.category || '', minutes: e.minutes ? String(e.minutes) : '', video_url: e.video_url || '' })} />
                <Btn kind="ghost" label="Delete" onPress={() => confirmDelete(e)} />
              </View>
            </Card>
          ))}
          {starters.length > 0 && (
            <>
              <Eyebrow style={{ marginTop: 28 }}>From UBP, add in one tap</Eyebrow>
              {starters.map(x => (
                <Card key={x.key} style={{ marginTop: 10 }}>
                  <View style={st.head}>
                    <Text style={[st.title, { color: colors.textPrimary }]}>{x.title}</Text>
                    <Pill label={x.category} />
                  </View>
                  <Body secondary style={{ marginTop: 6 }}>{x.how_to}</Body>
                  <Btn kind="secondary" label="Add to my library" onPress={() => addStarter(x)} style={{ marginTop: 12 }} />
                </Card>
              ))}
            </>
          )}
        </>
      )}

      <FormSheet visible={!!form} onClose={() => setForm(null)} title={form?.id ? 'Edit exercise' : 'New exercise'}>
        {form && (
          <View style={{ paddingTop: 6 }}>
            <Field label="Name" value={form.title} onChangeText={v => set('title', v)} placeholder="Walk for 20 minutes" maxLength={80} />
            <Field label="How to do it" value={form.how_to} onChangeText={v => set('how_to', v)} multiline maxLength={1200} />
            <Field label="Minutes" value={form.minutes} onChangeText={v => set('minutes', v.replace(/\D/g, ''))} keyboardType="number-pad" />
            <Text style={[st.label, { color: colors.textSecondary }]}>Group</Text>
            <View style={st.chips}>{CATS.map(c => <Chip key={c} label={c} active={form.category === c} onPress={() => set('category', form.category === c ? '' : c)} />)}</View>
            <Field style={{ marginTop: 12 }} label="Video link" hint="Optional. Must start with https://" value={form.video_url} onChangeText={v => set('video_url', v)} autoCapitalize="none" />
            <Btn label={busy ? 'Saving' : 'Save exercise'} onPress={save} disabled={busy} style={{ marginTop: 14 }} />
          </View>
        )}
      </FormSheet>
    </ToolScreen>
  )
}

const st = StyleSheet.create({
  head: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: 10 },
  title: { flex: 1, fontFamily: fonts.serif, fontSize: 18 },
  foot: { marginTop: 14, flexDirection: 'row', gap: 8 },
  label: { fontFamily: fonts.sansMedium, fontSize: 12.5, marginTop: 4, marginBottom: 6 },
  chips: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
})
