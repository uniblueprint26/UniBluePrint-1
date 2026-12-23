import { useCallback, useEffect, useMemo, useState } from 'react'
import { ActivityIndicator, RefreshControl, ScrollView, StyleSheet, Text, TextInput, TouchableOpacity, View } from 'react-native'
import { AlertCircle, ArrowRightLeft, Check, ChevronDown, ChevronUp, KeyRound, ListChecks, Plus, Send, Target, Trophy, TrendingUp, Users, X } from 'lucide-react-native'
import ScreenHeader from '../ui/ScreenHeader'
import { fonts, radius, shadows, smooth, spacing } from '../../constants/theme'
import { useTheme } from '../../context/ThemeContext'
import { useAuth } from '../../context/AuthContext'
import { supabase } from '../../lib/supabase'
import {
  getActiveStudioGreeting, getTeamTasks, getTeamRoster, createTeamTask, setTeamTaskStatus,
  listStudioRequests, createStudioRequest, approveStudioRequest, denyStudioRequest,
  getIsTeamLead, listStudioGoals, createStudioGoal, updateStudioGoal,
  getTaskDueDateDensity, getTeamActivityHeatmap,
} from '../../lib/studioMetrics'
import { getQuotePool } from '../../constants/hub/quotes'
import { buildComparisonCopy } from '../../constants/hub/comparisonCopy'
import { GENERAL_FAQS, getFaqPool } from '../../constants/hub/faqs'

// The phone version of the website's Studio dashboards. Same sections, same
// order, same real data. Layout is one column with two-up stat tiles.

export const HUB_ACCENTS = {
  finance: '#A21CAF', founder: '#2F5D9B', operations: '#2563EB', legal: '#0F766E', tech: '#EA580C',
  outreach: '#DB2777', marketing: '#4F46E5', co_director: '#475569', handler: '#B45309',
}
export const HUB_LABELS = {
  finance: 'Finance', legal: 'Legal', tech: 'Tech', outreach: 'Outreach',
  marketing: 'Marketing', handler: 'Campus Handler', operations: 'Operations',
  co_director: 'Co-Director', founder: 'Founder',
}

export function fmt(n) { return n === null || n === undefined || Number.isNaN(n) ? '-' : Number(n).toLocaleString('en-IE') }
export function fmtEuro(cents) { return cents === null || cents === undefined ? '-' : `\u20AC${(Number(cents) / 100).toLocaleString('en-IE', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}` }
export function fmtDate(d) { return d ? new Date(d).toLocaleDateString('en-IE', { day: 'numeric', month: 'short', year: 'numeric' }) : '-' }
export function fmtShort(d) { return d ? new Date(d).toLocaleDateString('en-IE', { day: 'numeric', month: 'short' }) : null }
export function todayISO() { const d = new Date(); d.setMinutes(d.getMinutes() - d.getTimezoneOffset()); return d.toISOString().slice(0, 10) }
export function isZeroish(v) {
  if (v === null || v === undefined) return true
  if (typeof v === 'number') return v === 0
  const s = String(v).trim()
  return s === '-' || s === '' || /^[^\d]*0(?:[.,]0+)?[^\d]*$/.test(s)
}
function tint(hex, a) {
  if (typeof hex !== 'string' || !/^#[0-9a-f]{6}$/i.test(hex)) return hex
  const n = parseInt(hex.slice(1), 16)
  return `rgba(${(n >> 16) & 255},${(n >> 8) & 255},${n & 255},${a})`
}

export function useStatus() {
  const { colors } = useTheme()
  return { green: colors.success, yellow: colors.warning, red: colors.destructive, grey: colors.textSecondary }
}

// ── Shell ────────────────────────────────────────────────────────────────
export function HubScreen({ hubKey, title, subtitle, accent, navigation, error, loading, onRefresh, glance, children }) {
  const { colors } = useTheme()
  const [refreshing, setRefreshing] = useState(false)
  async function refresh() {
    if (!onRefresh) return
    setRefreshing(true)
    try { await onRefresh() } finally { setRefreshing(false) }
  }
  return (
    <View style={{ flex: 1, backgroundColor: colors.background }}>
      <ScreenHeader
        title={title}
        subtitle={subtitle}
        onBack={() => navigation.goBack()}
        backLabel="Home"
        titleStyle={{ fontFamily: fonts.serif, fontSize: 28 }}
      />
      <ScrollView
        style={{ flex: 1 }}
        contentContainerStyle={{ padding: spacing.md, paddingBottom: 96, gap: 16 }}
        automaticallyAdjustKeyboardInsets
        keyboardShouldPersistTaps="handled"
        refreshControl={onRefresh ? <RefreshControl refreshing={refreshing} onRefresh={refresh} tintColor={colors.textSecondary} /> : undefined}
      >
        <Greeting hubKey={hubKey} accent={accent} />
        {glance}
        {!!error && (
          <View style={[s.errorBox, { backgroundColor: colors.errorBg, borderColor: colors.destructive }]}>
            <AlertCircle size={15} color={colors.destructive} />
            <Text style={[s.errorText, { color: colors.errorText }]}>{error}</Text>
          </View>
        )}
        {loading && <ActivityIndicator color={accent} style={{ marginVertical: 8 }} />}
        {children}
      </ScrollView>
    </View>
  )
}

// ── Greeting ─────────────────────────────────────────────────────────────
export function Greeting({ hubKey, accent }) {
  const { colors } = useTheme()
  const { user } = useAuth()
  const [msg, setMsg] = useState({ message: null, source: 'quote' })
  const [roleTitle, setRoleTitle] = useState('')
  useEffect(() => {
    if (!user?.id) return
    let off = false
    supabase.from('user_roles').select('role, role_title').eq('user_id', user.id).then(({ data, error }) => {
      if (off || error) return
      const rows = (data || []).filter(r => r.role_title)
      setRoleTitle((rows.find(r => r.role === hubKey) || rows[0])?.role_title || '')
    })
    return () => { off = true }
  }, [user?.id, hubKey])
  useEffect(() => {
    let off = false
    getActiveStudioGreeting(hubKey)
      .then(res => { if (!off) setMsg(res?.value?.message ? { message: res.value.message, source: res.value.source } : { message: getQuotePool(hubKey)[0], source: 'quote' }) })
      .catch(() => { if (!off) setMsg({ message: getQuotePool(hubKey)[0], source: 'quote' }) })
    return () => { off = true }
  }, [hubKey])
  return (
    <View style={[s.greet, { backgroundColor: tint(accent, 0.1), borderColor: tint(accent, 0.28) }, smooth]}>
      <View style={[s.greetIcon, { backgroundColor: accent }]}><Text style={s.greetQuote}>{'\u201C'}</Text></View>
      <View style={{ flex: 1 }}>
        <Text style={[s.eyebrow, { color: accent, marginBottom: 4 }]}>
          {(msg.source === 'user' ? 'A note for you' : msg.source === 'team' ? 'From the team' : 'Welcome back') + (roleTitle ? ` \u00B7 ${roleTitle}` : '')}
        </Text>
        <Text style={[s.greetText, { color: colors.textPrimary }]}>{msg.message || ' '}</Text>
      </View>
    </View>
  )
}

// ── Surfaces ─────────────────────────────────────────────────────────────
export function Panel({ children, style }) {
  const { colors, isDark } = useTheme()
  return (
    <View style={[{ backgroundColor: colors.surface, borderRadius: radius.card, padding: 16, ...smooth }, isDark ? { borderWidth: 1, borderColor: colors.border } : shadows.card, style]}>
      {children}
    </View>
  )
}

export function SectionTitle({ eyebrow, title, caption }) {
  const { colors } = useTheme()
  return (
    <View style={{ marginBottom: 12 }}>
      {!!eyebrow && <Text style={[s.eyebrow, { color: colors.textSecondary }]}>{eyebrow}</Text>}
      <Text accessibilityRole="header" style={[s.sectionTitle, { color: colors.textPrimary }]}>{title}</Text>
      {!!caption && <Text style={[s.caption, { color: colors.textSecondary }]}>{caption}</Text>}
    </View>
  )
}

export function Note({ children, icon: Icon }) {
  const { colors } = useTheme()
  return (
    <View style={[s.note, { borderColor: colors.border }]}>
      {!!Icon && <Icon size={13} color={colors.textSecondary} />}
      <Text style={[s.noteText, { color: colors.textSecondary }]}>{children}</Text>
    </View>
  )
}

export function Dot({ status, size = 8 }) {
  const st = useStatus()
  return <View style={{ width: size, height: size, borderRadius: size / 2, backgroundColor: st[status] || st.grey }} />
}

// ── Numbers ──────────────────────────────────────────────────────────────
export function Glance({ items, accent }) {
  const { colors } = useTheme()
  const st = useStatus()
  return (
    <View style={[s.glance, { backgroundColor: tint(accent, 0.06), borderColor: tint(accent, 0.22) }, smooth]}>
      {items.map((it, i) => (
        <View key={it.key || it.label} style={[s.glanceItem, i > 0 && { borderLeftWidth: 1, borderLeftColor: colors.border, paddingLeft: 12 }]}>
          <View style={{ flexDirection: 'row', alignItems: 'center', gap: 5, marginBottom: 4 }}>
            {!!it.health && <Dot status={it.health === 'critical' ? 'red' : it.health === 'warn' ? 'yellow' : 'green'} size={7} />}
            <Text style={[s.glanceLabel, { color: colors.textSecondary }]} numberOfLines={2}>{it.label}</Text>
          </View>
          <Text style={[s.glanceValue, { color: isZeroish(it.value) ? colors.textSecondary : accent }]} numberOfLines={1} adjustsFontSizeToFit>{it.value}</Text>
          {!!it.sub && <Text style={[s.small, { color: colors.textSecondary }]} numberOfLines={2}>{it.sub}</Text>}
        </View>
      ))}
    </View>
  )
}

export function Stats({ cells, columns = 2 }) {
  const { colors } = useTheme()
  const gap = 10
  return (
    <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap }}>
      {cells.map(c => {
        const zero = isZeroish(c.value)
        const tone = c.accent || colors.textPrimary
        const Icon = c.icon
        return (
          <View key={c.key || c.label} style={[s.cell, { backgroundColor: colors.surfaceAlt, borderColor: colors.border, flexBasis: columns === 1 ? '100%' : columns === 3 ? '31%' : '47.5%', flexGrow: 1 }, smooth]}>
            <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8 }}>
              {!!Icon && (
                <View style={[s.cellIcon, { backgroundColor: colors.surface, borderColor: colors.border }]}>
                  <Icon size={14} color={zero ? colors.textSecondary : tone} strokeWidth={2.1} />
                </View>
              )}
              <Text style={[s.cellLabel, { color: colors.textSecondary }]} numberOfLines={2}>{c.label}</Text>
            </View>
            <Text style={[s.cellValue, { color: zero ? colors.textSecondary : tone }]} numberOfLines={1} adjustsFontSizeToFit>{c.value}</Text>
            {!!c.sub && <Text style={[s.small, { color: colors.textSecondary }]}>{c.sub}</Text>}
          </View>
        )
      })}
    </View>
  )
}

// Horizontal bars, same as the website's MetricBarChart.
export function Bars({ data = [], accent, format = fmt, empty = 'Nothing recorded yet.' }) {
  const { colors } = useTheme()
  if (!data.length) return <Text style={[s.caption, { color: colors.textSecondary, marginTop: 0 }]}>{empty}</Text>
  const max = Math.max(...data.filter(d => !d.tbd).map(d => d.value || 0), 1)
  return (
    <View style={{ gap: 12 }}>
      {data.map(d => (
        <View key={d.name}>
          <View style={{ flexDirection: 'row', justifyContent: 'space-between', marginBottom: 5, gap: 8 }}>
            <Text style={[s.barName, { color: colors.textPrimary }]} numberOfLines={2}>{d.name}</Text>
            {d.tbd
              ? <Text style={[s.tbd, { color: colors.textSecondary, backgroundColor: colors.surfaceAlt }]}>Not yet tracked</Text>
              : <Text style={[s.barValue, { color: colors.textPrimary }]}>{format(d.value)}</Text>}
          </View>
          {!d.tbd && (
            <View style={[s.barTrack, { backgroundColor: colors.surfaceAlt }]}>
              <View style={{ width: `${Math.max(((d.value || 0) / max) * 100, d.value ? 3 : 0)}%`, height: '100%', backgroundColor: d.color || accent, borderRadius: 4 }} />
            </View>
          )}
        </View>
      ))}
    </View>
  )
}

// Monthly column chart. Simple, real numbers, labelled underneath.
export function Trend({ data = [], accent, empty = 'Not enough real data yet to show a trend.', format = fmt }) {
  const { colors } = useTheme()
  if (data.length < 2) return <Text style={[s.caption, { color: colors.textSecondary, marginTop: 0 }]}>{empty}</Text>
  const max = Math.max(...data.map(d => d.y || 0), 1)
  return (
    <ScrollView horizontal showsHorizontalScrollIndicator={false}>
      <View style={{ flexDirection: 'row', alignItems: 'flex-end', gap: 8, height: 120, paddingTop: 4 }}>
        {data.map((d, i) => (
          <View key={`${d.x}-${i}`} style={{ width: 38, alignItems: 'center', justifyContent: 'flex-end', height: '100%' }}>
            <Text style={[s.small, { color: colors.textPrimary, marginTop: 0, marginBottom: 2 }]}>{format(d.y)}</Text>
            <View style={{ width: 22, height: Math.max(((d.y || 0) / max) * 76, d.y ? 4 : 2), backgroundColor: d.y ? accent : colors.surfaceAlt, borderRadius: 4 }} />
            <Text style={[s.small, { color: colors.textSecondary, marginTop: 4, fontSize: 10 }]} numberOfLines={1}>{d.x}</Text>
          </View>
        ))}
      </View>
    </ScrollView>
  )
}

// Table rows, stacked for a phone. `cols` is [primary, ...secondary].
export function Rows({ rows = [], empty = 'Nothing here yet.', accent }) {
  const { colors } = useTheme()
  if (!rows.length) return <Text style={[s.caption, { color: colors.textSecondary, marginTop: 0 }]}>{empty}</Text>
  return (
    <View style={{ gap: 8 }}>
      {rows.map((r, i) => (
        <View key={r.key || i} style={[s.row, { backgroundColor: colors.surfaceAlt, borderColor: colors.border }, smooth]}>
          <View style={{ flex: 1 }}>
            <Text style={[s.rowTitle, { color: colors.textPrimary }]}>{r.title}</Text>
            {!!r.sub && <Text style={[s.small, { color: colors.textSecondary }]}>{r.sub}</Text>}
            {(r.meta || []).map((m, j) => <Text key={j} style={[s.small, { color: colors.textSecondary }]}>{m}</Text>)}
          </View>
          {r.value !== undefined && <Text style={[s.rowValue, { color: accent || colors.textPrimary }]}>{r.value}</Text>}
          {!!r.right && r.right}
        </View>
      ))}
    </View>
  )
}

export function Callout({ status = 'grey', children }) {
  const { colors } = useTheme()
  const st = useStatus()
  const c = st[status]
  return (
    <View style={[s.callout, { backgroundColor: tint(c, 0.08), borderColor: tint(c, 0.4) }, smooth]}>
      <Dot status={status} size={10} />
      <Text style={[s.calloutText, { color: colors.textPrimary }]}>{children}</Text>
    </View>
  )
}

// ── Inputs ───────────────────────────────────────────────────────────────
export function Field({ label, children }) {
  const { colors } = useTheme()
  return (
    <View style={{ marginBottom: 10 }}>
      <Text style={[s.fieldLabel, { color: colors.textSecondary }]}>{label}</Text>
      {children}
    </View>
  )
}

export function Input(props) {
  const { colors } = useTheme()
  return (
    <TextInput
      placeholderTextColor={colors.textTertiary}
      {...props}
      style={[s.input, { color: colors.textPrimary, backgroundColor: colors.surfaceAlt, borderColor: colors.border }, props.multiline && { height: 72, paddingTop: 10, textAlignVertical: 'top' }, props.style]}
    />
  )
}

export function Chips({ options, value, onChange, accent }) {
  const { colors } = useTheme()
  return (
    <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 6 }}>
      {options.map(o => {
        const on = o.key === value
        return (
          <TouchableOpacity key={o.key} activeOpacity={0.8} onPress={() => onChange(o.key)} accessibilityRole="button" accessibilityState={{ selected: on }}
            style={[s.chip, { backgroundColor: on ? accent : colors.surfaceAlt, borderColor: on ? accent : colors.border }]}>
            <Text style={[s.chipText, { color: on ? '#FFFFFF' : colors.textPrimary }]}>{o.label}</Text>
          </TouchableOpacity>
        )
      })}
    </View>
  )
}

export function Button({ label, onPress, disabled, accent, icon: Icon, busy }) {
  const { colors } = useTheme()
  const off = disabled || busy
  return (
    <TouchableOpacity activeOpacity={0.8} disabled={off} onPress={onPress} accessibilityRole="button"
      style={[s.button, { backgroundColor: off ? colors.surfaceAlt : accent }]}>
      {busy ? <ActivityIndicator size="small" color="#FFFFFF" /> : !!Icon && <Icon size={14} color={off ? colors.textTertiary : '#FFFFFF'} />}
      <Text style={[s.buttonText, { color: off ? colors.textTertiary : '#FFFFFF' }]}>{label}</Text>
    </TouchableOpacity>
  )
}

export function FormPanel({ children }) {
  const { colors } = useTheme()
  return <View style={[s.formPanel, { backgroundColor: colors.surfaceAlt, borderColor: colors.border }, smooth]}>{children}</View>
}

// ── Comparison ───────────────────────────────────────────────────────────
const WINDOWS = [{ key: 'day', label: 'Day' }, { key: 'week', label: 'Week' }, { key: 'month', label: 'Month' }, { key: 'year', label: 'Year' }]

export function Comparison({ entityLabel, value, topValue, lowestValue, lastPeriodValue, unit = '', higherIsBetter = true, window: win, onWindowChange, accent, emptyNote }) {
  const { colors } = useTheme()
  const noun = win === 'day' ? 'today' : win === 'week' ? 'this week' : win === 'month' ? 'this month' : 'this year'
  const copy = buildComparisonCopy({ value, topValue, lowestValue, lastPeriodValue, unit, higherIsBetter, noun, periodLabel: `last ${win}` })
  const rows = [[Trophy, copy.vsTop], [Users, copy.vsLowest], [TrendingUp, copy.vsSelf]]
  return (
    <Panel>
      <Text style={[s.eyebrow, { color: colors.textSecondary }]}>{'What You\u2019ve Got vs What You\u2019re Missing'}</Text>
      <Text style={[s.sectionTitle, { color: colors.textPrimary, marginBottom: 10 }]}>{entityLabel || 'This period'}</Text>
      <Chips options={WINDOWS} value={win} onChange={onWindowChange} accent={accent} />
      {!!emptyNote && <Text style={[s.caption, { color: colors.textSecondary }]}>{emptyNote}</Text>}
      <View style={{ gap: 8, marginTop: 12 }}>
        {rows.map(([Icon, text], i) => (
          <View key={i} style={[s.row, { backgroundColor: colors.surfaceAlt, borderColor: colors.border, alignItems: 'flex-start' }, smooth]}>
            <View style={[s.cellIcon, { backgroundColor: tint(accent, 0.12), borderColor: 'transparent' }]}><Icon size={14} color={accent} /></View>
            <Text style={[s.rowTitle, { color: colors.textPrimary, flex: 1, fontFamily: fonts.sans, lineHeight: 20 }]}>{text}</Text>
          </View>
        ))}
      </View>
    </Panel>
  )
}

// ── Team blocks: tasks, calendar, heatmap, requests, goals, FAQ ──────────
export function useTeamBlock(team) {
  const [tasks, setTasks] = useState([])
  const [members, setMembers] = useState([])
  const [requests, setRequests] = useState([])
  const [isLead, setIsLead] = useState(false)
  const [goals, setGoals] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  const reload = useCallback(async () => {
    setLoading(true)
    try {
      const [t, m, r, l, g] = await Promise.all([
        getTeamTasks(team), getTeamRoster(team), listStudioRequests(team), getIsTeamLead(team), listStudioGoals(team),
      ])
      setTasks(t.value || []); setMembers(m.value || []); setRequests(r.value || []); setIsLead(!!l.value); setGoals(g.value || [])
    } catch (e) { setError(e.message || 'Could not load the team board.') } finally { setLoading(false) }
  }, [team])
  useEffect(() => { reload() }, [reload])

  const guard = (fn, msg) => async (...a) => { try { await fn(...a) } catch (e) { setError(e.message || msg) } }
  const refreshTasks = async () => setTasks((await getTeamTasks(team)).value || [])
  const refreshRequests = async () => setRequests((await listStudioRequests(team)).value || [])
  const refreshGoals = async () => setGoals((await listStudioGoals(team)).value || [])

  return {
    tasks, members, requests, isLead, goals, loading, error, reload,
    addTask: guard(async f => { await createTeamTask(team, f); await refreshTasks() }, 'Could not create that task.'),
    changeTaskStatus: guard(async (id, st) => { await setTeamTaskStatus(id, st); await refreshTasks() }, 'Could not update that task.'),
    createRequest: guard(async f => { await createStudioRequest(f); await refreshRequests() }, 'Could not send that request.'),
    approveRequest: guard(async (id, note, to) => { await approveStudioRequest(id, note, to); await Promise.all([refreshRequests(), refreshTasks()]) }, 'Could not approve that request.'),
    denyRequest: guard(async (id, note) => { await denyStudioRequest(id, note); await refreshRequests() }, 'Could not deny that request.'),
    addGoal: guard(async f => { await createStudioGoal(team, f); await refreshGoals() }, 'Could not set that goal.'),
    updateGoal: guard(async (id, f) => { await updateStudioGoal(id, f); await refreshGoals() }, 'Could not update that goal.'),
  }
}

const TASK_STATUS = { todo: { label: 'To do', dot: 'grey' }, in_progress: { label: 'In progress', dot: 'yellow' }, done: { label: 'Done', dot: 'green' } }
const TASK_ORDER = ['todo', 'in_progress', 'done']

function isOverdue(t) {
  if (!t.target_date || t.status === 'done') return false
  const today = new Date(); today.setHours(0, 0, 0, 0)
  return new Date(t.target_date) < today
}

export function TaskBoard({ block, accent, emptyLabel = 'No tasks yet. Add the first one above.' }) {
  const { colors } = useTheme()
  const { user } = useAuth()
  const [form, setForm] = useState({ title: '', description: '', batchLabel: '', targetDate: '', assignedTo: '' })
  const [filter, setFilter] = useState('all')
  const [busy, setBusy] = useState(false)
  const [changing, setChanging] = useState(null)
  const { tasks, members } = block
  const mine = user ? tasks.filter(t => t.assigned_to === user.id) : []
  const overdue = tasks.filter(isOverdue)
  const shown = filter === 'mine' ? mine : filter === 'overdue' ? overdue : tasks

  async function submit() {
    if (!form.title.trim()) return
    setBusy(true)
    await block.addTask({
      title: form.title.trim(), description: form.description.trim() || null, batchLabel: form.batchLabel.trim() || null,
      targetDate: form.targetDate.trim() || null, assignedTo: form.assignedTo || null,
    })
    setForm({ title: '', description: '', batchLabel: '', targetDate: '', assignedTo: '' })
    setBusy(false)
  }
  async function setStatus(id, st) { setChanging(id); await block.changeTaskStatus(id, st); setChanging(null) }

  return (
    <View>
      <FormPanel>
        <Field label="Title"><Input value={form.title} onChangeText={v => setForm(f => ({ ...f, title: v }))} placeholder="What needs doing" /></Field>
        <Field label="Description"><Input value={form.description} onChangeText={v => setForm(f => ({ ...f, description: v }))} placeholder="Optional detail" /></Field>
        <View style={{ flexDirection: 'row', gap: 10 }}>
          <View style={{ flex: 1 }}><Field label="Batch"><Input value={form.batchLabel} onChangeText={v => setForm(f => ({ ...f, batchLabel: v }))} placeholder="e.g. Q1" /></Field></View>
          <View style={{ flex: 1 }}><Field label="Target date"><Input value={form.targetDate} onChangeText={v => setForm(f => ({ ...f, targetDate: v }))} placeholder="YYYY-MM-DD" autoCapitalize="none" /></Field></View>
        </View>
        {members.length > 0 && (
          <Field label="Assign to">
            <Chips accent={accent} value={form.assignedTo} onChange={v => setForm(f => ({ ...f, assignedTo: f.assignedTo === v ? '' : v }))}
              options={members.map(m => ({ key: m.user_id, label: m.full_name || m.email }))} />
          </Field>
        )}
        <Button label="Add" icon={Plus} accent={accent} busy={busy} disabled={!form.title.trim()} onPress={submit} />
      </FormPanel>

      {tasks.length > 0 && (
        <View style={{ marginTop: 12 }}>
          <Chips accent={accent} value={filter} onChange={setFilter}
            options={[{ key: 'all', label: `All (${tasks.length})` }, { key: 'mine', label: `My tasks (${mine.length})` }, { key: 'overdue', label: `Overdue (${overdue.length})` }]} />
        </View>
      )}

      <View style={{ marginTop: 12, gap: 8, opacity: block.loading ? 0.6 : 1 }}>
        {tasks.length === 0 ? <Note icon={ListChecks}>{emptyLabel}</Note>
          : shown.length === 0 ? <Note icon={ListChecks}>{`Nothing matches "${filter === 'mine' ? 'My tasks' : 'Overdue'}" right now.`}</Note>
          : shown.map(t => {
            const done = t.status === 'done'
            return (
              <View key={t.id} style={[s.item, { backgroundColor: colors.surface, borderColor: colors.border }, smooth]}>
                <View style={{ flexDirection: 'row', flexWrap: 'wrap', alignItems: 'center', gap: 8 }}>
                  <Text style={[s.rowTitle, { color: done ? colors.textSecondary : colors.textPrimary, flexShrink: 1 }]}>{t.title}</Text>
                  {!!t.batch_label && <Text style={[s.badge, { color: colors.textPrimary, backgroundColor: colors.surfaceAlt, borderColor: colors.border }]}>{t.batch_label}</Text>}
                </View>
                {!!t.description && <Text style={[s.small, { color: colors.textSecondary, fontSize: 12.5, lineHeight: 18 }]}>{t.description}</Text>}
                <Text style={[s.small, { color: colors.textSecondary, marginTop: 6 }]}>
                  {(t.assignee_name || 'Unassigned') + (t.target_date ? ` \u00B7 due ${fmtShort(t.target_date)}` : '')}
                  {isOverdue(t) ? ' \u00B7 overdue' : ''}
                </Text>
                <View style={{ marginTop: 8, opacity: changing === t.id ? 0.5 : 1 }}>
                  <Chips accent={accent} value={t.status} onChange={st => st !== t.status && setStatus(t.id, st)}
                    options={TASK_ORDER.map(k => ({ key: k, label: TASK_STATUS[k].label }))} />
                </View>
              </View>
            )
          })}
      </View>
    </View>
  )
}

const REQ_TYPES = [{ key: 'access_request', label: 'Access request' }, { key: 'task_handoff', label: 'Task handoff' }]
const REQ_STATUS = { pending: { label: 'Pending', dot: 'yellow' }, approved: { label: 'Approved', dot: 'green' }, denied: { label: 'Denied', dot: 'red' } }
const TYPE_LABELS = { task_handoff: 'Task handoff', access_request: 'Access request' }

export function RequestPanel({ team, block, accent }) {
  const { colors } = useTheme()
  const others = Object.keys(HUB_LABELS).filter(t => t !== team)
  const openTasks = block.tasks.filter(t => t.status !== 'done')
  const [form, setForm] = useState({ requestType: 'access_request', targetTeam: others[0], relatedTaskId: '', message: '' })
  const [busy, setBusy] = useState(false)
  const [notes, setNotes] = useState({})
  const [assign, setAssign] = useState({})
  const can = !!form.targetTeam && !!form.message.trim() && (form.requestType !== 'task_handoff' || !!form.relatedTaskId)

  async function send() {
    if (!can) return
    setBusy(true)
    await block.createRequest({ targetTeam: form.targetTeam, requestType: form.requestType, message: form.message.trim(), relatedTaskId: form.requestType === 'task_handoff' ? form.relatedTaskId : null })
    setForm(f => ({ ...f, relatedTaskId: '', message: '' }))
    setBusy(false)
  }

  return (
    <View>
      <FormPanel>
        <Field label="Type"><Chips accent={accent} options={REQ_TYPES} value={form.requestType} onChange={v => setForm(f => ({ ...f, requestType: v, relatedTaskId: '' }))} /></Field>
        <Field label="Send to"><Chips accent={accent} options={others.map(k => ({ key: k, label: HUB_LABELS[k] }))} value={form.targetTeam} onChange={v => setForm(f => ({ ...f, targetTeam: v }))} /></Field>
        {form.requestType === 'task_handoff' && (
          <Field label="Which task">
            {openTasks.length === 0 ? <Text style={[s.small, { color: colors.textSecondary }]}>No open tasks to hand off.</Text>
              : <Chips accent={accent} options={openTasks.map(t => ({ key: t.id, label: t.title }))} value={form.relatedTaskId} onChange={v => setForm(f => ({ ...f, relatedTaskId: v }))} />}
          </Field>
        )}
        <Field label="Message"><Input value={form.message} onChangeText={v => setForm(f => ({ ...f, message: v }))} placeholder="What do you need" /></Field>
        <Button label="Send" icon={Send} accent={accent} busy={busy} disabled={!can} onPress={send} />
      </FormPanel>

      <View style={{ marginTop: 12, gap: 8, opacity: block.loading ? 0.6 : 1 }}>
        {block.requests.length === 0 ? <Note>No cross-hub requests yet. Send or receive the first one above.</Note>
          : block.requests.map(r => {
            const meta = REQ_STATUS[r.status] || REQ_STATUS.pending
            const incoming = r.target_team === team
            const Ico = r.request_type === 'task_handoff' ? ArrowRightLeft : KeyRound
            return (
              <View key={r.id} style={[s.item, { backgroundColor: colors.surface, borderColor: colors.border }, smooth]}>
                <View style={{ flexDirection: 'row', alignItems: 'center', flexWrap: 'wrap', gap: 8 }}>
                  <Ico size={13} color={colors.textPrimary} />
                  <Text style={[s.rowTitle, { color: colors.textPrimary }]}>{TYPE_LABELS[r.request_type] || r.request_type}</Text>
                  <Text style={[s.small, { color: colors.textSecondary, marginTop: 0 }]}>
                    {incoming ? `from ${HUB_LABELS[r.requester_team] || r.requester_team}` : `to ${HUB_LABELS[r.target_team] || r.target_team}`}
                  </Text>
                </View>
                <Text style={[s.small, { color: colors.textSecondary, fontSize: 12.5, lineHeight: 18 }]}>{r.message}</Text>
                <Text style={[s.small, { color: colors.textSecondary }]}>
                  {r.requester_name}{r.created_at ? ` \u00B7 ${fmtShort(r.created_at)}` : ''}
                  {r.status !== 'pending' && r.resolved_by_name ? ` \u00B7 ${meta.label.toLowerCase()} by ${r.resolved_by_name}` : ''}
                </Text>
                {!!r.resolution_note && <Text style={[s.small, { color: colors.textSecondary, fontStyle: 'italic' }]}>{r.resolution_note}</Text>}
                {incoming && r.status === 'pending' ? (
                  <View style={{ marginTop: 10 }}>
                    <Input value={notes[r.id] || ''} onChangeText={v => setNotes(n => ({ ...n, [r.id]: v }))} placeholder="Note (optional)" />
                    {r.request_type === 'task_handoff' && block.members.length > 0 && (
                      <View style={{ marginTop: 8 }}>
                        <Text style={[s.fieldLabel, { color: colors.textSecondary }]}>Assign to on approval</Text>
                        <Chips accent={accent} value={assign[r.id] || ''} onChange={v => setAssign(a => ({ ...a, [r.id]: a[r.id] === v ? '' : v }))}
                          options={block.members.map(m => ({ key: m.user_id, label: m.full_name || m.email }))} />
                      </View>
                    )}
                    <View style={{ flexDirection: 'row', gap: 8, marginTop: 10 }}>
                      <View style={{ flex: 1 }}><Button label="Approve" icon={Check} accent={accent} onPress={() => block.approveRequest(r.id, notes[r.id], assign[r.id])} /></View>
                      <View style={{ flex: 1 }}><Button label="Deny" icon={X} accent={colors.destructive} onPress={() => block.denyRequest(r.id, notes[r.id])} /></View>
                    </View>
                  </View>
                ) : (
                  <View style={{ flexDirection: 'row', alignItems: 'center', gap: 6, marginTop: 8 }}>
                    <Dot status={meta.dot} />
                    <Text style={[s.rowTitle, { color: colors.textPrimary, fontSize: 12 }]}>{meta.label}</Text>
                  </View>
                )}
              </View>
            )
          })}
      </View>
    </View>
  )
}

const GOAL_STATUS = {
  in_progress: { label: 'In progress', dot: 'grey' }, on_track: { label: 'On track', dot: 'green' },
  at_risk: { label: 'At risk', dot: 'yellow' }, achieved: { label: 'Achieved', dot: 'green' }, missed: { label: 'Missed', dot: 'red' },
}
function fmtMonth(d) { return d ? new Date(d).toLocaleDateString('en-IE', { month: 'long', year: 'numeric' }) : '' }
function currentMonth() { const d = new Date(); return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-01` }

export function GoalsPanel({ block, accent, team }) {
  const { colors } = useTheme()
  const st = useStatus()
  const [form, setForm] = useState({ title: '', targetValue: '', targetUnit: '', description: '' })
  const [busy, setBusy] = useState(false)
  const [draft, setDraft] = useState({})
  const [saving, setSaving] = useState(null)

  async function add() {
    if (!form.title.trim()) return
    setBusy(true)
    await block.addGoal({
      title: form.title.trim(), month: currentMonth(), description: form.description.trim() || null,
      targetValue: form.targetValue === '' ? null : Number(form.targetValue), targetUnit: form.targetUnit.trim() || null,
    })
    setForm({ title: '', targetValue: '', targetUnit: '', description: '' })
    setBusy(false)
  }
  async function save(g) {
    const d = draft[g.id]
    if (!d) return
    setSaving(g.id)
    await block.updateGoal(g.id, { currentValue: d.currentValue !== undefined && d.currentValue !== '' ? Number(d.currentValue) : undefined, status: d.status || undefined })
    setDraft(x => { const n = { ...x }; delete n[g.id]; return n })
    setSaving(null)
  }

  return (
    <View>
      {block.isLead ? (
        <FormPanel>
          <Field label="Goal"><Input value={form.title} onChangeText={v => setForm(f => ({ ...f, title: v }))} placeholder="e.g. Sign 10 partners" /></Field>
          <View style={{ flexDirection: 'row', gap: 10 }}>
            <View style={{ flex: 1 }}><Field label="Target"><Input value={form.targetValue} onChangeText={v => setForm(f => ({ ...f, targetValue: v }))} keyboardType="numeric" placeholder="10" /></Field></View>
            <View style={{ flex: 1 }}><Field label="Unit"><Input value={form.targetUnit} onChangeText={v => setForm(f => ({ ...f, targetUnit: v }))} placeholder="partners" /></Field></View>
          </View>
          <Field label="Description"><Input value={form.description} onChangeText={v => setForm(f => ({ ...f, description: v }))} placeholder="Optional detail" /></Field>
          <Button label="Set goal" icon={Target} accent={accent} busy={busy} disabled={!form.title.trim()} onPress={add} />
        </FormPanel>
      ) : (
        <Note>Goals are set by a team lead. You can see them here.</Note>
      )}
      <View style={{ marginTop: 12, gap: 8, opacity: block.loading ? 0.6 : 1 }}>
        {block.goals.length === 0 ? <Note icon={Target}>No goals set for this month yet.</Note>
          : block.goals.map(g => {
            const meta = GOAL_STATUS[g.status] || GOAL_STATUS.in_progress
            const d = draft[g.id] || {}
            const has = g.target_value !== null && g.target_value !== undefined
            const pct = has && g.target_value > 0 ? Math.min(100, Math.round(((g.current_value || 0) / g.target_value) * 100)) : null
            return (
              <View key={g.id} style={[s.item, { backgroundColor: colors.surface, borderColor: colors.border }, smooth]}>
                <View style={{ flexDirection: 'row', justifyContent: 'space-between', gap: 8 }}>
                  <Text style={[s.rowTitle, { color: colors.textPrimary, flex: 1 }]}>{g.title}</Text>
                  <Text style={[s.small, { color: colors.textSecondary, marginTop: 0 }]}>{fmtMonth(g.month)}</Text>
                </View>
                {!!g.description && <Text style={[s.small, { color: colors.textSecondary, fontSize: 12.5, lineHeight: 18 }]}>{g.description}</Text>}
                {pct !== null && (
                  <View style={{ marginTop: 8 }}>
                    <View style={[s.barTrack, { backgroundColor: colors.surfaceAlt }]}><View style={{ width: `${pct}%`, height: '100%', backgroundColor: st[meta.dot] === st.grey ? accent : st[meta.dot], borderRadius: 4 }} /></View>
                    <Text style={[s.small, { color: colors.textSecondary }]}>{`${g.current_value ?? 0} / ${g.target_value} ${g.target_unit || ''} (${pct}%)`}</Text>
                  </View>
                )}
                {!!g.created_by_name && <Text style={[s.small, { color: colors.textSecondary }]}>Set by {g.created_by_name}</Text>}
                {block.isLead ? (
                  <View style={{ marginTop: 10 }}>
                    {has && <Input value={d.currentValue ?? ''} onChangeText={v => setDraft(x => ({ ...x, [g.id]: { ...x[g.id], currentValue: v } }))} keyboardType="numeric" placeholder={`Progress (now ${g.current_value ?? 0})`} />}
                    <View style={{ marginTop: 8 }}>
                      <Chips accent={accent} value={d.status || g.status} onChange={v => setDraft(x => ({ ...x, [g.id]: { ...x[g.id], status: v } }))}
                        options={Object.entries(GOAL_STATUS).map(([k, v]) => ({ key: k, label: v.label }))} />
                    </View>
                    <View style={{ marginTop: 8 }}>
                      <Button label="Update" accent={accent} busy={saving === g.id} disabled={!d.currentValue && !d.status} onPress={() => save(g)} />
                    </View>
                  </View>
                ) : (
                  <View style={{ flexDirection: 'row', alignItems: 'center', gap: 6, marginTop: 8 }}>
                    <Dot status={meta.dot} /><Text style={[s.rowTitle, { color: colors.textPrimary, fontSize: 12 }]}>{meta.label}</Text>
                  </View>
                )}
              </View>
            )
          })}
      </View>
    </View>
  )
}

// Month grid with a dot count per day (the website's due-date calendar).
export function MiniCalendar({ team, accent, canViewAll }) {
  const { colors } = useTheme()
  const [scope, setScope] = useState('team')
  const [counts, setCounts] = useState(new Map())
  const [cursor, setCursor] = useState(() => { const d = new Date(); return new Date(d.getFullYear(), d.getMonth(), 1) })
  useEffect(() => {
    let off = false
    getTaskDueDateDensity(team, scope).then(res => {
      if (off) return
      const m = new Map()
      for (const r of res.value || []) { const k = typeof r.due_date === 'string' ? r.due_date.slice(0, 10) : r.due_date; m.set(k, (m.get(k) || 0) + r.task_count) }
      setCounts(m)
    }).catch(() => {})
    return () => { off = true }
  }, [team, scope])
  const y = cursor.getFullYear(), mo = cursor.getMonth()
  const first = (new Date(y, mo, 1).getDay() + 6) % 7
  const days = new Date(y, mo + 1, 0).getDate()
  const cells = [...Array(first).fill(null), ...Array.from({ length: days }, (_, i) => i + 1)]
  const key = d => `${y}-${String(mo + 1).padStart(2, '0')}-${String(d).padStart(2, '0')}`
  const today = todayISO()
  return (
    <View>
      {canViewAll && <View style={{ marginBottom: 10 }}><Chips accent={accent} value={scope} onChange={setScope} options={[{ key: 'team', label: 'This team' }, { key: 'all', label: 'UBP-wide' }]} /></View>}
      <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', marginBottom: 8 }}>
        <TouchableOpacity hitSlop={12} onPress={() => setCursor(new Date(y, mo - 1, 1))}><Text style={[s.rowTitle, { color: accent, fontSize: 18 }]}>{'\u2039'}</Text></TouchableOpacity>
        <Text style={[s.rowTitle, { color: colors.textPrimary }]}>{cursor.toLocaleDateString('en-IE', { month: 'long', year: 'numeric' })}</Text>
        <TouchableOpacity hitSlop={12} onPress={() => setCursor(new Date(y, mo + 1, 1))}><Text style={[s.rowTitle, { color: accent, fontSize: 18 }]}>{'\u203A'}</Text></TouchableOpacity>
      </View>
      <View style={{ flexDirection: 'row', flexWrap: 'wrap' }}>
        {['M', 'T', 'W', 'T', 'F', 'S', 'S'].map((d, i) => <Text key={i} style={[s.small, { width: '14.285%', textAlign: 'center', color: colors.textSecondary, marginTop: 0 }]}>{d}</Text>)}
        {cells.map((d, i) => {
          const c = d ? counts.get(key(d)) || 0 : 0
          return (
            <View key={i} style={{ width: '14.285%', alignItems: 'center', paddingVertical: 4 }}>
              {d ? (
                <View style={{ width: 30, height: 30, borderRadius: 8, alignItems: 'center', justifyContent: 'center', backgroundColor: c ? tint(accent, Math.min(0.15 + c * 0.15, 0.7)) : 'transparent', borderWidth: key(d) === today ? 1.5 : 0, borderColor: accent }}>
                  <Text style={[s.small, { marginTop: 0, fontSize: 12, color: colors.textPrimary }]}>{d}</Text>
                </View>
              ) : null}
            </View>
          )
        })}
      </View>
      <Text style={[s.small, { color: colors.textSecondary }]}>Shaded days have tasks due. Darker means more.</Text>
    </View>
  )
}

// Contribution-style grid, last ~26 weeks, one column per week.
export function ActivityHeatmap({ team, accent, days = 182 }) {
  const { colors } = useTheme()
  const [counts, setCounts] = useState(new Map())
  const [ready, setReady] = useState(false)
  useEffect(() => {
    let off = false
    getTeamActivityHeatmap(team, days).then(res => {
      if (off) return
      const m = new Map()
      for (const r of res.value || []) m.set(typeof r.activity_date === 'string' ? r.activity_date.slice(0, 10) : r.activity_date, r.activity_count)
      setCounts(m); setReady(true)
    }).catch(() => setReady(true))
    return () => { off = true }
  }, [team, days])
  const { weeks, total, max } = useMemo(() => {
    const end = new Date(); end.setHours(0, 0, 0, 0)
    const start = new Date(end); start.setDate(start.getDate() - days + 1)
    start.setDate(start.getDate() - ((start.getDay() + 6) % 7))
    const out = []; let total = 0, max = 0
    for (let d = new Date(start); d <= end; ) {
      const wk = []
      for (let i = 0; i < 7; i++) {
        const k = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`
        const c = d <= end ? counts.get(k) || 0 : null
        if (c) { total += c; max = Math.max(max, c) }
        wk.push(c); d.setDate(d.getDate() + 1)
      }
      out.push(wk)
    }
    return { weeks: out, total, max }
  }, [counts, days])
  return (
    <View>
      <ScrollView horizontal showsHorizontalScrollIndicator={false} contentOffset={{ x: 9999, y: 0 }}>
        <View style={{ flexDirection: 'row', gap: 3 }}>
          {weeks.map((wk, i) => (
            <View key={i} style={{ gap: 3 }}>
              {wk.map((c, j) => (
                <View key={j} style={{ width: 11, height: 11, borderRadius: 2.5, backgroundColor: c === null ? 'transparent' : c ? tint(accent, 0.25 + 0.75 * (c / (max || 1))) : colors.surfaceAlt }} />
              ))}
            </View>
          ))}
        </View>
      </ScrollView>
      <Text style={[s.small, { color: colors.textSecondary }]}>
        {ready ? (total === 0 ? 'No activity recorded in this window yet. This fills in as the team works.' : `${fmt(total)} events in the last 26 weeks.`) : 'Loading...'}
      </Text>
    </View>
  )
}

export function Faq({ hubKey, accent }) {
  const { colors } = useTheme()
  const items = [...GENERAL_FAQS, ...getFaqPool(hubKey)]
  const [open, setOpen] = useState(-1)
  return (
    <Panel>
      <SectionTitle eyebrow="Help" title="FAQ" caption="Quick answers for this dashboard. Still stuck? Use Requests to ask another team, or tell your lead." />
      <View style={{ gap: 8 }}>
        {items.map((it, i) => (
          <TouchableOpacity key={i} activeOpacity={0.8} onPress={() => setOpen(open === i ? -1 : i)} accessibilityRole="button" accessibilityState={{ expanded: open === i }}
            style={[s.row, { backgroundColor: colors.surfaceAlt, borderColor: colors.border, flexDirection: 'column', alignItems: 'stretch' }, smooth]}>
            <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8 }}>
              <Text style={[s.rowTitle, { color: colors.textPrimary, flex: 1 }]}>{it.q}</Text>
              {open === i ? <ChevronUp size={16} color={accent} /> : <ChevronDown size={16} color={accent} />}
            </View>
            {open === i && <Text style={[s.small, { color: colors.textSecondary, fontSize: 13, lineHeight: 19, marginTop: 8 }]}>{it.a}</Text>}
          </TouchableOpacity>
        ))}
      </View>
    </Panel>
  )
}

// Everything every team dashboard ends with, in the website's order.
export function TeamSections({ team, accent, block, hubLabel, canViewAll = false, taskTitle = 'Task Board', taskCaption, hideTasks, hideActivity, afterTasks }) {
  return (
    <>
      {!hideTasks && (
        <Panel>
          <SectionTitle eyebrow="Team" title={taskTitle} caption={taskCaption || `Targets, batches and delegated work for ${hubLabel}.`} />
          <Stats columns={3} cells={[
            { key: 'todo', label: 'To do', value: fmt(block.tasks.filter(t => t.status === 'todo').length), icon: ListChecks },
            { key: 'prog', label: 'In progress', value: fmt(block.tasks.filter(t => t.status === 'in_progress').length), icon: TrendingUp, accent: '#B45309' },
            { key: 'done', label: 'Done', value: fmt(block.tasks.filter(t => t.status === 'done').length), icon: Check, accent: '#15803D' },
          ]} />
          <View style={{ height: 14 }} />
          <TaskBoard block={block} accent={accent} />
        </Panel>
      )}
      {afterTasks}
      {!hideActivity && (
        <>
          <Panel>
            <SectionTitle eyebrow="Calendar" title="Due-date calendar" caption={`Tasks due for ${hubLabel}.`} />
            <MiniCalendar team={team} accent={accent} canViewAll={canViewAll} />
          </Panel>
          <Panel>
            <SectionTitle eyebrow="Activity" title="Activity heatmap" caption={`Per-day activity for ${hubLabel} over the last 26 weeks.`} />
            <ActivityHeatmap team={team} accent={accent} />
          </Panel>
        </>
      )}
      <Panel>
        <SectionTitle eyebrow="Teamwork" title="Requests" caption="Hand a task to another team, or ask for access. Approving a handoff moves it to that team's board." />
        <RequestPanel team={team} block={block} accent={accent} />
      </Panel>
      <Panel>
        <SectionTitle eyebrow="Goals" title="Goals" caption={`This month's goals for ${hubLabel}, set and tracked by a team lead.`} />
        <GoalsPanel team={team} block={block} accent={accent} />
      </Panel>
      <Faq hubKey={team} accent={accent} />
    </>
  )
}

const s = StyleSheet.create({
  eyebrow: { fontFamily: fonts.sansBold, fontSize: 10.5, letterSpacing: 0.9, textTransform: 'uppercase' },
  sectionTitle: { fontFamily: fonts.serif, fontSize: 21, marginTop: 2 },
  caption: { fontFamily: fonts.sans, fontSize: 12.5, lineHeight: 18, marginTop: 6 },
  small: { fontFamily: fonts.sans, fontSize: 11.5, lineHeight: 16, marginTop: 4 },
  errorBox: { flexDirection: 'row', alignItems: 'center', gap: 8, borderWidth: 1, borderRadius: radius.button, padding: 12 },
  errorText: { flex: 1, fontFamily: fonts.sans, fontSize: 13, lineHeight: 18 },
  greet: { flexDirection: 'row', alignItems: 'center', gap: 14, borderWidth: 1, borderRadius: 14, padding: 16 },
  greetIcon: { width: 38, height: 38, borderRadius: 11, alignItems: 'center', justifyContent: 'center' },
  greetQuote: { fontFamily: fonts.serif, fontSize: 22, color: '#FFFFFF', lineHeight: 28 },
  greetText: { fontFamily: fonts.serifItalic, fontSize: 16, lineHeight: 23 },
  note: { flexDirection: 'row', alignItems: 'flex-start', gap: 8, borderWidth: 1, borderStyle: 'dashed', borderRadius: 10, padding: 12 },
  noteText: { flex: 1, fontFamily: fonts.sans, fontSize: 12.5, lineHeight: 18 },
  glance: { flexDirection: 'row', borderWidth: 1, borderRadius: 14, padding: 14, gap: 12 },
  glanceItem: { flex: 1, minWidth: 0 },
  glanceLabel: { fontFamily: fonts.sansBold, fontSize: 10, letterSpacing: 0.6, textTransform: 'uppercase', flexShrink: 1 },
  glanceValue: { fontFamily: fonts.serif, fontSize: 24 },
  cell: { borderWidth: 1, borderRadius: 10, padding: 12, gap: 8, minWidth: 0 },
  cellIcon: { width: 26, height: 26, borderRadius: 8, borderWidth: 1, alignItems: 'center', justifyContent: 'center' },
  cellLabel: { fontFamily: fonts.sansSemiBold, fontSize: 12, lineHeight: 16, flex: 1 },
  cellValue: { fontFamily: fonts.serif, fontSize: 26 },
  barName: { fontFamily: fonts.sansMedium, fontSize: 12.5, flex: 1, lineHeight: 17 },
  barValue: { fontFamily: fonts.sansSemiBold, fontSize: 12.5 },
  barTrack: { height: 10, borderRadius: 4, overflow: 'hidden' },
  tbd: { fontFamily: fonts.sansSemiBold, fontSize: 11, borderRadius: 999, paddingHorizontal: 10, paddingVertical: 3, overflow: 'hidden' },
  row: { flexDirection: 'row', alignItems: 'center', gap: 10, borderWidth: 1, borderRadius: 10, padding: 12 },
  rowTitle: { fontFamily: fonts.sansSemiBold, fontSize: 13.5, lineHeight: 19 },
  rowValue: { fontFamily: fonts.serif, fontSize: 20 },
  callout: { flexDirection: 'row', alignItems: 'center', gap: 12, borderWidth: 1, borderRadius: 10, padding: 14 },
  calloutText: { flex: 1, fontFamily: fonts.sans, fontSize: 13, lineHeight: 19 },
  fieldLabel: { fontFamily: fonts.sansBold, fontSize: 10.5, letterSpacing: 0.6, textTransform: 'uppercase', marginBottom: 5 },
  input: { height: 42, borderRadius: 8, borderWidth: 1, paddingHorizontal: 12, fontFamily: fonts.sans, fontSize: 14 },
  chip: { borderWidth: 1, borderRadius: radius.pill, paddingHorizontal: 12, paddingVertical: 7 },
  chipText: { fontFamily: fonts.sansSemiBold, fontSize: 12 },
  button: { height: 42, borderRadius: 10, flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 7, paddingHorizontal: 18 },
  buttonText: { fontFamily: fonts.sansBold, fontSize: 13 },
  formPanel: { borderWidth: 1, borderRadius: 12, padding: 12 },
  item: { borderWidth: 1, borderRadius: 10, padding: 12 },
  badge: { fontFamily: fonts.sansSemiBold, fontSize: 11, borderWidth: 1, borderRadius: 999, paddingHorizontal: 8, paddingVertical: 2, overflow: 'hidden' },
})
