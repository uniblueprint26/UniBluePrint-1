import { useMemo, useState } from 'react'
import { View, Text, StyleSheet, TouchableOpacity, Alert } from 'react-native'
import { Plus, Clock, Trash2 } from 'lucide-react-native'
import { ToolScreen, Card, Body, Btn, Field, FormSheet } from '../../components/explore/ToolBits'
import { Pill, ChipRow, Empty, Section, SampleBanner, useHubData } from '../../components/hub/HubBits'
import { Donut, BarChart, StatTile, CHART } from '../../components/hub/Charts'
import { addTask, patchTask, removeTask, logHours } from '../../lib/hubStore'
import { weekKey, weekStart, addDays, dayKey, taskStats, hoursByDay, sum, shortDate } from '../../lib/hubStats'
import { STATUSES, LABELS } from '../../constants/placementCurriculum'
import { useTheme } from '../../context/ThemeContext'
import { fonts } from '../../constants/theme'

const LABEL_OPTS = Object.entries(LABELS).map(([k, v]) => ({ key: k, label: v.label }))
const TONE = { todo: '#6B7A90', doing: '#4A8FE0', blocked: '#D2833A', done: '#22A55B' }

export default function HubSprintScreen({ navigation }) {
  const { colors } = useTheme()
  const { s, sample } = useHubData()
  const [offset, setOffset] = useState(0) // weeks back
  const [adding, setAdding] = useState(false)
  const [open, setOpen] = useState(null)
  const [draft, setDraft] = useState({ title: '', hours: '2', projectId: '', label: 'free_roam', signedOff: '' })
  const wkDate = addDays(weekStart(), -7 * offset)
  const wk = dayKey(wkDate)
  const tasks = useMemo(() => s.tasks.filter(t => t.week === wk), [s.tasks, wk])
  const stats = taskStats(tasks)
  const day = hoursByDay(s.logs, wkDate)
  const logged = sum(day.map(d => d.value))
  const factor = s.settings.extraTime ? 1.25 : 1
  const task = s.tasks.find(t => t.id === open)
  const projName = id => s.projects.find(p => p.id === id)?.title

  function save() {
    if (!draft.title.trim()) return
    addTask({ title: draft.title.trim(), hours: Number(draft.hours) || 1, projectId: draft.projectId || undefined, label: draft.label, signedOff: draft.signedOff.trim(), week: weekKey(wkDate) })
    setDraft({ title: '', hours: '2', projectId: '', label: 'free_roam', signedOff: '' })
    setAdding(false)
  }
  const del = t => Alert.alert('Delete this task?', undefined, [{ text: 'Keep it' }, { text: 'Delete', style: 'destructive', onPress: () => { removeTask(t.id); setOpen(null) } }])

  return (
    <ToolScreen navigation={navigation} title="Sprint" subtitle={`Week of ${shortDate(wkDate)}${offset === 0 ? '' : ''}`}>
      <SampleBanner sample={sample} />
      <ChipRow options={[{ key: '0', label: 'This week' }, { key: '1', label: 'Last week' }, { key: '2', label: '2 weeks ago' }]} value={String(offset)} onChange={k => setOffset(Number(k))} />

      <Card style={{ marginTop: 14 }}>
        <View style={{ flexDirection: 'row', alignItems: 'center', gap: 16 }}>
          <Donut value={stats.pct} color={CHART.blue} sub="done" />
          <View style={{ flex: 1 }}>
            <Text style={[st.big, { color: colors.textPrimary }]}>{stats.done} of {stats.total} tasks</Text>
            <Text style={[st.small, { color: colors.textSecondary }]}>{Math.round(stats.estDone * 10) / 10} of {Math.round(stats.est * factor * 10) / 10} planned hours{factor > 1 ? ' (with extra time)' : ''}</Text>
            <Text style={[st.small, { color: colors.textSecondary }]}>{Math.round(logged * 10) / 10} hours logged</Text>
          </View>
        </View>
      </Card>
      <View style={{ flexDirection: 'row', gap: 10, marginTop: 10 }}>
        {STATUSES.map(x => <StatTile key={x.key} value={stats[x.key]} label={x.label} color={TONE[x.key]} />)}
      </View>
      <Card style={{ marginTop: 10 }}>
        <Text style={[st.chartTitle, { color: colors.textPrimary }]}>Hours logged each day</Text>
        <BarChart data={day} unit="h" color={CHART.blue} />
      </Card>

      <Btn label="Add a task" Icon={Plus} onPress={() => setAdding(true)} style={{ marginTop: 16 }} />

      {tasks.length === 0 ? (
        <View style={{ marginTop: 16 }}><Empty title="No tasks this week" body="Add three tasks and size each one in hours. Get them signed off before 9am Monday." /></View>
      ) : STATUSES.map(col => {
        const list = tasks.filter(t => t.status === col.key)
        if (!list.length) return null
        return (
          <Section key={col.key} title={`${col.label}, ${list.length}`}>
            <View style={{ gap: 10 }}>
              {list.map(t => (
                <Card key={t.id}>
                  <TouchableOpacity onPress={() => setOpen(t.id)} activeOpacity={0.8} accessibilityRole="button">
                    <View style={{ flexDirection: 'row', gap: 6, flexWrap: 'wrap' }}>
                      <Pill label={LABELS[t.label]?.label || 'Free roam'} color={t.label === 'time_sensitive' ? '#D2833A' : t.label === 'high_risk' ? '#C45A9B' : colors.textSecondary} />
                      <Pill label={`${Math.round(t.hours * factor * 10) / 10} h`} color={colors.textSecondary} />
                    </View>
                    <Text style={[st.title, { color: colors.textPrimary }, t.status === 'done' && { textDecorationLine: 'line-through', opacity: 0.6 }]}>{t.title}</Text>
                    {!!projName(t.projectId) && <Text style={[st.small, { color: colors.textSecondary }]}>{projName(t.projectId)}</Text>}
                    {!!t.signedOff && <Text style={[st.small, { color: colors.textSecondary }]}>Signed off by {t.signedOff}</Text>}
                  </TouchableOpacity>
                  <View style={st.moves}>
                    {STATUSES.filter(x => x.key !== t.status).map(x => (
                      <TouchableOpacity key={x.key} onPress={() => patchTask(t.id, { status: x.key })} style={[st.move, { borderColor: colors.border }]} accessibilityRole="button" accessibilityLabel={`Move to ${x.label}`}>
                        <Text style={{ fontFamily: fonts.sansMedium, fontSize: 12, color: colors.textPrimary }}>{x.label}</Text>
                      </TouchableOpacity>
                    ))}
                    <TouchableOpacity onPress={() => logHours(t.id, 1)} style={[st.move, { borderColor: colors.border, flexDirection: 'row', gap: 4, alignItems: 'center' }]} accessibilityRole="button" accessibilityLabel="Log one hour">
                      <Clock size={12} color={colors.textPrimary} strokeWidth={2} />
                      <Text style={{ fontFamily: fonts.sansMedium, fontSize: 12, color: colors.textPrimary }}>+1 h</Text>
                    </TouchableOpacity>
                  </View>
                </Card>
              ))}
            </View>
          </Section>
        )
      })}

      <FormSheet visible={adding} onClose={() => setAdding(false)} title="Add a task">
        <Field label="What is the task" value={draft.title} onChangeText={v => setDraft(d => ({ ...d, title: v }))} placeholder="One clear thing you can finish" />
        <Field label="Hours" value={draft.hours} onChangeText={v => setDraft(d => ({ ...d, hours: v.replace(/[^0-9.]/g, '') }))} keyboardType="decimal-pad" hint={s.settings.extraTime ? 'Your extra time is added on top when it shows.' : 'If it is over six hours, split it.'} />
        <Text style={[st.lbl, { color: colors.textSecondary }]}>Label</Text>
        <ChipRow options={LABEL_OPTS} value={draft.label} onChange={k => setDraft(d => ({ ...d, label: k }))} />
        {s.projects.length > 0 && (
          <>
            <Text style={[st.lbl, { color: colors.textSecondary }]}>For which project</Text>
            <ChipRow options={s.projects.filter(p => p.status !== 'done').map(p => ({ key: p.id, label: p.title.length > 24 ? `${p.title.slice(0, 22)}...` : p.title }))} value={draft.projectId} onChange={k => setDraft(d => ({ ...d, projectId: d.projectId === k ? '' : k }))} />
          </>
        )}
        <Field label="Signed off by" value={draft.signedOff} onChangeText={v => setDraft(d => ({ ...d, signedOff: v }))} placeholder="Desmond or your team leader" style={{ marginTop: 14 }} />
        <Btn label="Add task" onPress={save} disabled={!draft.title.trim()} style={{ marginTop: 8 }} />
      </FormSheet>

      <FormSheet visible={!!task} onClose={() => setOpen(null)} title={task?.title || ''}>
        {!!task && (
          <>
            <Field label="Hours" value={String(task.hours)} onChangeText={v => patchTask(task.id, { hours: Number(v.replace(/[^0-9.]/g, '')) || 0 })} keyboardType="decimal-pad" />
            <Field label="Signed off by" value={task.signedOff || ''} onChangeText={v => patchTask(task.id, { signedOff: v })} />
            <Text style={[st.lbl, { color: colors.textSecondary }]}>Label</Text>
            <ChipRow options={LABEL_OPTS} value={task.label} onChange={k => patchTask(task.id, { label: k })} />
            <Text style={[st.small, { color: colors.textSecondary, marginTop: 12 }]}>{LABELS[task.label]?.note}</Text>
            <Btn label="Hand this to my buddy" kind="secondary" onPress={() => { setOpen(null); navigation.navigate('HubBuddy', { handover: task.title }) }} style={{ marginTop: 14 }} />
            <Btn label="Delete task" kind="ghost" onPress={() => del(task)} Icon={Trash2} style={{ marginTop: 4 }} />
          </>
        )}
      </FormSheet>
    </ToolScreen>
  )
}

const st = StyleSheet.create({
  big: { fontFamily: fonts.serif, fontSize: 22 },
  small: { fontFamily: fonts.sans, fontSize: 12.5, marginTop: 3, lineHeight: 17 },
  chartTitle: { fontFamily: fonts.sansSemiBold, fontSize: 14, marginBottom: 8 },
  title: { fontFamily: fonts.sansSemiBold, fontSize: 16, marginTop: 8 },
  moves: { flexDirection: 'row', flexWrap: 'wrap', gap: 6, marginTop: 12 },
  move: { paddingHorizontal: 11, paddingVertical: 7, borderRadius: 12, borderWidth: 1 },
  lbl: { fontFamily: fonts.sansSemiBold, fontSize: 12, letterSpacing: 0.4, marginTop: 14, marginBottom: 8 },
})
