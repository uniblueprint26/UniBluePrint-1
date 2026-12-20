import { useMemo, useState } from 'react'
import { View, Text, StyleSheet, TouchableOpacity, Alert } from 'react-native'
import * as Clipboard from 'expo-clipboard'
import { Plus, Copy, Trash2 } from 'lucide-react-native'
import { ToolScreen, Card, Body, Btn, Field, FormSheet, Eyebrow, openLink } from '../../components/explore/ToolBits'
import { Section, SampleBanner, Pill, ChipRow, Empty, useHubData } from '../../components/hub/HubBits'
import { BarChart, StatTile, CHART } from '../../components/hub/Charts'
import { addEvidence, removeEvidence } from '../../lib/hubStore'
import { sum, fromKey, shortDate } from '../../lib/hubStats'
import { CORE_SKILLS, TEAM_SKILLS, TEAMS, teamOf } from '../../constants/placementCurriculum'
import { useTheme } from '../../context/ThemeContext'
import { fonts } from '../../constants/theme'

const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec']

export default function HubEvidenceScreen({ navigation }) {
  const { colors } = useTheme()
  const { s, sample, team, teamInfo } = useHubData()
  const [adding, setAdding] = useState(false)
  const [cv, setCv] = useState(null)
  const [draft, setDraft] = useState({ title: '', note: '', hours: '', link: '', skills: [], team: team || '' })
  const skillList = [...CORE_SKILLS, ...(TEAM_SKILLS[team] || [])]

  const stats = useMemo(() => {
    const byMonth = {}
    s.evidence.forEach(e => { const d = fromKey(e.at); const k = `${d.getFullYear()}-${d.getMonth()}`; byMonth[k] = (byMonth[k] || 0) + 1 })
    const keys = Object.keys(byMonth).sort((a, b) => { const [ya, ma] = a.split('-').map(Number); const [yb, mb] = b.split('-').map(Number); return ya - yb || ma - mb }).slice(-6)
    const skills = {}
    s.evidence.forEach(e => (e.skills || []).forEach(k => { skills[k] = (skills[k] || 0) + 1 }))
    const top = Object.entries(skills).sort((a, b) => b[1] - a[1]).slice(0, 6)
    return { months: keys.map(k => ({ label: MONTHS[Number(k.split('-')[1])], value: byMonth[k] })), top, hours: sum(s.evidence.map(e => e.hours)), count: Object.keys(skills).length }
  }, [s.evidence])

  function save() {
    if (!draft.title.trim()) return
    addEvidence({ ...draft, title: draft.title.trim(), note: draft.note.trim(), hours: Number(draft.hours) || 0, link: draft.link.trim() })
    setDraft({ title: '', note: '', hours: '', link: '', skills: [], team: team || '' })
    setAdding(false)
  }
  const toggle = k => setDraft(d => ({ ...d, skills: d.skills.includes(k) ? d.skills.filter(x => x !== k) : [...d.skills, k] }))

  function makeCv() {
    const done = s.projects.filter(p => p.status === 'done')
    const first = s.profile.startDate ? shortDate(fromKey(s.profile.startDate)) : 'Feb 2027'
    const top = stats.top.map(t => t[0]).join(', ')
    const lines = [
      `Placement, UniBlueprint Limited (${first} to present)`,
      `${teamInfo.label || 'Team'} team. Worked in weekly sprints with a buddy, finished ${done.length} project${done.length === 1 ? '' : 's'} and logged about ${Math.round(sum(s.logs.map(l => l.hours)))} hours of project work.`,
      top ? `Skills used: ${top}.` : '',
      '',
      'Highlights:',
      ...s.evidence.slice(0, 4).map(e => `- ${e.title}${e.hours ? ` (${e.hours} hours)` : ''}${e.note ? `. ${e.note}` : ''}`),
      s.teach.length ? `- Taught ${s.teach.length} short lesson${s.teach.length === 1 ? '' : 's'} to team members.` : '',
    ].filter((l, i, a) => l !== '' || a[i - 1] !== '')
    setCv(lines.join('\n'))
  }
  async function copy(text) {
    try { await Clipboard.setStringAsync(text); Alert.alert('Copied', 'Paste it into your CV or form.') } catch { Alert.alert('Could not copy') }
  }

  return (
    <ToolScreen navigation={navigation} title="Evidence bank" subtitle="Proof of what you built and learned">
      <SampleBanner sample={sample} />
      <View style={{ flexDirection: 'row', gap: 10 }}>
        <StatTile value={s.evidence.length} label="Entries" />
        <StatTile value={Math.round(stats.hours)} label="Hours" />
        <StatTile value={stats.count} label="Skills" />
      </View>
      {stats.months.length > 0 && (
        <Card style={{ marginTop: 10 }}>
          <Text style={[st.t, { color: colors.textPrimary }]}>Entries by month</Text>
          <BarChart data={stats.months} color={CHART.rose} />
        </Card>
      )}
      {stats.top.length > 0 && (
        <Card style={{ marginTop: 10 }}>
          <Text style={[st.t, { color: colors.textPrimary }]}>Skills you have used most</Text>
          {stats.top.map(([k, n]) => (
            <View key={k} style={st.skillRow}>
              <Text style={[st.skillName, { color: colors.textPrimary }]}>{k}</Text>
              <View style={[st.skillBar, { backgroundColor: colors.tabFill }]}><View style={{ width: `${(n / stats.top[0][1]) * 100}%`, height: '100%', borderRadius: 4, backgroundColor: CHART.blue }} /></View>
              <Text style={[st.skillN, { color: colors.textSecondary }]}>{n}</Text>
            </View>
          ))}
        </Card>
      )}

      <View style={{ flexDirection: 'row', gap: 10, marginTop: 16 }}>
        <Btn label="Add entry" Icon={Plus} onPress={() => setAdding(true)} style={{ flex: 1 }} />
        <Btn label="CV summary" kind="secondary" onPress={makeCv} disabled={!s.evidence.length} style={{ flex: 1 }} />
      </View>

      <Section title="Everything you have done">
        {s.evidence.length === 0 ? <Empty title="Nothing here yet" body="Add what you finish. Small things count. One line and the hours is enough." actionLabel="Add your first" onAction={() => setAdding(true)} /> : (
          <View style={{ gap: 10 }}>
            {s.evidence.map(e => (
              <Card key={e.id}>
                <View style={{ flexDirection: 'row', gap: 6, flexWrap: 'wrap' }}>
                  {!!e.team && <Pill label={teamOf(e.team).label} color={teamOf(e.team).color} />}
                  <Pill label={shortDate(fromKey(e.at))} color={colors.textSecondary} />
                  {!!e.hours && <Pill label={`${e.hours} h`} color={colors.textSecondary} />}
                </View>
                <Text style={[st.title, { color: colors.textPrimary }]}>{e.title}</Text>
                {!!e.note && <Body secondary style={{ marginTop: 3 }}>{e.note}</Body>}
                {!!(e.skills || []).length && <View style={st.sk}>{e.skills.map(k => <Pill key={k} label={k} color={CHART.blue} />)}</View>}
                <View style={st.actions}>
                  {!!e.link && <TouchableOpacity onPress={() => openLink(e.link)} accessibilityRole="link"><Text style={[st.act, { color: colors.textPrimary }]}>Open link</Text></TouchableOpacity>}
                  <TouchableOpacity onPress={() => Alert.alert('Delete this entry?', undefined, [{ text: 'Keep it' }, { text: 'Delete', style: 'destructive', onPress: () => removeEvidence(e.id) }])} accessibilityRole="button" accessibilityLabel="Delete entry"><Trash2 size={15} color={colors.textSecondary} strokeWidth={1.8} /></TouchableOpacity>
                </View>
              </Card>
            ))}
          </View>
        )}
      </Section>

      <FormSheet visible={adding} onClose={() => setAdding(false)} title="Add to your evidence bank">
        <Field label="What did you do" value={draft.title} onChangeText={v => setDraft(d => ({ ...d, title: v }))} placeholder="Partner pitch one pager" />
        <Field label="What came of it" value={draft.note} onChangeText={v => setDraft(d => ({ ...d, note: v }))} multiline placeholder="Who it helped. A number if you have one." />
        <Field label="Hours" value={draft.hours} onChangeText={v => setDraft(d => ({ ...d, hours: v.replace(/[^0-9.]/g, '') }))} keyboardType="decimal-pad" />
        <Field label="Link (optional)" value={draft.link} onChangeText={v => setDraft(d => ({ ...d, link: v }))} autoCapitalize="none" />
        <Text style={[st.lbl, { color: colors.textSecondary }]}>Which team</Text>
        <ChipRow options={TEAMS.map(t => ({ key: t.key, label: t.label }))} value={draft.team} onChange={k => setDraft(d => ({ ...d, team: k }))} />
        <Text style={[st.lbl, { color: colors.textSecondary }]}>Skills you used</Text>
        <View style={st.sk}>
          {skillList.map(k => {
            const on = draft.skills.includes(k)
            return (
              <TouchableOpacity key={k} onPress={() => toggle(k)} accessibilityRole="button" accessibilityState={{ selected: on }}
                style={[st.chip, on ? { backgroundColor: colors.accentBg, borderColor: colors.accentBg } : { borderColor: colors.border }]}>
                <Text style={{ fontFamily: fonts.sansMedium, fontSize: 12.5, color: on ? colors.accentFg : colors.textPrimary }}>{k}</Text>
              </TouchableOpacity>
            )
          })}
        </View>
        <Btn label="Save" onPress={save} disabled={!draft.title.trim()} style={{ marginTop: 16 }} />
      </FormSheet>

      <FormSheet visible={!!cv} onClose={() => setCv(null)} title="Your CV summary">
        <Body secondary>Edit it before you paste. Keep it true and short.</Body>
        <View style={[st.cv, { borderColor: colors.border, backgroundColor: colors.background }]}><Text style={{ fontFamily: fonts.sans, fontSize: 14, lineHeight: 21, color: colors.textPrimary }} selectable>{cv}</Text></View>
        <Btn label="Copy" Icon={Copy} onPress={() => copy(cv)} />
      </FormSheet>
    </ToolScreen>
  )
}

const st = StyleSheet.create({
  t: { fontFamily: fonts.sansSemiBold, fontSize: 14, marginBottom: 8 },
  skillRow: { flexDirection: 'row', alignItems: 'center', gap: 10, marginTop: 8 },
  skillName: { width: 120, fontFamily: fonts.sansMedium, fontSize: 12.5 },
  skillBar: { flex: 1, height: 8, borderRadius: 4, overflow: 'hidden' },
  skillN: { width: 18, textAlign: 'right', fontFamily: fonts.sansMedium, fontSize: 12.5 },
  title: { fontFamily: fonts.serif, fontSize: 19, marginTop: 8 },
  sk: { flexDirection: 'row', flexWrap: 'wrap', gap: 6, marginTop: 10 },
  actions: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginTop: 12 },
  act: { fontFamily: fonts.sansSemiBold, fontSize: 13 },
  lbl: { fontFamily: fonts.sansSemiBold, fontSize: 12, letterSpacing: 0.4, marginTop: 14, marginBottom: 8 },
  chip: { paddingHorizontal: 11, paddingVertical: 7, borderRadius: 16, borderWidth: 1 },
  cv: { borderRadius: 12, borderWidth: 1, padding: 14, marginVertical: 12 },
})
