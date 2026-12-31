import { useEffect, useMemo, useState } from 'react'
import { View, Text, StyleSheet, ScrollView, Platform } from 'react-native'
import { Check } from 'lucide-react-native'
import { ToolScreen, Card, Body, Btn, Field, FormSheet, Eyebrow } from '../../components/explore/ToolBits'
import Press from '../../components/ui/Press'
import { Section, SampleBanner, Pill, Empty, useHubData } from '../../components/hub/HubBits'
import { Meter, CHART } from '../../components/hub/Charts'
import { completeModule, undoModule } from '../../lib/hubStore'
import { LIBRARY, FAMILIES, LEVEL_NAMES, libraryModule, isReady, levelKey, levelsDone } from '../../constants/placementLibrary'
import { SQUAD_PROJECTS, projectsForSeat, seatLabel } from '../../constants/placementSquadProjects'
import { useTheme } from '../../context/ThemeContext'
import { fonts } from '../../constants/theme'

const MONO = Platform.select({ ios: 'Menlo', android: 'monospace', default: 'monospace' })

// One module per language, tool or skill. Opens on what this person needs first.
export default function HubLibraryScreen({ navigation, route }) {
  const { colors } = useTheme()
  const { s, sample } = useHubData()
  const [q, setQ] = useState('')
  const [open, setOpen] = useState(null)
  const [answer, setAnswer] = useState(null)
  const wanted = route?.params?.module
  useEffect(() => { if (wanted) { setOpen(wanted); setAnswer(null) } }, [wanted])

  const seat = s.profile.seat
  const mine = useMemo(() => {
    const ids = new Set(projectsForSeat(seat).flatMap(p => p.skills))
    return LIBRARY.filter(m => ids.has(m.id) && !m.first)
  }, [seat])
  const term = q.trim().toLowerCase()
  const hits = term ? LIBRARY.filter(m => `${m.title} ${m.about} ${m.family}`.toLowerCase().includes(term)) : []
  const firsts = LIBRARY.filter(m => m.first)
  const firstDone = firsts.reduce((a, m) => a + levelsDone(s.learn, m.id), 0)
  const mod = libraryModule(open)
  const uses = mod ? SQUAD_PROJECTS.filter(p => p.seat === seat && p.skills.includes(mod.id)) : []
  const show = id => { setOpen(id); setAnswer(null) }

  function row(m, i) {
    const n = levelsDone(s.learn, m.id)
    const ready = isReady(m)
    return (
      <Press key={m.id} onPress={() => show(m.id)}>
        <View style={[st.row, i > 0 && { borderTopWidth: StyleSheet.hairlineWidth, borderTopColor: colors.border }]}>
          <View style={{ flex: 1 }}>
            <Text style={[st.title, { color: colors.textPrimary }]}>{m.title}</Text>
            <Text style={[st.sub, { color: colors.textSecondary }]}>{m.about}</Text>
          </View>
          <Text style={[st.state, { color: colors.textSecondary }]}>{!ready ? 'Coming' : n === 3 ? 'Done' : n ? `${n} of 3` : 'Ready'}</Text>
        </View>
      </Press>
    )
  }
  const list = ms => <Card style={{ paddingVertical: 4 }}>{ms.map(row)}</Card>

  return (
    <ToolScreen navigation={navigation} title="Library" subtitle="Languages, tools and skills">
      <SampleBanner sample={sample} />
      <Field label="Find a module" value={q} onChangeText={setQ} placeholder="SQL, testing, Figma" autoCapitalize="none" />

      {term ? (
        hits.length ? list(hits) : <Empty title="Nothing found" body="Try a shorter word." />
      ) : (
        <>
          <Card style={{ marginTop: 14 }}>
            <Text style={[st.big, { color: colors.textPrimary }]}>Start with these eight</Text>
            <Body secondary style={{ marginTop: 4 }}>Everyone does them. Each has three levels: Starter, Builder and Owner. Reach Starter in all eight first.</Body>
            <Meter value={Math.round(firstDone / (firsts.length * 3) * 100)} color={CHART.teal} style={{ marginTop: 12 }} />
          </Card>
          <Section title="Everyone does these">{list(firsts)}</Section>
          {mine.length > 0 ? <Section title={`For your projects, ${seatLabel(seat)}`}>{list(mine)}</Section> : (
            <Section title="For your projects">
              <Card>
                <Body secondary>Pick your seat in Projects and the modules you need show here.</Body>
                <Btn label="Go to Projects" kind="secondary" onPress={() => navigation.navigate('HubProjects')} style={{ marginTop: 12 }} />
              </Card>
            </Section>
          )}
          {FAMILIES.map(f => {
            const ms = LIBRARY.filter(m => m.family === f && !m.first)
            return ms.length ? <Section key={f} title={f}>{list(ms)}</Section> : null
          })}
        </>
      )}

      <FormSheet visible={!!mod} onClose={() => setOpen(null)} title={mod?.title || ''}>
        {!!mod && (
          <>
            <Body secondary>{mod.why || mod.about}</Body>
            {!isReady(mod) && <Body style={{ marginTop: 14 }}>This one is still being written. Ask your lead if you need it sooner.</Body>}
            {isReady(mod) && (
              <View style={st.pills}><Pill label={`About ${Math.round(mod.mins / 30) / 2} hours`} /><Pill label={mod.skill} /></View>
            )}
            {(mod.levels || []).map((l, i) => {
              const key = levelKey(mod.id, i)
              const done = !!s.learn[key]
              return (
                <View key={key} style={[st.level, { borderTopColor: colors.border }]}>
                  <Text style={[st.h, { color: colors.textPrimary }]}>{i + 1}. {LEVEL_NAMES[i]}</Text>
                  <Text style={[st.title, { color: colors.textPrimary, marginBottom: 8 }]}>{l.can}</Text>
                  {l.learn.map(x => <Text key={x} style={[st.text, { color: colors.textPrimary }]}>{`\u2022  ${x}`}</Text>)}
                  {!!l.code && <Code text={l.code} />}
                  <Eyebrow style={{ marginTop: 10 }}>Try it</Eyebrow>
                  <Text style={[st.text, { color: colors.textPrimary, marginTop: 4 }]}>{l.tryIt}</Text>
                  {!!l.answer && (answer === key
                    ? (/\n/.test(l.answer) ? <Code text={l.answer} /> : <Body secondary>{l.answer}</Body>)
                    : <Btn label="Show one answer" kind="ghost" onPress={() => setAnswer(key)} />)}
                  <Btn label={done ? 'Done' : 'I can do this'} Icon={done ? Check : undefined} kind="secondary" onPress={() => (done ? undoModule(key) : completeModule(key))} style={{ marginTop: 8 }} />
                </View>
              )
            })}
            {isReady(mod) && (
              <View style={[st.level, { borderTopColor: colors.border }]}>
                <Text style={[st.h, { color: colors.textPrimary }]}>You are done when</Text>
                {mod.done.map(x => <Text key={x} style={[st.text, { color: colors.textPrimary }]}>{`\u2022  ${x}`}</Text>)}
                <Text style={[st.h, { color: colors.textPrimary, marginTop: 16 }]}>Teach it</Text>
                <Text style={[st.text, { color: colors.textPrimary }]}>{mod.teach}</Text>
                <Text style={[st.h, { color: colors.textPrimary, marginTop: 16 }]}>Save as evidence</Text>
                <Text style={[st.text, { color: colors.textPrimary }]}>{mod.evidence}</Text>
                <Btn label="Open my evidence bank" kind="secondary" onPress={() => { setOpen(null); navigation.navigate('HubEvidence') }} style={{ marginTop: 6 }} />
              </View>
            )}
            {uses.length > 0 && (
              <View style={[st.level, { borderTopColor: colors.border }]}>
                <Text style={[st.h, { color: colors.textPrimary }]}>Where you will use it</Text>
                {uses.map(p => <Text key={p.id} style={[st.text, { color: colors.textPrimary }]}>{`\u2022  ${p.title}`}</Text>)}
              </View>
            )}
          </>
        )}
      </FormSheet>
    </ToolScreen>
  )
}

function Code({ text }) {
  return (
    <ScrollView horizontal style={st.code} contentContainerStyle={{ padding: 14 }}>
      <Text selectable style={st.codeText}>{text}</Text>
    </ScrollView>
  )
}

const st = StyleSheet.create({
  big: { fontFamily: fonts.serif, fontSize: 21 },
  row: { flexDirection: 'row', alignItems: 'center', gap: 12, paddingVertical: 13, paddingHorizontal: 4 },
  title: { fontFamily: fonts.sansSemiBold, fontSize: 15 },
  sub: { fontFamily: fonts.sans, fontSize: 12.5, lineHeight: 17, marginTop: 1 },
  state: { fontFamily: fonts.sansMedium, fontSize: 12.5 },
  pills: { flexDirection: 'row', flexWrap: 'wrap', gap: 6, marginTop: 12 },
  level: { borderTopWidth: StyleSheet.hairlineWidth, marginTop: 20, paddingTop: 16 },
  h: { fontFamily: fonts.serif, fontSize: 19, marginBottom: 6 },
  text: { fontFamily: fonts.sans, fontSize: 14.5, lineHeight: 21, marginBottom: 6 },
  code: { backgroundColor: '#14263d', borderRadius: 12, marginVertical: 8, flexGrow: 0 },
  codeText: { fontFamily: MONO, fontSize: 12.5, lineHeight: 19, color: '#F5F0E8' },
})
