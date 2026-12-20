import { useState } from 'react'
import { View, Text, StyleSheet, TouchableOpacity } from 'react-native'
import { Check, Circle, Repeat } from 'lucide-react-native'
import { ToolScreen, Card, Body, Btn, Field, FormSheet, Eyebrow } from '../../components/explore/ToolBits'
import Press from '../../components/ui/Press'
import { Section, SampleBanner, Pill, useHubData } from '../../components/hub/HubBits'
import { Donut, Meter, CHART } from '../../components/hub/Charts'
import { completeModule, undoModule, addTeach, addSwap } from '../../lib/hubStore'
import { learnStats } from '../../lib/hubStats'
import { CORE_PATH, TEAM_PATHS, TEAMS, TEAM_SWAPS, teamOf } from '../../constants/placementCurriculum'
import { useTheme } from '../../context/ThemeContext'
import { fonts } from '../../constants/theme'

const GREEN = '#22A55B'

export default function HubLearnScreen({ navigation }) {
  const { colors } = useTheme()
  const { s, sample, team, teamInfo } = useHubData()
  const [open, setOpen] = useState(null)
  const [note, setNote] = useState('')
  const [swapNote, setSwapNote] = useState('')
  const [swapTeam, setSwapTeam] = useState(null)
  const stats = learnStats(s.learn, team)
  const teamPath = TEAM_PATHS[team] || []
  const mod = [...CORE_PATH, ...Object.values(TEAM_PATHS).flat()].find(m => m.id === open)
  const done = mod && s.learn[mod.id]
  const coreDone = CORE_PATH.filter(m => s.learn[m.id]).length
  const teamDone = teamPath.filter(m => s.learn[m.id]).length
  const mySwap = TEAM_SWAPS.find(x => x.from === team)

  function row(m, i) {
    const d = !!s.learn[m.id]
    return (
      <Press key={m.id} onPress={() => { setOpen(m.id); setNote(s.learn[m.id]?.note || '') }}>
        <View style={[st.row, i > 0 && { borderTopWidth: StyleSheet.hairlineWidth, borderTopColor: colors.border }]}>
          {d ? <View style={[st.tick, { backgroundColor: GREEN }]}><Check size={14} color="#fff" strokeWidth={3} /></View> : <Circle size={24} color={colors.textTertiary} strokeWidth={1.6} />}
          <View style={{ flex: 1 }}>
            <Text style={[st.mTitle, { color: colors.textPrimary }]}>{m.title}</Text>
            <Text style={[st.mSub, { color: colors.textSecondary }]}>{m.mins} min, builds {m.skill}</Text>
          </View>
        </View>
      </Press>
    )
  }

  return (
    <ToolScreen navigation={navigation} title="Learn" subtitle="See it, do it, teach it">
      <SampleBanner sample={sample} />
      <Card>
        <View style={{ flexDirection: 'row', alignItems: 'center', gap: 16 }}>
          <Donut value={stats.pct} color={CHART.teal} sub="done" />
          <View style={{ flex: 1 }}>
            <Text style={[st.big, { color: colors.textPrimary }]}>{stats.done} of {stats.total} modules</Text>
            <Body secondary style={{ marginTop: 4 }}>Short lessons, a thing to try and a way to teach it back. About {Math.round([...CORE_PATH, ...teamPath].filter(m => !s.learn[m.id]).reduce((a, m) => a + m.mins, 0) / 60 * 10) / 10} hours left.</Body>
          </View>
        </View>
      </Card>

      <Card style={{ marginTop: 10 }}>
        <Eyebrow>The loop</Eyebrow>
        <View style={st.loop}>
          {[['See it', 'Read the lesson'], ['Do it', 'Try it on real work'], ['Teach it', 'Explain it to your buddy']].map(([a, b], i) => (
            <View key={a} style={[st.loopCell, { backgroundColor: colors.tabFill }]}>
              <Text style={[st.loopA, { color: colors.textPrimary }]}>{i + 1}. {a}</Text>
              <Text style={[st.loopB, { color: colors.textSecondary }]}>{b}</Text>
            </View>
          ))}
        </View>
        <Body secondary style={{ marginTop: 10 }}>You are not just using tools here. You are learning how they work and then teaching someone else. Teaching is the top level of every skill.</Body>
      </Card>

      <Section title={`For everyone, ${coreDone} of ${CORE_PATH.length}`}>
        <Card style={{ paddingVertical: 4 }}>{CORE_PATH.map((m, i) => row(m, i))}</Card>
      </Section>

      {team ? (
        <Section title={`${teamInfo.label} path, ${teamDone} of ${teamPath.length}`}>
          <Card style={{ paddingVertical: 4 }}>{teamPath.map((m, i) => row(m, i))}</Card>
        </Section>
      ) : (
        <Section title="Your team path"><Card><Body secondary>Pick your team on the hub home page to see your path.</Body></Card></Section>
      )}

      <Section title="Cross-team swaps">
        <Body secondary style={{ marginBottom: 10 }}>Spend a half day with another team. You come back knowing how the rest of UBP works and with someone new to ask.</Body>
        {mySwap && (
          <Card style={{ marginBottom: 10 }}>
            <Pill label="Suggested for you" color={CHART.blue} />
            <Text style={[st.mTitle, { color: colors.textPrimary, marginTop: 8 }]}>Visit {mySwap.ask}</Text>
            <Body secondary style={{ marginTop: 4 }}>{mySwap.what}</Body>
            <Btn label="I did this swap" kind="secondary" onPress={() => { setSwapTeam(TEAMS.find(t => t.label === mySwap.ask)?.key || 'outreach'); setSwapNote('') }} style={{ marginTop: 12 }} />
          </Card>
        )}
        {s.swaps.map(w => (
          <Card key={w.id} style={{ marginBottom: 8 }}>
            <Text style={[st.mTitle, { color: colors.textPrimary }]}>Spent time with {teamOf(w.team).label}</Text>
            {!!w.note && <Body secondary style={{ marginTop: 2 }}>{w.note}</Body>}
          </Card>
        ))}
      </Section>

      <FormSheet visible={!!swapTeam} onClose={() => setSwapTeam(null)} title="What did you learn?">
        <Field label={`Time with ${teamOf(swapTeam).label}`} value={swapNote} onChangeText={setSwapNote} multiline placeholder="One thing you learned and one thing to ask next" />
        <Btn label="Save swap" onPress={() => { addSwap({ team: swapTeam, note: swapNote.trim() }); setSwapTeam(null) }} />
      </FormSheet>

      <FormSheet visible={!!mod} onClose={() => setOpen(null)} title={mod?.title || ''}>
        {!!mod && (
          <>
            <Body secondary>{mod.why}</Body>
            <Text style={[st.h, { color: colors.textPrimary }]}>1. See it</Text>
            {mod.learn.map((l, i) => <Text key={i} style={[st.bullet, { color: colors.textPrimary }]}>{`\u2022  ${l}`}</Text>)}
            <Text style={[st.h, { color: colors.textPrimary }]}>2. Do it</Text>
            <Text style={[st.bullet, { color: colors.textPrimary }]}>{mod.tryIt}</Text>
            <Text style={[st.h, { color: colors.textPrimary }]}>3. Teach it</Text>
            <Text style={[st.bullet, { color: colors.textPrimary }]}>{mod.teach}</Text>
            <Field label="What I learned" value={note} onChangeText={setNote} multiline style={{ marginTop: 14 }} placeholder="In your own words" />
            {done ? (
              <Btn label="Mark as not done" kind="secondary" onPress={() => { undoModule(mod.id); setOpen(null) }} />
            ) : (
              <>
                <Btn label="I did it" onPress={() => { completeModule(mod.id, note.trim()); setOpen(null) }} />
                <Btn label="I did it and taught it" Icon={Repeat} kind="secondary" style={{ marginTop: 8 }}
                  onPress={() => { completeModule(mod.id, note.trim()); addTeach({ topic: mod.title, with: s.profile.buddy || 'My buddy', note: note.trim(), rating: 3 }); setOpen(null) }} />
              </>
            )}
          </>
        )}
      </FormSheet>
    </ToolScreen>
  )
}

const st = StyleSheet.create({
  big: { fontFamily: fonts.serif, fontSize: 21 },
  loop: { flexDirection: 'row', gap: 8, marginTop: 10 },
  loopCell: { flex: 1, borderRadius: 12, padding: 10 },
  loopA: { fontFamily: fonts.sansSemiBold, fontSize: 13 },
  loopB: { fontFamily: fonts.sans, fontSize: 11.5, marginTop: 2, lineHeight: 15 },
  row: { flexDirection: 'row', alignItems: 'center', gap: 12, paddingVertical: 13, paddingHorizontal: 4 },
  tick: { width: 24, height: 24, borderRadius: 12, alignItems: 'center', justifyContent: 'center' },
  mTitle: { fontFamily: fonts.sansSemiBold, fontSize: 15 },
  mSub: { fontFamily: fonts.sans, fontSize: 12.5, marginTop: 1 },
  h: { fontFamily: fonts.serif, fontSize: 18, marginTop: 18, marginBottom: 6 },
  bullet: { fontFamily: fonts.sans, fontSize: 14.5, lineHeight: 21, marginBottom: 6 },
})
