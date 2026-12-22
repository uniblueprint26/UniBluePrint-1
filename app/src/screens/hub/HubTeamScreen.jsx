import { useEffect, useMemo, useState } from 'react'
import { View, Text, StyleSheet } from 'react-native'
import { ToolScreen, Card, Body } from '../../components/explore/ToolBits'
import { Section, SampleBanner, ChipRow, Pill, Empty, useHubData } from '../../components/hub/HubBits'
import { BarChart, Donut, StatTile, Meter, CHART } from '../../components/hub/Charts'
import { fetchTeam, isSample, sampleTeam, enterSample } from '../../lib/hubStore'
import { teamRollup, sum } from '../../lib/hubStats'
import { TEAMS, teamOf } from '../../constants/placementCurriculum'
import { useTheme } from '../../context/ThemeContext'
import { fonts } from '../../constants/theme'

// Numbers for team leaders and the founder. Counts and progress only. No private notes.
export default function HubTeamScreen({ navigation }) {
  const { colors } = useTheme()
  const { sample } = useHubData()
  const [data, setData] = useState({ rows: null, missing: false })
  const [pod, setPod] = useState('all')

  useEffect(() => {
    let off = false
    if (sample || isSample()) { setData({ rows: sampleTeam(), missing: false }); return }
    fetchTeam().then(r => { if (!off) setData({ rows: r.rows, missing: r.missing }) })
    return () => { off = true }
  }, [sample])

  const all = useMemo(() => teamRollup(data.rows || []), [data.rows])
  const rows = pod === 'all' ? all : all.filter(r => r.team === pod)
  const online = rows.filter(r => r.online).length
  const hours = Math.round(sum(rows.map(r => r.hours)))
  const done = sum(rows.map(r => r.tasksDone)), total = sum(rows.map(r => r.tasksTotal))
  const learn = rows.length ? Math.round(sum(rows.map(r => r.learnPct)) / rows.length) : 0
  const dow = new Date().getDay()
  const workday = dow >= 1 && dow <= 5
  const fridayTime = dow === 5 || dow === 6 || dow === 0
  const needs = rows.filter(r => (workday && !r.online) || (fridayTime && !r.friday))
  const perTeam = TEAMS.map(t => { const r = all.filter(x => x.team === t.key); return { label: t.label.slice(0, 4), full: t.label, value: Math.round(sum(r.map(x => x.hours))), color: t.color } }).filter(x => x.value > 0)

  return (
    <ToolScreen navigation={navigation} title="Team view" subtitle="How the cohort is doing">
      <SampleBanner sample={sample} />
      {data.rows === null ? <Body secondary>Loading</Body> : data.missing || !all.length ? (
        <Empty title={data.missing ? 'Switching on soon' : 'No placement students yet'} body="Numbers show here once students are added to the team space. Want to see how it will look?" actionLabel="Show sample data" onAction={() => enterSample('marketing')} />
      ) : (
        <>
          <ChipRow options={[{ key: 'all', label: 'Everyone' }, ...TEAMS.map(t => ({ key: t.key, label: t.label }))]} value={pod} onChange={setPod} />
          <View style={{ flexDirection: 'row', gap: 10, marginTop: 14 }}>
            <StatTile value={`${online}/${rows.length}`} label="Online today" color={colors.success} />
            <StatTile value={hours} label="Hours this week" color={CHART.blue} />
          </View>
          <View style={{ flexDirection: 'row', gap: 10, marginTop: 10 }}>
            <StatTile value={`${done}/${total}`} label="Tasks done" />
            <StatTile value={`${learn}%`} label="Learning path" />
          </View>
          <Card style={{ marginTop: 10 }}>
            <Text style={[st.t, { color: colors.textPrimary }]}>Hours this week by team</Text>
            <BarChart data={perTeam} unit="h" />
          </Card>
          <Card style={{ marginTop: 10 }}>
            <Text style={[st.t, { color: colors.textPrimary }]}>Hours by person</Text>
            <BarChart data={rows.map(r => ({ label: r.name.slice(0, 5), value: Math.round(r.hours * 10) / 10, color: teamOf(r.team).color }))} unit="" />
          </Card>

          <Section title="Who might need a nudge">
            {needs.length === 0 ? <Body secondary>Nobody needs a nudge right now.</Body> : (
              <View style={{ gap: 8 }}>
                {needs.map(r => <Card key={r.id}><Text style={[st.n, { color: colors.textPrimary }]}>{r.name}</Text><Text style={[st.small, { color: colors.textSecondary }]}>{[workday && !r.online && 'Not on yet today', fridayTime && !r.friday && 'No Friday check-in this week'].filter(Boolean).join('. ')}</Text></Card>)}
              </View>
            )}
          </Section>

          <Section title="Everyone">
            <View style={{ gap: 10 }}>
              {rows.map(r => {
                const t = teamOf(r.team)
                return (
                  <Card key={r.id}>
                    <View style={{ flexDirection: 'row', alignItems: 'center', gap: 12 }}>
                      <Donut size={64} stroke={7} value={r.taskPct} color={t.color} />
                      <View style={{ flex: 1 }}>
                        <View style={{ flexDirection: 'row', gap: 6, alignItems: 'center', flexWrap: 'wrap' }}>
                          <Text style={[st.n, { color: colors.textPrimary }]}>{r.name}</Text>
                          <Pill label={t.label} color={t.color} />
                          {r.isLead && <Pill label="Leader" color={colors.textSecondary} />}
                        </View>
                        <Text style={[st.small, { color: colors.textSecondary }]}>{r.online ? 'Online today' : 'Not on yet'}. {r.streak} day streak. {Math.round(r.hours * 10) / 10} h this week.</Text>
                        <Text style={[st.small, { color: colors.textSecondary }]}>{r.projectsLive} live, {r.shipped} shipped, {r.evidence} evidence, {r.teach} teach-backs, {r.badges} milestones.</Text>
                      </View>
                    </View>
                    <Meter value={r.learnPct} color={CHART.teal} style={{ marginTop: 10 }} />
                    <Text style={[st.small, { color: colors.textSecondary }]}>Learning path {r.learnPct}%</Text>
                  </Card>
                )
              })}
            </View>
          </Section>
        </>
      )}
    </ToolScreen>
  )
}

const st = StyleSheet.create({
  t: { fontFamily: fonts.sansSemiBold, fontSize: 14, marginBottom: 8 },
  n: { fontFamily: fonts.sansSemiBold, fontSize: 15.5 },
  small: { fontFamily: fonts.sans, fontSize: 12.5, lineHeight: 18, marginTop: 3 },
})
