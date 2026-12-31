import { useEffect, useMemo, useState } from 'react'
import { View, Text, StyleSheet, TouchableOpacity, Alert } from 'react-native'
import { Plus } from 'lucide-react-native'
import { ToolScreen, Card, Body, Btn, Field, FormSheet, Eyebrow } from '../../components/explore/ToolBits'
import Press from '../../components/ui/Press'
import { Pill, ChipRow, Empty, SampleBanner, useHubData } from '../../components/hub/HubBits'
import { Meter, CHART } from '../../components/hub/Charts'
import { addProject, patchProject, removeProject, startIdea, setProfile, addTask, fetchTeam, isSample, sampleTeam } from '../../lib/hubStore'
import { projectProgress, twoProjectCheck } from '../../lib/hubStats'
import { PROJECT_IDEAS } from '../../constants/placementIdeas'
import { UNITS, projectsForSeat, seatLabel } from '../../constants/placementSquadProjects'
import { libraryModule } from '../../constants/placementLibrary'
import { TEAMS, teamOf, LABELS } from '../../constants/placementCurriculum'
import { useTheme } from '../../context/ThemeContext'
import { fonts } from '../../constants/theme'

const KINDS = [{ key: 'comfort', label: 'Comfort skills' }, { key: 'stretch', label: 'Skills to build' }, { key: 'addon', label: 'Add-on' }]
const KIND_LABEL = { comfort: 'Comfort', stretch: 'Stretch', addon: 'Add-on' }
const STATUS = [{ key: 'planned', label: 'Planned' }, { key: 'doing', label: 'Doing' }, { key: 'review', label: 'In review' }, { key: 'done', label: 'Done' }]
const LABEL_OPTS = Object.entries(LABELS).map(([k, v]) => ({ key: k, label: v.label }))

export default function HubProjectsScreen({ navigation }) {
  const { colors } = useTheme()
  const { s, sample, team } = useHubData()
  const [tab, setTab] = useState('mine')
  const [open, setOpen] = useState(null)       // project id being edited
  const [adding, setAdding] = useState(false)
  const [draft, setDraft] = useState({ title: '', brief: '', kind: 'comfort', label: 'free_roam', estHours: '' })
  const [filter, setFilter] = useState(team || 'all')
  const [pick, setPick] = useState(null)       // idea being started
  const [others, setOthers] = useState({ rows: null, missing: false })
  const two = twoProjectCheck(s.projects)
  const project = s.projects.find(p => p.id === open)
  const seat = s.profile.seat || ''
  const [unit, setUnit] = useState(null)
  const startedIds = new Set(s.projects.map(p => p.ideaId).filter(Boolean))

  useEffect(() => {
    if (tab !== 'team') return
    let off = false
    if (isSample() || sample) { setOthers({ rows: sampleTeam(), missing: false }); return }
    fetchTeam().then(r => { if (!off) setOthers({ rows: r.rows, missing: r.missing }) })
    return () => { off = true }
  }, [tab, sample])

  const ideas = useMemo(() => {
    const taken = new Set(s.projects.map(p => p.ideaId).filter(Boolean))
    return PROJECT_IDEAS.filter(i => !taken.has(i.id) && (filter === 'all' || i.pod === filter))
  }, [s.projects, filter])

  const live = useMemo(() => {
    const rows = []
    for (const m of others.rows || []) {
      for (const p of (m.data?.projects || [])) {
        if (p.status === 'done' || p.status === 'planned') continue
        if (!p.shared && !sample) continue
        rows.push({ ...p, owner: m.name || 'Student', ownerTeam: m.team, progress: projectProgress(p, m.data.tasks || []) })
      }
    }
    return rows
  }, [others, sample])

  function save() {
    if (!draft.title.trim()) return
    addProject({ ...draft, title: draft.title.trim(), brief: draft.brief.trim(), estHours: Number(draft.estHours) || 0, status: 'doing' })
    setDraft({ title: '', brief: '', kind: 'comfort', label: 'free_roam', estHours: '' })
    setAdding(false)
  }
  const confirmDelete = p => Alert.alert('Delete this project?', 'Its tasks go too.', [{ text: 'Keep it' }, { text: 'Delete', style: 'destructive', onPress: () => { removeProject(p.id); setOpen(null) } }])

  return (
    <ToolScreen navigation={navigation} title="Projects" subtitle="Two projects each, plus add-ons">
      <SampleBanner sample={sample} />
      <ChipRow options={[{ key: 'mine', label: 'Mine' }, ...(team === 'tech' ? [{ key: 'set', label: 'Set for me' }] : []), { key: 'ideas', label: `Ideas (${PROJECT_IDEAS.length})` }, { key: 'team', label: 'In progress' }]} value={tab} onChange={setTab} />

      {tab === 'mine' && (
        <View style={{ marginTop: 16 }}>
          {!two.ok && (
            <Card style={{ marginBottom: 12 }}>
              <Eyebrow>Your two projects</Eyebrow>
              <Body secondary style={{ marginTop: 6 }}>
                {!two.comfort && !two.stretch ? 'Start with one in skills you are comfortable with and one in a skill you want to build.' : !two.comfort ? 'You have a stretch project. Add one in skills you are comfortable with.' : 'You have a comfort project. Add one in a skill you want to build.'}
              </Body>
              <Btn label="Browse ideas" kind="secondary" onPress={() => setTab('ideas')} style={{ marginTop: 12 }} />
            </Card>
          )}
          {s.projects.length === 0 ? <Empty title="No projects yet" body="Pick one from the ideas, or add your own." actionLabel="Browse ideas" onAction={() => setTab('ideas')} /> : (
            <View style={{ gap: 10 }}>
              {s.projects.map(p => {
                const pct = projectProgress(p, s.tasks)
                const t = teamOf(p.team)
                return (
                  <Press key={p.id} onPress={() => setOpen(p.id)}>
                    <Card>
                      <View style={st.pills}>
                        <Pill label={KIND_LABEL[p.kind] || 'Project'} color={colors.textPrimary} />
                        <Pill label={LABELS[p.label]?.label || 'Free roam'} color={p.label === 'time_sensitive' ? '#D2833A' : p.label === 'high_risk' ? '#C45A9B' : colors.textSecondary} />
                        {!!p.team && <Pill label={t.label} color={t.color} />}
                      </View>
                      <Text style={[st.title, { color: colors.textPrimary }]}>{p.title}</Text>
                      <View style={st.metaRow}>
                        <Text style={[st.meta, { color: colors.textSecondary }]}>{STATUS.find(x => x.key === p.status)?.label || 'Doing'}</Text>
                        <Text style={[st.meta, { color: colors.textSecondary }]}>{pct}%</Text>
                      </View>
                      <Meter value={pct} color={p.status === 'done' ? colors.success : CHART.blue} style={{ marginTop: 6 }} />
                    </Card>
                  </Press>
                )
              })}
            </View>
          )}
          <Btn label="Add my own project" Icon={Plus} kind="secondary" onPress={() => setAdding(true)} style={{ marginTop: 14 }} />
        </View>
      )}

      {tab === 'set' && (
        <View style={{ marginTop: 16 }}>
          {!seat ? (
            <Card>
              <Eyebrow>Your seat</Eyebrow>
              <Body secondary style={{ marginTop: 6, marginBottom: 12 }}>Pick your unit, then your side. Both are in your offer email. If you are not sure, ask your lead.</Body>
              <ChipRow options={UNITS.map(u => ({ key: u.key, label: u.label }))} value={unit} onChange={setUnit} />
              {!!unit && (
                <>
                  <Body secondary style={{ marginTop: 14, marginBottom: 10 }}>{UNITS.find(u => u.key === unit).what}.</Body>
                  <ChipRow options={UNITS.find(u => u.key === unit).sides.map(x => ({ key: x, label: `${x.toUpperCase()} side` }))} value={null} onChange={x => setProfile({ seat: `${unit}-${x}` })} />
                </>
              )}
            </Card>
          ) : (
            <>
              <Body secondary style={{ marginBottom: 10 }}>{seatLabel(seat)}. These were picked for you. Tap a skill to open its module.</Body>
              <View style={{ gap: 10 }}>
                {projectsForSeat(seat).map(p => (
                  <Card key={p.id}>
                    <View style={st.pills}><Pill label={p.kind} color={colors.textPrimary} /></View>
                    <Text style={[st.title, { color: colors.textPrimary }]}>{p.title}</Text>
                    {!!p.brief && <Body secondary style={{ marginTop: 4 }}>{p.brief}</Body>}
                    <View style={[st.pills, { marginTop: 10 }]}>
                      {p.skills.map(id => (
                        <TouchableOpacity key={id} hitSlop={8} accessibilityRole="button" accessibilityLabel={`Open ${libraryModule(id).title}`} onPress={() => navigation.navigate('HubLibrary', { module: id })}>
                          <Pill label={libraryModule(id).title} color={CHART.blue} />
                        </TouchableOpacity>
                      ))}
                    </View>
                    {startedIds.has(p.id) ? <Body secondary style={{ marginTop: 12 }}>Added to Mine</Body> : (
                      <Btn label="Start this" kind="secondary" onPress={() => setPick({ id: p.id, title: p.title, brief: p.brief, pod: 'tech', label: 'free_roam' })} style={{ marginTop: 12 }} />
                    )}
                  </Card>
                ))}
              </View>
              <Btn label="Change my seat" kind="ghost" onPress={() => { setUnit(null); setProfile({ seat: '' }) }} style={{ marginTop: 10 }} />
            </>
          )}
        </View>
      )}

      {tab === 'ideas' && (
        <View style={{ marginTop: 16 }}>
          <Body secondary style={{ marginBottom: 10 }}>Each one ends in something we can use and goes into your evidence bank.</Body>
          <ChipRow options={[{ key: 'all', label: 'All' }, ...TEAMS.map(t => ({ key: t.key, label: t.label })), { key: 'across', label: 'Across teams' }]} value={filter} onChange={setFilter} />
          <View style={{ gap: 10, marginTop: 14 }}>
            {ideas.map(i => {
              const t = teamOf(i.pod)
              return (
                <Card key={i.id}>
                  <View style={st.pills}>
                    <Pill label={t.label} color={t.color} />
                    <Pill label={LABELS[i.label].label} color={i.label === 'time_sensitive' ? '#D2833A' : i.label === 'high_risk' ? '#C45A9B' : colors.textSecondary} />
                  </View>
                  <Text style={[st.title, { color: colors.textPrimary }]}>{i.title}</Text>
                  <Body secondary style={{ marginTop: 4 }}>{i.brief}</Body>
                  <Btn label="Start this" kind="secondary" onPress={() => setPick(i)} style={{ marginTop: 12 }} />
                </Card>
              )
            })}
            {ideas.length === 0 && <Empty title="You have started every idea here" body="Try another team to stretch yourself." />}
          </View>
        </View>
      )}

      {tab === 'team' && (
        <View style={{ marginTop: 16 }}>
          <Body secondary style={{ marginBottom: 10 }}>What everyone is building right now. Shared projects only. See what others are doing and ask them about it.</Body>
          {others.rows === null ? <Body secondary>Loading</Body> : others.missing ? <Empty title="Switching on soon" body="Shared projects show here once the team space is on." /> : live.length === 0 ? <Empty title="Nothing shared yet" body="Mark a project as shared to show it here." /> : (
            <View style={{ gap: 10 }}>
              {live.map((p, i) => {
                const t = teamOf(p.team || p.ownerTeam)
                return (
                  <Card key={i}>
                    <View style={st.pills}><Pill label={t.label} color={t.color} /><Pill label={KIND_LABEL[p.kind] || 'Project'} color={colors.textSecondary} /></View>
                    <Text style={[st.title, { color: colors.textPrimary }]}>{p.title}</Text>
                    <Text style={[st.meta, { color: colors.textSecondary, marginTop: 4 }]}>{p.owner}, {p.progress}% done</Text>
                    <Meter value={p.progress} color={t.color} style={{ marginTop: 8 }} />
                  </Card>
                )
              })}
            </View>
          )}
        </View>
      )}

      <FormSheet visible={!!pick} onClose={() => setPick(null)} title={pick?.title || ''}>
        <Body secondary>{pick?.brief}</Body>
        <Body style={{ marginTop: 14, marginBottom: 8 }}>Which one is this for you?</Body>
        <Btn label="Skills I am comfortable with" onPress={() => { startIdea(pick, 'comfort'); setPick(null); setTab('mine') }} />
        <Btn label="A skill I want to build" kind="secondary" onPress={() => { startIdea(pick, 'stretch'); setPick(null); setTab('mine') }} style={{ marginTop: 8 }} />
        <Btn label="An add-on" kind="ghost" onPress={() => { startIdea(pick, 'addon'); setPick(null); setTab('mine') }} style={{ marginTop: 4 }} />
      </FormSheet>

      <FormSheet visible={adding} onClose={() => setAdding(false)} title="Add a project">
        <Field label="Name" value={draft.title} onChangeText={v => setDraft(d => ({ ...d, title: v }))} placeholder="What are you making?" />
        <Field label="In one line" value={draft.brief} onChangeText={v => setDraft(d => ({ ...d, brief: v }))} multiline />
        <Text style={[st.lbl, { color: colors.textSecondary }]}>Which kind</Text>
        <ChipRow options={KINDS} value={draft.kind} onChange={k => setDraft(d => ({ ...d, kind: k }))} />
        <Text style={[st.lbl, { color: colors.textSecondary }]}>Label</Text>
        <ChipRow options={LABEL_OPTS} value={draft.label} onChange={k => setDraft(d => ({ ...d, label: k }))} />
        <Field label="Hours you expect" value={draft.estHours} onChangeText={v => setDraft(d => ({ ...d, estHours: v.replace(/[^0-9]/g, '') }))} keyboardType="number-pad" style={{ marginTop: 12 }} />
        <Btn label="Add project" onPress={save} disabled={!draft.title.trim()} style={{ marginTop: 8 }} />
      </FormSheet>

      <FormSheet visible={!!project} onClose={() => setOpen(null)} title={project?.title || ''}>
        {!!project && (
          <>
            {!!project.brief && <Body secondary>{s.settings.plain ? project.brief.split('. ')[0].replace(/\.$/, '') + '.' : project.brief}</Body>}
            <Text style={[st.lbl, { color: colors.textSecondary }]}>Where it is</Text>
            <ChipRow options={STATUS} value={project.status} onChange={k => patchProject(project.id, { status: k })} />
            <Text style={[st.lbl, { color: colors.textSecondary }]}>Which kind</Text>
            <ChipRow options={KINDS} value={project.kind} onChange={k => patchProject(project.id, { kind: k })} />
            <TouchableOpacity style={st.shareRow} onPress={() => patchProject(project.id, { shared: !project.shared })} accessibilityRole="switch" accessibilityState={{ checked: !!project.shared }}>
              <View style={[st.box, { borderColor: colors.border }, project.shared && { backgroundColor: colors.accentBg, borderColor: colors.accentBg }]} />
              <Text style={{ fontFamily: fonts.sans, fontSize: 14, color: colors.textPrimary, flex: 1 }}>Show this to my buddy and the team</Text>
            </TouchableOpacity>
            <Btn label="Add a task for it" kind="secondary" onPress={() => { addTask({ projectId: project.id, title: 'First step', hours: 1 }); setOpen(null); navigation.navigate('HubSprint') }} style={{ marginTop: 8 }} />
            <Btn label="Delete project" kind="ghost" onPress={() => confirmDelete(project)} style={{ marginTop: 4 }} />
          </>
        )}
      </FormSheet>
    </ToolScreen>
  )
}

const st = StyleSheet.create({
  pills: { flexDirection: 'row', flexWrap: 'wrap', gap: 6 },
  title: { fontFamily: fonts.serif, fontSize: 20, lineHeight: 25, marginTop: 8 },
  metaRow: { flexDirection: 'row', justifyContent: 'space-between', marginTop: 8 },
  meta: { fontFamily: fonts.sansMedium, fontSize: 12.5 },
  lbl: { fontFamily: fonts.sansSemiBold, fontSize: 12, letterSpacing: 0.4, marginTop: 14, marginBottom: 8 },
  shareRow: { flexDirection: 'row', alignItems: 'center', gap: 10, marginTop: 16 },
  box: { width: 22, height: 22, borderRadius: 8, borderWidth: 1.5 },
})
