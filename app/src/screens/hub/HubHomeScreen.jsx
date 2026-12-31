import { useMemo } from 'react'
import { View, Text, StyleSheet, TouchableOpacity } from 'react-native'
import { FolderOpen, ListChecks, GraduationCap, Sparkles, BookMarked, Users, Wrench, ClipboardCheck, BarChart3, Layers, Video, Check, ArrowRight, Award } from 'lucide-react-native'
import { ToolScreen, Card, Body, Btn, Eyebrow, openLink } from '../../components/explore/ToolBits'
import Press from '../../components/ui/Press'
import { Section, SampleBanner, ChipRow, useHubData } from '../../components/hub/HubBits'
import { BarChart, AreaChart, Donut, HeatGrid, StatTile, Meter, CHART } from '../../components/hub/Charts'
import { toggleOnline, setProfile, enterSample } from '../../lib/hubStore'
import { dayKey, weekKey, weekStart, streak, onlineGrid, hoursByDay, hoursByWeek, taskStats, learnStats, skillAverage, twoProjectCheck, earnedBadges, nextStep, sum, shortDate } from '../../lib/hubStats'
import { TEAMS, WEEK_RHYTHM, CORE_SKILLS, TEAM_SKILLS } from '../../constants/placementCurriculum'
import { useAuth } from '../../context/AuthContext'
import { useTheme } from '../../context/ThemeContext'
import { fonts } from '../../constants/theme'

const GREEN = '#22A55B'

export default function HubHomeScreen({ navigation }) {
  const { colors } = useTheme()
  const { isFounder, isOperations } = useAuth()
  const { s, meta, sample, team, teamInfo } = useHubData()
  const today = dayKey()
  const online = s.online.includes(today)
  const wk = weekKey()
  const st = useMemo(() => ({
    streak: streak(s.online),
    grid: onlineGrid(s.online, 8),
    day: hoursByDay(s.logs, weekStart()),
    weeks: hoursByWeek(s.logs, 8),
    sprint: taskStats(s.tasks, wk),
    all: taskStats(s.tasks),
    learn: learnStats(s.learn, team),
    skill: skillAverage(s.skills, [...CORE_SKILLS, ...(TEAM_SKILLS[team] || [])]),
    two: twoProjectCheck(s.projects),
    badges: earnedBadges(s),
    next: nextStep(s, team),
  }), [s, team, wk])
  const hoursWeek = sum(st.day.map(d => d.value))
  const hoursAll = sum(s.logs.map(l => l.hours))
  const isLead = meta.isLead || isFounder || isOperations
  const earned = st.badges.filter(b => b.earned)
  const empty = !s.logs.length && !s.tasks.length && !s.projects.length && !s.evidence.length

  const tiles = [
    { key: 'HubProjects', label: 'Projects', sub: `${s.projects.filter(p => p.status !== 'done').length} live`, Icon: FolderOpen },
    { key: 'HubSprint', label: 'Sprint', sub: `${st.sprint.done} of ${st.sprint.total} done`, Icon: ListChecks },
    { key: 'HubLearn', label: 'Learn', sub: `${st.learn.done} of ${st.learn.total} modules`, Icon: GraduationCap },
    ...(team === 'tech' ? [{ key: 'HubLibrary', label: 'Library', sub: 'Languages, tools, skills', Icon: BookMarked }] : []),
    { key: 'HubSkills', label: 'Skills', sub: `Level ${st.skill.toFixed(1)} of 4`, Icon: Sparkles },
    { key: 'HubEvidence', label: 'Evidence bank', sub: `${s.evidence.length} entries`, Icon: BookMarked },
    { key: 'HubLockers', label: 'Lockers', sub: `${Object.keys(s.lockers || {}).length} industries claimed`, Icon: Layers },
    { key: 'HubBuddy', label: 'Buddy', sub: `${s.teach.length} teach-backs`, Icon: Users },
    { key: 'HubToolkit', label: 'Toolkit', sub: 'Templates, AI, numbers', Icon: Wrench },
    { key: 'HubFriday', label: 'Friday check-in', sub: `${s.friday.length} done`, Icon: ClipboardCheck },
    ...(isLead ? [{ key: 'HubTeam', label: 'Team view', sub: 'Numbers for leaders', Icon: BarChart3 }] : []),
  ]

  return (
    <ToolScreen navigation={navigation} title="Placement hub" subtitle={team ? `${teamInfo.label} team` : 'Welcome to the team'}>
      <SampleBanner sample={sample} />

      {!team && (
        <Card style={{ marginBottom: 14 }}>
          <Eyebrow>Pick your team</Eyebrow>
          <Body secondary style={{ marginVertical: 8 }}>This sets your learning path and project ideas. You can change it later.</Body>
          <ChipRow options={TEAMS.map(t => ({ key: t.key, label: t.label }))} value={team} onChange={k => setProfile({ team: k })} />
        </Card>
      )}

      {/* The green button */}
      <Card style={{ alignItems: 'center', paddingVertical: 22 }}>
        <TouchableOpacity activeOpacity={0.8} onPress={toggleOnline} accessibilityRole="button" accessibilityState={{ selected: online }}
          accessibilityLabel={online ? 'You are online today. Tap to undo.' : 'Tap to show you are online today'}
          style={[st2.green, online ? { backgroundColor: GREEN } : { backgroundColor: 'transparent', borderColor: GREEN, borderWidth: 2.5 }]}>
          {online ? <Check size={30} color="#fff" strokeWidth={3} /> : <View style={st2.dot} />}
          <Text style={[st2.greenText, { color: online ? '#fff' : GREEN }]}>{online ? 'You are on' : 'I am online'}</Text>
        </TouchableOpacity>
        <Text style={[st2.streak, { color: colors.textSecondary }]}>
          {st.streak > 0 ? `${st.streak} working day${st.streak === 1 ? '' : 's'} in a row` : 'One tap each morning. Not a clock-in.'}
        </Text>
        <View style={{ width: '100%', marginTop: 16 }}>
          <HeatGrid weeks={st.grid} color={GREEN} />
          <Text style={[st2.tiny, { color: colors.textSecondary }]}>Last 8 weeks, Monday to Friday</Text>
        </View>
      </Card>

      {/* Next step */}
      <Press onPress={() => navigation.navigate(st.next.go === 'Home' ? 'HubHome' : st.next.go)}>
        <Card style={[{ marginTop: 12, flexDirection: 'row', alignItems: 'center', gap: 12 }]}>
          <View style={{ flex: 1 }}>
            <Eyebrow>Your next step</Eyebrow>
            <Text style={[st2.nextTitle, { color: colors.textPrimary }]}>{st.next.title}</Text>
            <Body secondary>{st.next.body}</Body>
          </View>
          <ArrowRight size={20} color={colors.textPrimary} strokeWidth={2} />
        </Card>
      </Press>

      {/* Key numbers */}
      <Section title="This week">
        <View style={st2.row}>
          <StatTile value={Math.round(hoursWeek * 10) / 10} label="Hours" note={`${Math.round(hoursAll)} in total`} color={CHART.blue} />
          <StatTile value={`${st.sprint.done}/${st.sprint.total}`} label="Tasks done" note={st.sprint.blocked ? `${st.sprint.blocked} blocked` : 'None blocked'} />
        </View>
        <View style={[st2.row, { marginTop: 10 }]}>
          <StatTile value={s.evidence.length} label="Evidence" note={`${Math.round(sum(s.evidence.map(e => e.hours)))} hours recorded`} />
          <StatTile value={s.teach.length} label="Teach-backs" note="Teaching is the top level" />
        </View>
        <Card style={{ marginTop: 10 }}>
          <Text style={[st2.chartTitle, { color: colors.textPrimary }]}>Hours by day</Text>
          <BarChart data={st.day} color={CHART.blue} unit="h" />
        </Card>
        <Card style={{ marginTop: 10 }}>
          <Text style={[st2.chartTitle, { color: colors.textPrimary }]}>Hours, last 8 weeks</Text>
          <AreaChart values={st.weeks.map(w => w.value)} labels={st.weeks.map(w => w.label)} />
        </Card>
      </Section>

      {/* Progress rings */}
      <Section title="Where you are">
        <Card>
          <View style={st2.rings}>
            <View style={st2.ringCell}><Donut value={st.sprint.pct} color={CHART.blue} sub="sprint" /><Text style={[st2.ringLabel, { color: colors.textSecondary }]}>This sprint</Text></View>
            <View style={st2.ringCell}><Donut value={st.learn.pct} color={CHART.teal} sub="learned" /><Text style={[st2.ringLabel, { color: colors.textSecondary }]}>Learning path</Text></View>
            <View style={st2.ringCell}><Donut value={st.skill} max={4} color={CHART.rose} label={st.skill.toFixed(1)} sub="of 4" /><Text style={[st2.ringLabel, { color: colors.textSecondary }]}>Skills</Text></View>
          </View>
        </Card>
        <Card style={{ marginTop: 10 }}>
          <Text style={[st2.chartTitle, { color: colors.textPrimary }]}>Your two projects</Text>
          <View style={st2.checkRow}>
            <View style={[st2.tick, st.two.comfort && { backgroundColor: GREEN, borderColor: GREEN }]}>{st.two.comfort && <Check size={13} color="#fff" strokeWidth={3} />}</View>
            <Text style={[st2.checkText, { color: colors.textPrimary }]}>One in skills you are comfortable with</Text>
          </View>
          <View style={st2.checkRow}>
            <View style={[st2.tick, st.two.stretch && { backgroundColor: GREEN, borderColor: GREEN }]}>{st.two.stretch && <Check size={13} color="#fff" strokeWidth={3} />}</View>
            <Text style={[st2.checkText, { color: colors.textPrimary }]}>One in a skill you want to build</Text>
          </View>
          <Meter value={s.projects.filter(p => p.status === 'done').length} max={Math.max(1, s.projects.length)} color={GREEN} style={{ marginTop: 12 }} />
          <Text style={[st2.tiny, { color: colors.textSecondary }]}>{s.projects.filter(p => p.status === 'done').length} of {s.projects.length} projects shipped</Text>
        </Card>
      </Section>

      {/* Calls */}
      <Section title="Team calls">
        <Card>
          {s.settings.callLink ? (
            <>
              <Body>Your team call link is saved.</Body>
              {s.settings.captions && <Body secondary style={{ marginTop: 4 }}>Remember to switch captions on in the call.</Body>}
              <Btn label="Join the call" Icon={Video} onPress={() => openLink(s.settings.callLink)} style={{ marginTop: 12 }} />
            </>
          ) : (
            <>
              <Body>Add your team call link in the Toolkit, under Ways of working. It shows here as a Join button.</Body>
              <Btn label="Open Toolkit" kind="secondary" onPress={() => navigation.navigate('HubToolkit')} style={{ marginTop: 12 }} />
            </>
          )}
        </Card>
      </Section>

      {/* Everything */}
      <Section title="Everything in one place">
        <View style={st2.grid}>
          {tiles.map(t => (
            <Press key={t.key} style={st2.cell} onPress={() => navigation.navigate(t.key)}>
              <Card style={st2.tileCard}>
                <View style={[st2.icon, { backgroundColor: colors.tabFill }]}><t.Icon size={20} color={colors.textPrimary} strokeWidth={1.7} /></View>
                <Text style={[st2.tileLabel, { color: colors.textPrimary }]}>{t.label}</Text>
                <Text style={[st2.tileSub, { color: colors.textSecondary }]}>{t.sub}</Text>
              </Card>
            </Press>
          ))}
        </View>
      </Section>

      {/* Badges */}
      <Section title={`Milestones, ${earned.length} of ${st.badges.length}`}>
        <Card>
          <View style={st2.badgeWrap}>
            {st.badges.map(b => (
              <View key={b.key} style={[st2.badge, { borderColor: b.earned ? GREEN : colors.border, backgroundColor: b.earned ? 'rgba(34,165,91,0.12)' : 'transparent' }]}>
                <Award size={14} color={b.earned ? GREEN : colors.textTertiary} strokeWidth={2} />
                <Text style={[st2.badgeText, { color: b.earned ? colors.textPrimary : colors.textSecondary }]}>{b.label}</Text>
              </View>
            ))}
          </View>
          {!earned.length && <Body secondary style={{ marginTop: 10 }}>Tap the green button to earn your first one.</Body>}
        </Card>
      </Section>

      {/* Week rhythm */}
      <Section title="How the week runs">
        <Card style={{ paddingVertical: 6 }}>
          {WEEK_RHYTHM.map((r, i) => (
            <View key={r.day} style={[st2.rhythm, i > 0 && { borderTopWidth: StyleSheet.hairlineWidth, borderTopColor: colors.border }]}>
              <Text style={[st2.rDay, { color: colors.textSecondary }]}>{r.day}</Text>
              <View style={{ flex: 1 }}>
                <Text style={[st2.rTitle, { color: colors.textPrimary }]}>{r.title}</Text>
                <Text style={[st2.rBody, { color: colors.textSecondary }]}>{r.body}</Text>
              </View>
            </View>
          ))}
        </Card>
      </Section>

      {empty && !sample && (
        <Card style={{ marginTop: 20 }}>
          <Eyebrow>Want to see it full?</Eyebrow>
          <Body secondary style={{ marginVertical: 8 }}>Your charts fill up as you work. To see how it looks after six weeks, switch on sample data.</Body>
          <Btn label="Show sample data" kind="secondary" onPress={() => enterSample(team || 'marketing')} />
        </Card>
      )}
      {!empty && !sample && <Text style={[st2.tiny, { color: colors.textSecondary, textAlign: 'center', marginTop: 20 }]}>Updated {shortDate(new Date())}. {meta.remote === 'on' ? 'Synced with your team.' : 'Saved on this phone.'}</Text>}
    </ToolScreen>
  )
}

const st2 = StyleSheet.create({
  green: { width: 168, height: 168, borderRadius: 84, alignItems: 'center', justifyContent: 'center', gap: 6 },
  dot: { width: 16, height: 16, borderRadius: 8, backgroundColor: GREEN },
  greenText: { fontFamily: fonts.sansBold, fontSize: 18 },
  streak: { fontFamily: fonts.sansMedium, fontSize: 13.5, marginTop: 14 },
  tiny: { fontFamily: fonts.sans, fontSize: 11.5, marginTop: 8 },
  nextTitle: { fontFamily: fonts.serif, fontSize: 21, marginVertical: 4 },
  row: { flexDirection: 'row', gap: 10 },
  chartTitle: { fontFamily: fonts.sansSemiBold, fontSize: 14, marginBottom: 8 },
  rings: { flexDirection: 'row', justifyContent: 'space-around' },
  ringCell: { alignItems: 'center', gap: 8 },
  ringLabel: { fontFamily: fonts.sansMedium, fontSize: 12 },
  checkRow: { flexDirection: 'row', alignItems: 'center', gap: 10, marginTop: 8 },
  tick: { width: 22, height: 22, borderRadius: 12, borderWidth: 1.5, borderColor: '#9AA6B8', alignItems: 'center', justifyContent: 'center' },
  checkText: { fontFamily: fonts.sans, fontSize: 14, flex: 1 },
  grid: { flexDirection: 'row', flexWrap: 'wrap', gap: 10 },
  cell: { width: '48%', flexGrow: 1 },
  tileCard: { padding: 14 },
  icon: { width: 38, height: 38, borderRadius: 12, alignItems: 'center', justifyContent: 'center' },
  tileLabel: { fontFamily: fonts.sansSemiBold, fontSize: 15, marginTop: 10 },
  tileSub: { fontFamily: fonts.sans, fontSize: 12.5, marginTop: 2 },
  badgeWrap: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  badge: { flexDirection: 'row', alignItems: 'center', gap: 6, paddingHorizontal: 10, paddingVertical: 7, borderRadius: 14, borderWidth: 1 },
  badgeText: { fontFamily: fonts.sansMedium, fontSize: 12 },
  rhythm: { flexDirection: 'row', gap: 14, paddingVertical: 12 },
  rDay: { width: 36, fontFamily: fonts.sansBold, fontSize: 12.5, marginTop: 2 },
  rTitle: { fontFamily: fonts.sansSemiBold, fontSize: 14.5 },
  rBody: { fontFamily: fonts.sans, fontSize: 12.5, lineHeight: 18, marginTop: 1 },
})
