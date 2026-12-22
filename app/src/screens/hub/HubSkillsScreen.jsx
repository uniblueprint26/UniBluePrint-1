import { useMemo } from 'react'
import { View, Text, StyleSheet, TouchableOpacity } from 'react-native'
import { ToolScreen, Card, Body, Btn, Eyebrow } from '../../components/explore/ToolBits'
import { Section, SampleBanner, Pill, useHubData } from '../../components/hub/HubBits'
import { Radar, Legend, CHART } from '../../components/hub/Charts'
import { setSkill, startIdea } from '../../lib/hubStore'
import { skillAverage } from '../../lib/hubStats'
import { CORE_SKILLS, TEAM_SKILLS, LEVELS } from '../../constants/placementCurriculum'
import { PROJECT_IDEAS } from '../../constants/placementIdeas'
import { useTheme } from '../../context/ThemeContext'
import { fonts } from '../../constants/theme'

function Rater({ name, value, onChange, colors }) {
  return (
    <View style={st.rater}>
      <View style={st.raterHead}>
        <Text style={[st.name, { color: colors.textPrimary }]}>{name}</Text>
        <Text style={[st.lvl, { color: value >= 4 ? colors.success : colors.textSecondary }]}>{LEVELS[value || 0]}</Text>
      </View>
      <View style={st.dots}>
        {LEVELS.map((l, i) => (
          <TouchableOpacity key={l} onPress={() => onChange(name, i)} accessibilityRole="button" accessibilityLabel={`${name}: ${l}`}
            style={[st.dot, { backgroundColor: i <= (value || 0) && (value || 0) > 0 ? CHART.blue : colors.tabFill, opacity: i <= (value || 0) && (value || 0) > 0 ? 1 : 0.9 }]} />
        ))}
      </View>
    </View>
  )
}

export default function HubSkillsScreen({ navigation }) {
  const { colors } = useTheme()
  const { s, sample, team, teamInfo } = useHubData()
  const teamSkills = TEAM_SKILLS[team] || []
  const all = [...CORE_SKILLS, ...teamSkills]
  const avg = skillAverage(s.skills, all)
  const strong = all.filter(n => (s.skills[n] || 0) >= 3)
  const grow = all.filter(n => (s.skills[n] || 0) <= 1)
  const ideas = useMemo(() => {
    const taken = new Set(s.projects.map(p => p.ideaId).filter(Boolean))
    return PROJECT_IDEAS.filter(i => i.pod === team && !taken.has(i.id)).slice(0, 3)
  }, [s.projects, team])

  return (
    <ToolScreen navigation={navigation} title="Skills" subtitle="Where you are and where you are heading">
      <SampleBanner sample={sample} />
      <Card>
        <Eyebrow>Your skills map</Eyebrow>
        <Radar labels={CORE_SKILLS} values={CORE_SKILLS.map(n => s.skills[n] || 0)} targets={CORE_SKILLS.map(() => 3)} />
        <Legend items={[{ label: 'You now', color: CHART.blue }, { label: 'Aim for Confident', color: CHART.teal }]} />
        <Text style={[st.avg, { color: colors.textPrimary }]}>Average {avg.toFixed(1)} of 4</Text>
      </Card>

      <Card style={{ marginTop: 10 }}>
        <Eyebrow>The five levels</Eyebrow>
        <Body secondary style={{ marginTop: 6 }}>New. Learning. Doing on your own. Confident. Teaching others. You are not done with a skill until you can teach it.</Body>
      </Card>

      <Section title="Everyone's skills">
        <Card>{CORE_SKILLS.map(n => <Rater key={n} name={n} value={s.skills[n] || 0} onChange={setSkill} colors={colors} />)}</Card>
      </Section>
      {!!team && (
        <Section title={`${teamInfo.label} skills`}>
          <Card>{teamSkills.map(n => <Rater key={n} name={n} value={s.skills[n] || 0} onChange={setSkill} colors={colors} />)}</Card>
        </Section>
      )}

      <Section title="Your two projects start here">
        <Card>
          <Text style={[st.h, { color: colors.textPrimary }]}>Comfortable with</Text>
          <View style={st.pills}>{strong.length ? strong.map(n => <Pill key={n} label={n} color={colors.success} />) : <Body secondary>Rate yourself above. Anything at Confident shows here.</Body>}</View>
          <Text style={[st.h, { color: colors.textPrimary, marginTop: 16 }]}>Want to build</Text>
          <View style={st.pills}>{grow.length ? grow.map(n => <Pill key={n} label={n} color="#D2833A" />) : <Body secondary>Nothing at New or Learning yet.</Body>}</View>
          <Body secondary style={{ marginTop: 12 }}>One project should lean on the first list. The other should push you on the second.</Body>
        </Card>
        {ideas.length > 0 && !!team && (
          <View style={{ gap: 10, marginTop: 10 }}>
            {ideas.map(i => (
              <Card key={i.id}>
                <Text style={[st.h, { color: colors.textPrimary }]}>{i.title}</Text>
                <Body secondary style={{ marginTop: 2 }}>{i.brief}</Body>
                <Btn label="Start as my stretch project" kind="secondary" onPress={() => { startIdea(i, 'stretch'); navigation.navigate('HubProjects') }} style={{ marginTop: 10 }} />
              </Card>
            ))}
          </View>
        )}
      </Section>
    </ToolScreen>
  )
}

const st = StyleSheet.create({
  avg: { fontFamily: fonts.sansSemiBold, fontSize: 14, textAlign: 'center', marginTop: 8 },
  rater: { paddingVertical: 12 },
  raterHead: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'baseline' },
  name: { fontFamily: fonts.sansSemiBold, fontSize: 14.5 },
  lvl: { fontFamily: fonts.sansMedium, fontSize: 12.5 },
  dots: { flexDirection: 'row', gap: 6, marginTop: 8 },
  dot: { flex: 1, height: 12, borderRadius: 6 },
  h: { fontFamily: fonts.sansSemiBold, fontSize: 14.5, marginBottom: 8 },
  pills: { flexDirection: 'row', flexWrap: 'wrap', gap: 6 },
})
