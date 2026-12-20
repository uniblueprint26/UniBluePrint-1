import { useEffect, useMemo, useState } from 'react'
import { View, Text, StyleSheet, Alert } from 'react-native'
import * as Clipboard from 'expo-clipboard'
import { Plus, Heart, Copy } from 'lucide-react-native'
import { ToolScreen, Card, Body, Btn, Field, FormSheet, Eyebrow } from '../../components/explore/ToolBits'
import { Section, SampleBanner, Pill, ChipRow, Empty, useHubData } from '../../components/hub/HubBits'
import { AreaChart, StatTile, Meter, CHART } from '../../components/hub/Charts'
import { setProfile, addTeach, addKudos, addHandover, fetchBuddy, sampleState } from '../../lib/hubStore'
import { dayKey, weekStart, addDays, streak, hoursByDay, projectProgress, sum, fromKey, shortDate } from '../../lib/hubStats'
import { BUDDY_RITUALS, TEMPLATES, teamOf } from '../../constants/placementCurriculum'
import { useTheme } from '../../context/ThemeContext'
import { fonts } from '../../constants/theme'

const RATINGS = [{ key: '1', label: 'Not yet' }, { key: '2', label: 'Some' }, { key: '3', label: 'Got it' }, { key: '4', label: 'Could teach it' }]

export default function HubBuddyScreen({ navigation, route }) {
  const { colors } = useTheme()
  const { s, sample, meta } = useHubData()
  const [buddy, setBuddy] = useState({ row: null, missing: false, loaded: false })
  const [teachOpen, setTeachOpen] = useState(false)
  const [kudosOpen, setKudosOpen] = useState(false)
  const [handOpen, setHandOpen] = useState(!!route?.params?.handover)
  const [t, setT] = useState({ topic: '', note: '', rating: '3' })
  const [k, setK] = useState('')
  const [h, setH] = useState({ task: route?.params?.handover || '', done: '', left: '', where: '', watch: '' })
  const buddyName = s.profile.buddy

  useEffect(() => {
    let off = false
    if (sample) { setBuddy({ row: { name: buddyName || 'Aoife', team: s.profile.team, data: sampleState(s.profile.team || 'marketing', 99) }, missing: false, loaded: true }); return }
    fetchBuddy().then(r => { if (!off) setBuddy({ row: r.row, missing: !!r.missing, loaded: true }) })
    return () => { off = true }
  }, [sample, meta.buddyId, buddyName, s.profile.team])

  const weeks = useMemo(() => {
    const start = addDays(weekStart(), -49)
    const out = Array.from({ length: 8 }, (_, i) => ({ label: shortDate(addDays(start, i * 7)), value: 0 }))
    s.teach.forEach(x => { const idx = Math.floor((fromKey(x.at) - start) / (7 * 86400000)); if (idx >= 0 && idx < 8) out[idx].value += 1 })
    return out
  }, [s.teach])

  const b = buddy.row
  const bd = b?.data
  const shared = [...(s.projects.filter(p => p.shared && p.status !== 'done')), ...((bd?.projects || []).filter(p => p.shared && p.status !== 'done'))]

  async function copyHandover() {
    const tpl = `HANDOVER NOTE\nTask: ${h.task}\nDate: ${shortDate(new Date())}\n\nDone so far:\n${h.done}\n\nLeft to do:\n${h.left}\n\nWhere things are:\n${h.where}\n\nWatch out for:\n${h.watch}`
    try { await Clipboard.setStringAsync(tpl); Alert.alert('Copied', 'Send it to your buddy.') } catch { /* ignore */ }
  }

  return (
    <ToolScreen navigation={navigation} title="Buddy" subtitle="You are paired so you grow together">
      <SampleBanner sample={sample} />
      <Card>
        <Eyebrow>Your buddy</Eyebrow>
        <Field value={buddyName} onChangeText={v => setProfile({ buddy: v })} placeholder="Their first name" style={{ marginTop: 8 }} />
        {buddy.loaded && b ? (
          <View style={{ marginTop: 4 }}>
            <View style={st.pills}>
              <Pill label={b.name || 'Buddy'} color={colors.textPrimary} solid={false} />
              {!!b.team && <Pill label={teamOf(b.team).label} color={teamOf(b.team).color} />}
              <Pill label={(bd?.online || []).includes(dayKey()) ? 'Online today' : 'Not on yet'} color={(bd?.online || []).includes(dayKey()) ? '#22A55B' : colors.textSecondary} />
            </View>
            <View style={{ flexDirection: 'row', gap: 10, marginTop: 12 }}>
              <StatTile value={streak(bd?.online || [])} label="Their streak" />
              <StatTile value={Math.round(sum(hoursByDay(bd?.logs || []).map(x => x.value)) * 10) / 10} label="Hours this week" />
            </View>
          </View>
        ) : buddy.loaded ? <Body secondary style={{ marginTop: 8 }}>{buddy.missing ? 'Your buddy shows here once the team space is on. For now, type their name.' : 'Your pair view shows here once your team leader pairs you up.'}</Body> : null}
      </Card>

      {shared.length > 0 && (
        <Section title="Shared projects">
          <View style={{ gap: 10 }}>
            {shared.map((p, i) => {
              const mine = s.projects.some(x => x.id === p.id)
              const pct = projectProgress(p, mine ? s.tasks : (bd?.tasks || []))
              return (
                <Card key={i}>
                  <Pill label={mine ? 'You' : (b?.name || 'Buddy')} color={mine ? CHART.blue : CHART.teal} />
                  <Text style={[st.title, { color: colors.textPrimary }]}>{p.title}</Text>
                  <Meter value={pct} color={mine ? CHART.blue : CHART.teal} style={{ marginTop: 8 }} />
                  <Text style={[st.small, { color: colors.textSecondary }]}>{pct}% done</Text>
                </Card>
              )
            })}
          </View>
        </Section>
      )}

      <Section title="Teach-backs" action="Log one" onAction={() => setTeachOpen(true)}>
        <Card>
          <Text style={[st.t, { color: colors.textPrimary }]}>Taught each week</Text>
          <AreaChart values={weeks.map(w => w.value)} labels={weeks.map(w => w.label)} color={CHART.teal} />
        </Card>
        <View style={{ gap: 8, marginTop: 10 }}>
          {s.teach.length === 0 && <Empty title="No teach-backs yet" body="Pick one thing you learned this week. Teach it to your buddy in ten minutes." actionLabel="Log your first" onAction={() => setTeachOpen(true)} />}
          {s.teach.slice(0, 6).map(x => (
            <Card key={x.id}>
              <Text style={[st.title, { color: colors.textPrimary, fontSize: 16 }]}>{x.topic}</Text>
              <Text style={[st.small, { color: colors.textSecondary }]}>With {x.with || 'my buddy'}, {shortDate(fromKey(x.at))}. {RATINGS.find(r => r.key === String(x.rating))?.label}</Text>
              {!!x.note && <Body secondary style={{ marginTop: 4 }}>{x.note}</Body>}
            </Card>
          ))}
        </View>
      </Section>

      <Section title="Ways to work as a pair">
        <Card style={{ paddingVertical: 4 }}>
          {BUDDY_RITUALS.map((r, i) => (
            <View key={r.title} style={[st.rit, i > 0 && { borderTopWidth: StyleSheet.hairlineWidth, borderTopColor: colors.border }]}>
              <Text style={[st.rt, { color: colors.textPrimary }]}>{r.title}</Text>
              <Text style={[st.small, { color: colors.textSecondary }]}>{r.body}</Text>
            </View>
          ))}
        </Card>
      </Section>

      <Section title="Handovers and kudos">
        <View style={{ flexDirection: 'row', gap: 10 }}>
          <Btn label="Handover note" kind="secondary" Icon={Plus} onPress={() => setHandOpen(true)} style={{ flex: 1 }} />
          <Btn label="Say thanks" kind="secondary" Icon={Heart} onPress={() => setKudosOpen(true)} style={{ flex: 1 }} />
        </View>
        {s.handovers.slice(0, 3).map(x => <Card key={x.id} style={{ marginTop: 10 }}><Text style={[st.rt, { color: colors.textPrimary }]}>{x.task}</Text><Text style={[st.small, { color: colors.textSecondary }]}>{shortDate(fromKey(x.at))}. Next: {x.left || 'see note'}</Text></Card>)}
        {s.kudos.slice(0, 3).map(x => <Card key={x.id} style={{ marginTop: 10 }}><Text style={[st.small, { color: colors.textPrimary }]}>To {x.to || 'my buddy'}: {x.text}</Text></Card>)}
      </Section>

      <FormSheet visible={teachOpen} onClose={() => setTeachOpen(false)} title="Log a teach-back">
        <Field label="What did you teach" value={t.topic} onChangeText={v => setT(x => ({ ...x, topic: v }))} placeholder="How we size tasks" />
        <Text style={[st.lbl, { color: colors.textSecondary }]}>How did it land</Text>
        <ChipRow options={RATINGS} value={t.rating} onChange={r => setT(x => ({ ...x, rating: r }))} />
        <Field label="Note (optional)" value={t.note} onChangeText={v => setT(x => ({ ...x, note: v }))} multiline style={{ marginTop: 12 }} />
        <Body secondary style={{ marginBottom: 10 }}>Need a plan? The Toolkit has a Teach-back plan template.</Body>
        <Btn label="Save" disabled={!t.topic.trim()} onPress={() => { addTeach({ topic: t.topic.trim(), with: buddyName || 'My buddy', note: t.note.trim(), rating: Number(t.rating) }); setT({ topic: '', note: '', rating: '3' }); setTeachOpen(false) }} />
      </FormSheet>

      <FormSheet visible={kudosOpen} onClose={() => setKudosOpen(false)} title="Say thanks">
        <Field label="What did they do" value={k} onChangeText={setK} multiline placeholder="Specific and kind" />
        <Btn label="Save" disabled={!k.trim()} onPress={() => { addKudos({ to: buddyName || 'My buddy', text: k.trim() }); setK(''); setKudosOpen(false) }} />
      </FormSheet>

      <FormSheet visible={handOpen} onClose={() => setHandOpen(false)} title="Handover note">
        <Field label="Task" value={h.task} onChangeText={v => setH(x => ({ ...x, task: v }))} />
        <Field label="Done so far" value={h.done} onChangeText={v => setH(x => ({ ...x, done: v }))} multiline />
        <Field label="Left to do" value={h.left} onChangeText={v => setH(x => ({ ...x, left: v }))} multiline />
        <Field label="Where things are" value={h.where} onChangeText={v => setH(x => ({ ...x, where: v }))} />
        <Field label="Watch out for" value={h.watch} onChangeText={v => setH(x => ({ ...x, watch: v }))} multiline />
        <Btn label="Save and copy" Icon={Copy} disabled={!h.task.trim()} onPress={() => { addHandover({ task: h.task.trim(), left: h.left.trim() }); copyHandover(); setH({ task: '', done: '', left: '', where: '', watch: '' }); setHandOpen(false) }} />
      </FormSheet>
    </ToolScreen>
  )
}

const st = StyleSheet.create({
  pills: { flexDirection: 'row', flexWrap: 'wrap', gap: 6 },
  title: { fontFamily: fonts.serif, fontSize: 19, marginTop: 8 },
  small: { fontFamily: fonts.sans, fontSize: 12.5, marginTop: 3, lineHeight: 17 },
  t: { fontFamily: fonts.sansSemiBold, fontSize: 14, marginBottom: 8 },
  rit: { paddingVertical: 13 },
  rt: { fontFamily: fonts.sansSemiBold, fontSize: 14.5 },
  lbl: { fontFamily: fonts.sansSemiBold, fontSize: 12, letterSpacing: 0.4, marginTop: 14, marginBottom: 8 },
})
