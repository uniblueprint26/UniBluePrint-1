import { useCallback, useEffect, useMemo, useState } from 'react'
import { ActivityIndicator, Linking, RefreshControl, ScrollView, Text, TouchableOpacity, View } from 'react-native'
import { useSafeAreaInsets } from 'react-native-safe-area-context'
import { ArrowLeft, ChartColumn, ChevronDown, House, ListChecks, Lock, Plus, SlidersHorizontal, UserRound, Users, X } from 'lucide-react-native'
import { fonts } from '../../constants/theme'
import { useTheme } from '../../context/ThemeContext'
import { useAuth } from '../../context/AuthContext'
import { supabase } from '../../lib/supabase'
import { getTeamTasks } from '../../lib/studioMetrics'
import { SITE_URL } from '../../constants/site'
import { PORTAL_HUBS, PALETTE, OVERVIEW_TEAMS } from '../../lib/portal/hubs'
import { loadHubRaw, buildHubKpis } from '../../lib/portal/kpis'
import { kindsFor, kindDef, phaseOf, statusForPhase, lastPhase } from '../../lib/portal/teamConfig'
import {
  loadPortalBase, loadOverviewTeams, saveNotes, setPosition, setReportsTo, setTeamRoleName, createPortalTask, updatePortalTask, watchTasks,
} from '../../lib/portal/data'
import {
  HubTone, useTone, Txt, Sub, Avatar, Pill, Kpi, KpiGrid, Card, Empty, Row, Check48, ItemList, Bars, LineChart, Donut, KeyRows, Chips, Field, Input, Btn, Sheet, Opt,
} from './portalKit'
import PortalTools from './PortalTools'
import { goToHome } from '../../navigation/helpers'

// The phone version of the website portal (/admin/<team>). Same tabs, same numbers,
// same tasks, same people. Everything reads and writes the same database.

const HUB_ORDER = ['outreach', 'marketing', 'finance', 'tech', 'legal', 'operations', 'handler', 'founder', 'co_director']
const HUB_ROLES = {
  outreach: ['outreach', 'founder', 'admin', 'co_director'], marketing: ['marketing', 'founder', 'admin', 'co_director'],
  finance: ['finance', 'founder', 'admin', 'co_director'], tech: ['tech', 'founder', 'admin', 'co_director'],
  legal: ['legal', 'founder', 'admin', 'co_director'], operations: ['operations', 'founder', 'admin', 'co_director'],
  handler: ['handler', 'operations', 'co_director', 'founder', 'admin'], founder: ['founder', 'admin', 'co_director'],
  co_director: ['co_director', 'founder', 'admin'],
}
const CLASSIC_ROUTE = { outreach: 'OutreachHub', marketing: 'MarketingHub', finance: 'FinanceHub', tech: 'TechHub', legal: 'LegalHub', operations: 'OperationsHub', founder: 'FounderHub', co_director: 'CoDirectorHub' }
const TABS = [
  { key: 'home', label: 'Home', Icon: House },
  { key: 'team', label: 'My team', Icon: Users },
  { key: 'tasks', label: 'Tasks', Icon: ListChecks },
  { key: 'reports', label: 'Reports', Icon: ChartColumn },
  { key: 'me', label: 'Me', Icon: UserRound },
]
const TOOLS_TAB = { key: 'tools', label: 'Tools', Icon: SlidersHorizontal }
const TOOLS_HUBS = ['founder', 'co_director', 'operations']
const LAUNCH_DAY = new Date(2026, 11, 26)

const firstName = n => String(n || '').trim().split(/\s+/)[0] || 'there'
const todayStr = () => new Date().toISOString().slice(0, 10)
const addDays = (s, days) => { const d = new Date(`${s}T12:00:00`); d.setDate(d.getDate() + days); return d.toISOString().slice(0, 10) }
const niceDate = s => (s ? new Date(`${s}T12:00:00`).toLocaleDateString('en-IE', { day: 'numeric', month: 'short' }) : '')
const isDateStr = s => /^\d{4}-\d{2}-\d{2}$/.test(s || '')
function greetingWord() { const h = new Date().getHours(); return h < 12 ? 'Good morning' : h < 18 ? 'Good afternoon' : 'Good evening' }
function daysToLaunch() { const n = new Date(); return Math.ceil((LAUNCH_DAY - new Date(n.getFullYear(), n.getMonth(), n.getDate())) / 86400000) }
function greetingNote(g) {
  if (!g?.message) return null
  return { text: g.message, label: g.source === 'user' ? 'A note for you' : g.source === 'team' ? 'From the team' : 'Welcome back' }
}
function dueLabel(t) {
  if (!t.target_date || t.status === 'done') return ''
  const tk = todayStr()
  if (t.target_date < tk) return `Overdue, ${niceDate(t.target_date)}`
  if (t.target_date === tk) return 'Due today'
  return `Due ${niceDate(t.target_date)}`
}
function taskSub(hub, t) {
  const def = kindDef(hub, t.kind)
  return [def.key === 'general' ? '' : def.label, dueLabel(t), t.source === 'system' ? 'From UBP' : ''].filter(Boolean).join(' \u00B7 ')
}

export default function PortalScreen({ navigation, route }) {
  const hub = PORTAL_HUBS[route?.params?.hub] ? route.params.hub : 'founder'
  const cfg = PORTAL_HUBS[hub]
  const pal = PALETTE[hub]
  const { colors, isDark } = useTheme()
  const { user, roles } = useAuth()
  const insets = useSafeAreaInsets()
  const [tab, setTab] = useState('home')
  const [personId, setPersonId] = useState(null)
  const [base, setBase] = useState(null)
  const [raw, setRaw] = useState(null)
  const [overview, setOverview] = useState(null)
  const [error, setError] = useState('')
  const [sheet, setSheet] = useState(null)
  const [toast, setToast] = useState('')
  const [live, setLive] = useState(false)
  const [refreshing, setRefreshing] = useState(false)

  // Priority is black and silver: its deep colour reads on light, its silver on dark.
  // Gold is only for money, so the Founder uses blue here. Priority's silver is too pale for white text, so buttons use charcoal.
  const tone = useMemo(() => {
    const p = hub === 'founder' ? { a: '#2F5D9B', d: '#1F4373', s: '#E1EAF6', m: '#A7BEE0' } : hub === 'co_director' ? { ...pal, a: '#5E5E5A' } : pal
    return { ...p, ink: isDark && hub === 'co_director' ? '#CFCFCB' : p.d }
  }, [pal, isDark, hub])
  const flash = useCallback(msg => { setToast(msg); setTimeout(() => setToast(''), 2600) }, [])

  const reload = useCallback(async () => {
    setError('')
    try { setBase(await loadPortalBase(hub)) } catch (e) { setError(e?.message || 'Could not load your team.') }
  }, [hub])

  useEffect(() => {
    setBase(null); setRaw(null); setOverview(null); setTab('home'); setPersonId(null); setLive(false)
    // The team itself comes first. The slower figures load a moment later so they do not compete with it.
    reload()
    const later = setTimeout(() => {
      loadHubRaw(hub).then(setRaw)
      if (PORTAL_HUBS[hub].overview) loadOverviewTeams(OVERVIEW_TEAMS).then(setOverview)
    }, 400)
    return () => clearTimeout(later)
  }, [hub, reload])

  useEffect(() => {
    let timer = null
    const refresh = () => {
      clearTimeout(timer)
      timer = setTimeout(async () => {
        try { const t = await getTeamTasks(hub); setBase(b => (b ? { ...b, tasks: t.value } : b)) } catch { /* keep what we have */ }
        if (PORTAL_HUBS[hub].overview) loadHubRaw(hub).then(r => setRaw(r))
      }, 350)
    }
    const off = watchTasks(refresh, status => setLive(status === 'SUBSCRIBED'))
    const slow = setInterval(() => { loadHubRaw(hub).then(r => setRaw(r)) }, 90000)
    return () => { clearTimeout(timer); clearInterval(slow); off() }
  }, [hub])

  async function pull() {
    setRefreshing(true)
    try { await Promise.all([reload(), loadHubRaw(hub).then(setRaw), PORTAL_HUBS[hub].overview ? loadOverviewTeams(OVERVIEW_TEAMS).then(setOverview) : null]) } finally { setRefreshing(false) }
  }

  const kpis = useMemo(() => (raw && base ? buildHubKpis(hub, raw, base.tasks) : null), [hub, raw, base])
  const me = useMemo(() => base?.team.find(t => t.user_id === user?.id) || null, [base, user])
  const isLead = !!base?.isLead
  const myTeam = useMemo(() => {
    if (!base) return []
    const rows = base.team.filter(t => !t.is_lead && t.user_id !== user?.id)
    if (!isLead) return rows
    const mine = rows.filter(t => t.reports_to === user?.id)
    return mine.length ? mine : rows
  }, [base, isLead, user])
  const roleTitle = me?.role_title || (isLead ? 'Team leader' : 'Team member')
  const otherHubs = useMemo(
    () => HUB_ORDER.filter(k => k !== hub && (roles || []).some(r => (HUB_ROLES[k] || []).includes(r))).map(k => ({ key: k, label: PORTAL_HUBS[k].label })),
    [roles, hub],
  )

  const tk = todayStr()
  const myTasks = useMemo(() => (base?.tasks || []).filter(t => t.assigned_to === user?.id && t.status !== 'done'), [base, user])
  const openCount = (base?.tasks || []).filter(t => t.status !== 'done').length
  const incoming = (base?.requests || []).filter(r => r.status === 'pending' && r.direction === 'incoming')
  const needs = myTasks.length + incoming.length
  const dueToday = myTasks.filter(t => t.target_date && t.target_date <= tk).length

  async function changeTask(t, patch, extra = {}) {
    const prev = base.tasks
    setBase(b => ({ ...b, tasks: b.tasks.map(x => (x.id === t.id ? { ...x, ...patch, updated_at: new Date().toISOString() } : x)) }))
    try {
      await updatePortalTask(t.id, extra.api || {
        phase: patch.phase, status: patch.status, targetDate: patch.target_date, clearDate: patch.target_date === null,
        extended: extra.extended, title: patch.title, description: patch.description, assignedTo: patch.assigned_to, clearAssigned: patch.assigned_to === null,
      })
    } catch (e) { setBase(b => ({ ...b, tasks: prev })); flash(e?.message || 'Could not update that task.') }
  }
  function toggleTask(t) {
    const def = kindDef(hub, t.kind)
    if (t.status === 'done') { const back = def.phases[Math.max(0, def.phases.length - 2)]; changeTask(t, { phase: back, status: statusForPhase(def, back) }) }
    else changeTask(t, { phase: lastPhase(def), status: 'done' })
  }

  const person = personId ? base?.team.find(t => t.user_id === personId) : null
  const open = t => setSheet({ type: 'detail', id: t.id })
  // Back goes to the screen before. If there is none (opened fresh, from a link or after a restart), go Home.
  const goBackOrHome = () => { if (navigation.canGoBack?.()) navigation.goBack(); else goToHome(navigation) }
  const goHub = key => { setSheet(null); navigation.setParams({ hub: key }) }
  const tabs = TOOLS_HUBS.includes(hub) ? [...TABS.slice(0, 4), TOOLS_TAB, TABS[4]] : TABS

  const shared = { hub, cfg, base, kpis, me, roleTitle, isLead, myTeam, myTasks, incoming, needs, dueToday, user, toggleTask, open, setTab, setPersonId, overview, live, flash, reload, setSheet }

  return (
    <HubTone.Provider value={tone}>
      <View style={{ flex: 1, backgroundColor: colors.background }}>
        <View style={{ paddingTop: insets.top + 6, paddingBottom: 10, paddingHorizontal: 14, flexDirection: 'row', alignItems: 'center', backgroundColor: colors.chromeBg || '#1E3A5F' }}>
          <TouchableOpacity onPress={() => (person ? setPersonId(null) : goBackOrHome())} hitSlop={12} accessibilityLabel="Back" style={{ width: 40, height: 40, alignItems: 'center', justifyContent: 'center' }}>
            <ArrowLeft size={22} color="#F5F0E8" />
          </TouchableOpacity>
          <TouchableOpacity disabled={!otherHubs.length || !!person} onPress={() => setSheet('hubs')} style={{ flex: 1, flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 6 }} accessibilityLabel="Switch team">
            <Text style={{ fontFamily: fonts.serif, fontSize: 21, color: '#F5F0E8' }}>{person ? firstName(person.full_name) : cfg.label}</Text>
            {!person && otherHubs.length ? <ChevronDown size={16} color="#F5F0E8" /> : null}
          </TouchableOpacity>
          <View style={{ width: 40 }} />
        </View>

        <ScrollView style={{ flex: 1 }} contentContainerStyle={{ padding: 16, paddingBottom: 120, gap: 14 }} keyboardShouldPersistTaps="handled" automaticallyAdjustKeyboardInsets
          refreshControl={<RefreshControl refreshing={refreshing} onRefresh={pull} tintColor={colors.textSecondary} />}>
          {error ? (
            <Card title="Could not load"><Sub>{error}</Sub><Btn label="Try again" onPress={reload} /></Card>
          ) : !base ? (
            <Card><View style={{ flexDirection: 'row', gap: 10, alignItems: 'center' }}><ActivityIndicator color={tone.a} /><Sub>{`Loading your ${cfg.label} team...`}</Sub></View></Card>
          ) : person ? (
            <PersonScreen {...shared} person={person} />
          ) : tab === 'home' ? <HomeTab {...shared} />
            : tab === 'team' && cfg.overview ? <OverviewTeams overview={overview} openHub={goHub} />
            : tab === 'team' ? <TeamTab {...shared} />
            : tab === 'tasks' ? <TasksTab {...shared} />
            : tab === 'tools' && TOOLS_HUBS.includes(hub) ? <PortalTools hub={hub} flash={flash} />
            : tab === 'reports' ? <ReportsTab {...shared} openCount={openCount} classic={CLASSIC_ROUTE[hub] ? () => navigation.navigate(CLASSIC_ROUTE[hub]) : null} />
            : <MeTab {...shared} otherHubs={otherHubs} goHub={goHub} />}
        </ScrollView>

        {toast ? (
          <View pointerEvents="none" style={{ position: 'absolute', left: 20, right: 20, bottom: 96 + insets.bottom, backgroundColor: '#1E3A5F', borderRadius: 14, paddingVertical: 12, paddingHorizontal: 16 }}>
            <Txt weight="semi" size={14} color="#F5F0E8" style={{ textAlign: 'center' }}>{toast}</Txt>
          </View>
        ) : null}

        <View style={{ flexDirection: 'row', backgroundColor: colors.surface, borderTopWidth: 1, borderTopColor: colors.border, paddingBottom: insets.bottom + 4, paddingTop: 6 }}>
          {tabs.map(({ key, label, Icon }) => {
            const on = tab === key && !person
            const text = key === 'team' && cfg.overview ? 'Teams' : label
            return (
              <TouchableOpacity key={key} onPress={() => { setPersonId(null); setTab(key) }} accessibilityRole="tab" accessibilityState={{ selected: on }} style={{ flex: 1, alignItems: 'center', paddingVertical: 6 }}>
                <View>
                  <Icon size={22} color={on ? (isDark ? tone.m : tone.ink) : colors.textSecondary} strokeWidth={on ? 2.4 : 2} />
                  {key === 'tasks' && base && needs > 0 ? (
                    <View style={{ position: 'absolute', top: -6, right: -10, minWidth: 17, height: 17, borderRadius: 9, backgroundColor: tone.a, alignItems: 'center', justifyContent: 'center', paddingHorizontal: 4 }}>
                      <Txt weight="bold" size={10} color="#fff">{needs}</Txt>
                    </View>
                  ) : null}
                </View>
                <Txt weight={on ? 'bold' : 'semi'} size={11} color={on ? (isDark ? tone.m : tone.ink) : colors.textSecondary} style={{ marginTop: 3 }}>{text}</Txt>
              </TouchableOpacity>
            )
          })}
        </View>

        {sheet === 'hubs' && (
          <Sheet title="Switch team" onClose={() => setSheet(null)}>
            {otherHubs.map(h => <Opt key={h.key} onPress={() => goHub(h.key)}>{h.label}</Opt>)}
          </Sheet>
        )}
        {sheet && typeof sheet === 'object' && sheet.type === 'task' && base && (
          <TaskSheet hub={hub} base={base} user={user} onClose={() => setSheet(null)} flash={flash} preset={sheet.assignee} onCreated={t => setBase(b => ({ ...b, tasks: [t, ...b.tasks] }))} />
        )}
        {sheet && typeof sheet === 'object' && sheet.type === 'detail' && base?.tasks.find(t => t.id === sheet.id) && (
          <TaskDetail hub={hub} base={base} user={user} task={base.tasks.find(t => t.id === sheet.id)} onClose={() => setSheet(null)} changeTask={changeTask} />
        )}
        {sheet && typeof sheet === 'object' && sheet.type === 'add' && base && (
          <AddPersonSheet hub={hub} base={base} user={user} onClose={() => setSheet(null)} flash={flash} reload={reload} />
        )}
      </View>
    </HubTone.Provider>
  )
}

/* ───────── Home ───────── */
function HomeTab({ hub, cfg, base, kpis, me, roleTitle, isLead, myTeam, myTasks, incoming, needs, dueToday, user, toggleTask, open, setTab, setPersonId, overview, live, setSheet }) {
  const { colors } = useTheme()
  const tone = useTone()
  const first = base.display?.greeting_name || firstName(me?.full_name || user?.user_metadata?.full_name || user?.email)
  const nick = base.display?.leader_nickname || ''
  const tasksByUser = id => base.tasks.filter(t => t.assigned_to === id && t.status !== 'done').length
  const summary = [
    needs ? `${needs} thing${needs === 1 ? '' : 's'} need you` : 'Nothing needs you right now',
    dueToday ? `${dueToday} due today` : '',
    cfg.overview ? (overview ? `${overview.length} teams, ${overview.reduce((s, o) => s + o.people.length, 0)} people` : '') : isLead ? `${myTeam.length} ${myTeam.length === 1 ? 'person' : 'people'} in your team` : '',
  ].filter(Boolean).join(' \u00B7 ')
  const eyebrow = [cfg.overview ? cfg.label : `${cfg.label} team`, roleTitle.toLowerCase() === cfg.label.toLowerCase() ? '' : roleTitle, isLead && !cfg.overview && !/lead/i.test(roleTitle) ? 'Leader' : ''].filter(Boolean).join(' \u00B7 ')
  const note = greetingNote(base.greeting)
  const days = daysToLaunch()
  return (
    <>
      <View>
        <Sub style={{ textTransform: 'uppercase', letterSpacing: 0.6, fontFamily: fonts.sansBold }}>{eyebrow}{nick ? `  \u00B7  ${nick}` : ''}</Sub>
        <Txt weight="serif" size={30} style={{ marginTop: 4 }}>{`${greetingWord()}, ${first}`}</Txt>
        <Sub style={{ marginTop: 4 }}>{summary}{live ? '   \u25CF Live' : ''}</Sub>
      </View>
      {!cfg.overview ? (
        <View style={{ flexDirection: 'row', alignItems: 'center', gap: 14, backgroundColor: '#1E3A5F', borderRadius: 18, padding: 16 }}>
          <View style={{ alignItems: 'center', minWidth: 54 }}>
            <Txt weight="serif" size={days <= 0 ? 22 : 34} color="#F5F0E8">{days <= 0 ? 'Live' : days}</Txt>
            {days > 0 ? <Txt size={11} color="#CBD8E7">{days === 1 ? 'day' : 'days'}</Txt> : null}
          </View>
          <View style={{ flex: 1 }}>
            <Txt weight="bold" size={14} color="#F5F0E8">{days <= 0 ? 'UBP has launched' : 'Until UBP launches'}</Txt>
            <Txt size={12.5} color="#CBD8E7">Saturday 26 December 2026</Txt>
          </View>
        </View>
      ) : null}
      {note ? (
        <View style={{ borderRadius: 16, padding: 16, backgroundColor: tone.s }}>
          <Txt weight="bold" size={11} color={tone.d} style={{ textTransform: 'uppercase', letterSpacing: 0.6 }}>{`${note.label}${roleTitle ? ` \u00B7 ${roleTitle}` : ''}`}</Txt>
          <Txt weight="serif" size={17} color="#1E3A5F" style={{ marginTop: 6, lineHeight: 24 }}>{note.text}</Txt>
        </View>
      ) : null}

      <LiveStatus />
      <KpiGrid>
        {(kpis?.home || (kpis ? [] : [{}, {}, {}, {}])).map((k, i) => (k.label ? <Kpi key={k.label} {...k} /> : <Kpi key={i} label=" " value="-" />))}
      </KpiGrid>
      {kpis?.failed ? <Sub>Some numbers could not load. Try again in a minute.</Sub> : null}
      {cfg.overview && kpis?.switcher ? <SwitchChart tabs={kpis.switcher} /> : null}
      {cfg.overview && kpis?.cards ? kpis.cards.map(c => <ChartCard key={c.title} c={c} />) : null}
      {(kpis?.charts || []).map(c => <ChartCard key={c.title} c={c} />)}

      {cfg.overview && overview ? (
        <Card title="Teams" link="All teams" onLink={() => setTab('team')}>
          {overview.map(o => (
            <Row key={o.hub} onPress={() => setTab('team')}
              left={<Txt weight="semi" size={14.5}>{PORTAL_HUBS[o.hub].label}</Txt>}
              right={<Sub>{`${o.people.length} ${o.people.length === 1 ? 'person' : 'people'}`}</Sub>} />
          ))}
        </Card>
      ) : null}

      {(cfg.key === 'handler' || cfg.key === 'operations') ? (
        <Card title="The queue">
          <Sub>Claim, review and deliver tickets in the full queue.</Sub>
          <Btn label="Open the ticket queue" onPress={() => Linking.openURL(`${SITE_URL}/handler/queue`).catch(() => {})} />
        </Card>
      ) : null}

      {isLead && !cfg.overview ? (
        <Card title="My team today" link="See all" onLink={() => setTab('team')}>
          {myTeam.length === 0 ? <Empty>No one is in your team yet. Add people from My team.</Empty> : myTeam.slice(0, 4).map(p => (
            <Row key={p.user_id} onPress={() => setPersonId(p.user_id)}
              left={<View style={{ flexDirection: 'row', alignItems: 'center', gap: 10 }}><Avatar name={p.full_name} url={p.avatar_url} /><View style={{ flex: 1 }}><Txt weight="semi" size={14}>{p.full_name}</Txt><Sub>{p.role_title || 'Team member'}</Sub></View></View>}
              right={<Pill tone={tasksByUser(p.user_id) ? 'warn' : 'ok'}>{`${tasksByUser(p.user_id)} open`}</Pill>} />
          ))}
        </Card>
      ) : null}

      <Card title="Needs me" link="All tasks" onLink={() => setTab('tasks')}>
        {myTasks.length === 0 && incoming.length === 0 ? <Empty>You are all caught up.</Empty> : null}
        {myTasks.slice(0, 5).map(t => (
          <Check48 key={t.id} done={false} onToggle={() => toggleTask(t)} onOpen={() => open(t)} label={t.title} sub={taskSub(hub, t)}
            right={<Pill tone={dueLabel(t).startsWith('Overdue') ? 'warn' : 'wait'}>{phaseOf(kindDef(hub, t.kind), t)}</Pill>} />
        ))}
        {incoming.slice(0, 3).map(r => (
          <Row key={r.id} left={<Txt size={14}>{`Request from ${r.requester_team}: ${r.message}`}</Txt>} right={<Pill tone="warn">Review</Pill>} />
        ))}
      </Card>

      <Card title="Team goals">
        {base.goals.length === 0 ? <Empty>No goals set this month.</Empty> : base.goals.slice(0, 4).map(g => {
          const target = Number(g.target_value) || 0, cur = Number(g.current_value) || 0
          const pctDone = target > 0 ? Math.min(100, Math.round((cur / target) * 100)) : 0
          return (
            <View key={g.id} style={{ marginTop: 12 }}>
              <View style={{ flexDirection: 'row', justifyContent: 'space-between', gap: 8 }}>
                <Txt size={13.5} style={{ flex: 1 }}>{g.title}</Txt>
                <Txt weight="bold" size={13}>{`${cur} of ${target}${g.target_unit ? ` ${g.target_unit}` : ''}`}</Txt>
              </View>
              <View style={{ height: 8, borderRadius: 4, backgroundColor: colors.surfaceAlt, marginTop: 5, overflow: 'hidden' }}>
                <View style={{ height: 8, width: `${pctDone}%`, backgroundColor: tone.a, borderRadius: 4 }} />
              </View>
            </View>
          )
        })}
      </Card>
    </>
  )
}

/* ───────── Live status ───────── */
// Where UBP stands right now, read from the live switches, so it is the same on every dashboard.
function LiveStatus() {
  const [flags, setFlags] = useState(null)
  useEffect(() => {
    let off = false
    supabase.from('app_flags').select('key, value').then(({ data, error }) => { if (!off && !error) setFlags(Object.fromEntries((data || []).map(r => [r.key, r.value]))) })
    return () => { off = true }
  }, [])
  if (!flags) return null
  const days = daysToLaunch()
  const store = v => (typeof v === 'string' && v.startsWith('https://') ? 'Live' : 'Not live yet')
  return (
    <Card title="Where we are today">
      <KeyRows rows={[
        ['Launch', days > 0 ? `${days} ${days === 1 ? 'day' : 'days'} to go` : 'Launched'],
        ['App Store (iPhone)', store(flags.store_url_ios)],
        ['Google Play (Android)', store(flags.store_url_android)],
        ['Foundation ordering', flags.foundation_ordering_enabled === true ? 'Open' : 'Closed'],
        ['Coming soon tiles', flags.coming_soon_tiles === true ? 'Shown' : 'Hidden'],
      ]} />
      <Sub style={{ marginTop: 8 }}>Read live from the launch switches. Changes show here within a few minutes.</Sub>
    </Card>
  )
}

/* ───────── Charts ───────── */
function ChartCard({ c }) {
  return (
    <Card title={c.title}>
      {c.kind === 'list' ? <ItemList items={c.items} empty={c.empty} />
        : c.kind === 'launch' ? <LaunchBody c={c} />
        : c.kind === 'line' ? <LineChart points={c.points} money={c.money} />
        : c.kind === 'bars' ? <Bars rows={c.rows} money={c.money} pct={c.pct} />
        : c.kind === 'donut' ? <Donut parts={c.parts} centre={c.centre} sub={c.sub} />
        : <KeyRows rows={c.rows || []} />}
    </Card>
  )
}
function LaunchBody({ c }) {
  const { colors } = useTheme()
  const tone = useTone()
  const pctDone = c.total ? Math.round((c.done / c.total) * 100) : 0
  return (
    <>
      <View style={{ flexDirection: 'row', alignItems: 'baseline', gap: 8 }}>
        <Txt weight="serif" size={40}>{c.days}</Txt><Sub>{c.days === 1 ? 'day to go' : 'days to go'}</Sub>
      </View>
      {c.total ? (
        <>
          <View style={{ flexDirection: 'row', justifyContent: 'space-between', marginTop: 8 }}><Txt size={13}>Ready</Txt><Txt weight="bold" size={13}>{`${c.done} of ${c.total}`}</Txt></View>
          <View style={{ height: 8, borderRadius: 4, backgroundColor: colors.surfaceAlt, marginTop: 5, overflow: 'hidden' }}><View style={{ height: 8, width: `${pctDone}%`, backgroundColor: tone.a, borderRadius: 4 }} /></View>
        </>
      ) : <Empty>Add launch tasks from Tasks with the type Launch task.</Empty>}
      <ItemList items={c.items} empty="" />
    </>
  )
}
function SwitchChart({ tabs }) {
  const [i, setI] = useState(0)
  const t = tabs[i]
  return (
    <Card title={t.title}>
      <View style={{ marginBottom: 10 }}><Chips value={String(i)} onChange={v => setI(Number(v))} options={tabs.map((x, k) => ({ key: String(k), label: x.label }))} /></View>
      <LineChart points={t.points} />
    </Card>
  )
}

/* ───────── My team ───────── */
function TeamTab({ cfg, base, isLead, myTeam, me, setPersonId, setSheet }) {
  const tone = useTone()
  const tasksByUser = id => base.tasks.filter(t => t.assigned_to === id && t.status !== 'done').length
  const roleNames = [...new Set(myTeam.map(p => p.role_title).filter(Boolean))]
  return (
    <>
      <KpiGrid>
        <Kpi label={isLead ? 'People under me' : 'My teammates'} value={myTeam.length} sub={`${cfg.label} team`} />
        <Kpi label="Role name" value={me?.role_title ? me.role_title.split(' ').slice(0, 2).join(' ') : roleNames[0] || 'Team member'} sub={isLead ? 'set in Me' : ''} />
      </KpiGrid>
      {isLead ? (
        <View style={{ flexDirection: 'row', gap: 8, backgroundColor: tone.s, borderRadius: 12, padding: 12 }}>
          <Lock size={14} color="#1E3A5F" style={{ marginTop: 2 }} />
          <Txt size={13} color="#1E3A5F" style={{ flex: 1 }}>Nicknames and traits are only visible to you and the founder. Position numbers are visible to everyone on the team.</Txt>
        </View>
      ) : null}
      <Card>
        {myTeam.length === 0 ? <Empty>{isLead ? 'No one is on your team yet. Add someone below.' : 'No teammates to show yet.'}</Empty> : myTeam.map(p => (
          <Row key={p.user_id} onPress={() => setPersonId(p.user_id)}
            left={<View style={{ flexDirection: 'row', alignItems: 'center', gap: 10 }}>
              <Avatar name={p.full_name} url={p.avatar_url} />
              <View style={{ flex: 1 }}>
                <Txt weight="semi" size={14.5}>{p.full_name}{p.position_number ? `   #${p.position_number}` : ''}</Txt>
                <Sub>{p.role_title || 'Team member'}</Sub>
              </View>
            </View>}
            right={<Pill tone={tasksByUser(p.user_id) ? 'warn' : 'ok'}>{`${tasksByUser(p.user_id)} open`}</Pill>} />
        ))}
      </Card>
      {isLead ? <Btn label="Add someone to my team" onPress={() => setSheet({ type: 'add' })} style={{ marginTop: 0 }} /> : null}
    </>
  )
}

function OverviewTeams({ overview, openHub }) {
  return (
    <>
      <Txt weight="serif" size={28}>Teams</Txt>
      {!overview ? <Card><Sub>Loading the teams...</Sub></Card> : overview.map(o => {
        const t = PORTAL_HUBS[o.hub]
        const leads = o.people.filter(p => p.is_lead).map(p => p.full_name)
        return (
          <Card key={o.hub}>
            <TouchableOpacity onPress={() => (o.hub === 'handler' ? null : openHub(o.hub))} activeOpacity={0.7} style={{ flexDirection: 'row', alignItems: 'center', gap: 12, marginBottom: 4 }}>
              <View style={{ width: 40, height: 40, borderRadius: 20, backgroundColor: t.accent, alignItems: 'center', justifyContent: 'center' }}><Txt weight="bold" size={15} color="#fff">{t.label[0]}</Txt></View>
              <View style={{ flex: 1 }}>
                <Txt weight="semi" size={15}>{t.label}</Txt>
                <Sub>{`${o.people.length} ${o.people.length === 1 ? 'person' : 'people'}${leads.length ? ` \u00B7 Led by ${leads.join(', ')}` : ''}`}</Sub>
              </View>
            </TouchableOpacity>
            {o.people.length === 0 ? <Empty>No one in this team yet.</Empty> : o.people.map(p => (
              <Row key={p.user_id} left={<Txt size={14}>{p.full_name}{p.position_number ? `   #${p.position_number}` : ''}</Txt>} right={<Sub>{p.role_title || (p.is_lead ? 'Leader' : 'Team member')}</Sub>} />
            ))}
          </Card>
        )
      })}
    </>
  )
}

/* ───────── Person ───────── */
function PersonScreen({ hub, cfg, base, person, isLead, user, flash, reload, setSheet, open }) {
  const { colors } = useTheme()
  const tone = useTone()
  const note = base.notes[person.user_id] || { nickname: '', traits: [] }
  const [nick, setNick] = useState(note.nickname)
  const [traits, setTraits] = useState(note.traits)
  const [pos, setPos] = useState(person.position_number ? String(person.position_number) : '')
  const [newTrait, setNewTrait] = useState('')
  const [saving, setSaving] = useState(false)
  useEffect(() => { setNick(note.nickname); setTraits(note.traits); setPos(person.position_number ? String(person.position_number) : '') }, [person.user_id]) // eslint-disable-line react-hooks/exhaustive-deps
  const theirs = base.tasks.filter(t => t.assigned_to === person.user_id)
  const openTasks = theirs.filter(t => t.status !== 'done')
  const done = theirs.filter(t => t.status === 'done')
  const canEdit = isLead && person.user_id !== user?.id

  async function save() {
    setSaving(true)
    try {
      await saveNotes(hub, person.user_id, user.id, { nickname: nick, traits })
      const p = pos.trim() === '' ? null : Math.max(1, Math.min(99, parseInt(pos, 10) || 0)) || null
      await setPosition(hub, person.user_id, p)
      await reload(); flash('Saved')
    } catch (e) { flash(e?.message || 'Could not save that.') } finally { setSaving(false) }
  }
  async function remove() {
    try { await setReportsTo(hub, person.user_id, null); await reload(); flash(`${firstName(person.full_name)} is no longer in your team`) } catch (e) { flash(e?.message || 'Could not do that.') }
  }
  function addTrait() {
    const t = newTrait.trim()
    if (!t || traits.includes(t) || traits.length >= 8) return
    setTraits([...traits, t]); setNewTrait('')
  }
  return (
    <>
      <View style={{ flexDirection: 'row', alignItems: 'center', gap: 14 }}>
        <Avatar name={person.full_name} url={person.avatar_url} size={64} />
        <View style={{ flex: 1 }}>
          <Txt weight="serif" size={26}>{person.full_name}{person.position_number ? `  #${person.position_number}` : ''}</Txt>
          <Sub>{`${person.role_title || 'Team member'} \u00B7 ${cfg.label}`}</Sub>
        </View>
      </View>
      <KpiGrid>
        <Kpi label="Tasks done" value={done.length} sub="all time" />
        <Kpi label="Open tasks" value={openTasks.length} sub={openTasks.length ? 'in progress' : 'all clear'} />
      </KpiGrid>
      {canEdit ? (
        <Card title="Leader only">
          <View style={{ marginBottom: 8 }}><Pill tone="ok">Private</Pill></View>
          <Field label="Nickname"><Input value={nick} onChangeText={setNick} maxLength={40} placeholder="Add a nickname" /></Field>
          <Field label="Position number"><Input value={pos} onChangeText={v => setPos(v.replace(/\D/g, '').slice(0, 2))} keyboardType="number-pad" placeholder="1 to 99" /></Field>
          <Sub style={{ marginBottom: 6 }}>Traits</Sub>
          <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 6, marginBottom: 8 }}>
            {traits.map(t => (
              <TouchableOpacity key={t} onPress={() => setTraits(traits.filter(x => x !== t))} accessibilityLabel={`Remove ${t}`} style={{ flexDirection: 'row', alignItems: 'center', gap: 5, paddingHorizontal: 12, paddingVertical: 7, borderRadius: 999, backgroundColor: tone.s }}>
                <Txt weight="semi" size={13} color="#1E3A5F">{t}</Txt><X size={11} color="#1E3A5F" />
              </TouchableOpacity>
            ))}
          </View>
          <View style={{ flexDirection: 'row', gap: 8 }}>
            <View style={{ flex: 1 }}><Input value={newTrait} onChangeText={setNewTrait} maxLength={30} placeholder="Add a trait" onSubmitEditing={addTrait} /></View>
            <TouchableOpacity onPress={addTrait} style={{ paddingHorizontal: 16, borderRadius: 12, backgroundColor: tone.a, alignItems: 'center', justifyContent: 'center' }}><Txt weight="bold" size={14} color="#fff">Add</Txt></TouchableOpacity>
          </View>
          <Sub style={{ marginTop: 10 }}>{`Only you and the founder can see or change these. ${firstName(person.full_name)} cannot.`}</Sub>
          <Btn label={saving ? 'Saving...' : 'Save'} onPress={save} disabled={saving} />
        </Card>
      ) : null}
      <Card title={`${firstName(person.full_name)}'s tasks`} link={isLead ? 'Assign' : ''} onLink={() => setSheet({ type: 'task', assignee: person.user_id })}>
        {openTasks.length === 0 ? <Empty>Nothing open.</Empty> : openTasks.map(t => (
          <Row key={t.id} onPress={() => open(t)} left={<><Txt weight="semi" size={14}>{t.title}</Txt><Sub>{taskSub(hub, t)}</Sub></>} right={<Pill>{phaseOf(kindDef(hub, t.kind), t)}</Pill>} />
        ))}
      </Card>
      {isLead && person.reports_to === user?.id ? <Btn ghost label="Remove from my team" onPress={remove} style={{ marginTop: 0 }} /> : null}
    </>
  )
}

/* ───────── Tasks ───────── */
function TasksTab({ hub, base, user, toggleTask, open, setSheet, live }) {
  const tone = useTone()
  const [view, setView] = useState('list')
  const [who, setWho] = useState('all')
  const [kind, setKind] = useState('all')
  const kinds = kindsFor(hub).filter(k => base.tasks.some(t => (t.kind || 'general') === k.key))
  const tasks = (base.tasks || []).filter(t => (who === 'all' || t.assigned_to === user?.id) && (kind === 'all' || (t.kind || 'general') === kind))
  const cols = [['todo', 'To do'], ['in_progress', 'Doing'], ['done', 'Done']]
  const row = t => {
    const def = kindDef(hub, t.kind)
    const late = dueLabel(t).startsWith('Overdue')
    return (
      <Check48 key={t.id} done={t.status === 'done'} onToggle={() => toggleTask(t)} onOpen={() => open(t)} label={t.title}
        sub={[t.assignee_name && t.assignee_name !== 'Unassigned' ? t.assignee_name : 'Unassigned', def.key === 'general' ? '' : def.label, dueLabel(t), t.source === 'system' ? 'From UBP' : ''].filter(Boolean).join(' \u00B7 ')}
        right={<Pill tone={t.status === 'done' ? 'ok' : late ? 'warn' : 'wait'}>{phaseOf(def, t)}</Pill>} />
    )
  }
  return (
    <>
      <Chips value={who} onChange={setWho} options={[{ key: 'all', label: 'All tasks' }, { key: 'mine', label: 'Mine' }]} />
      <Chips value={view} onChange={setView} options={[{ key: 'list', label: 'List' }, { key: 'board', label: 'Board' }]} />
      {kinds.length > 1 ? <Chips value={kind} onChange={setKind} options={[{ key: 'all', label: 'Every type' }, ...kinds.map(k => ({ key: k.key, label: k.label }))]} /> : null}
      {live ? <Sub>{'\u25CF Live. Changes by your team appear here on their own.'}</Sub> : null}
      {view === 'list' ? (
        <Card>{tasks.length === 0 ? <Empty>No tasks yet. Tap + to add one.</Empty> : tasks.map(row)}</Card>
      ) : cols.map(([key, label]) => (
        <Card key={key} title={`${label} (${tasks.filter(t => t.status === key).length})`}>
          {tasks.filter(t => t.status === key).length === 0 ? <Empty>Empty.</Empty> : tasks.filter(t => t.status === key).map(row)}
        </Card>
      ))}
      <TouchableOpacity onPress={() => setSheet({ type: 'task' })} accessibilityLabel="Add a task" style={{ alignSelf: 'flex-end', width: 56, height: 56, borderRadius: 28, backgroundColor: tone.a, alignItems: 'center', justifyContent: 'center' }}>
        <Plus size={26} color="#fff" />
      </TouchableOpacity>
    </>
  )
}

function Assignees({ base, user, value, onChange }) {
  return (
    <Chips value={value || ''} onChange={onChange} options={[{ key: '', label: 'Nobody yet' }, { key: user?.id || 'me', label: 'Me' }, ...base.team.filter(t => t.user_id !== user?.id).map(t => ({ key: t.user_id, label: t.full_name }))]} />
  )
}

function TaskSheet({ hub, base, user, onClose, flash, preset, onCreated }) {
  const kinds = kindsFor(hub)
  const [kind, setKind] = useState(kinds[0].key)
  const [title, setTitle] = useState('')
  const [assignee, setAssignee] = useState(preset || user?.id || '')
  const [due, setDue] = useState('')
  const [notes, setNotes] = useState('')
  const [busy, setBusy] = useState(false)
  const def = kindDef(hub, kind)
  async function submit() {
    if (!title.trim()) return
    if (due && !isDateStr(due)) { flash('Write the date as YYYY-MM-DD, for example 2026-12-30.'); return }
    setBusy(true)
    try {
      const phase = def.phases[0]
      const id = await createPortalTask(hub, { title: title.trim(), kind, phase, status: statusForPhase(def, phase), targetDate: due || null, assignedTo: assignee || null, description: notes })
      const who = assignee ? base.team.find(t => t.user_id === assignee) : null
      onCreated({
        id, team: hub, title: title.trim(), description: notes || null, status: statusForPhase(def, phase), batch_label: null, target_date: due || null,
        assigned_to: assignee || null, assignee_name: who?.full_name || (assignee === user?.id ? 'You' : 'Unassigned'), kind, phase,
        created_at: new Date().toISOString(), updated_at: new Date().toISOString(), source: 'user',
      })
      onClose(); flash('Task added')
    } catch (e) { flash(e?.message || 'Could not add that task.') } finally { setBusy(false) }
  }
  return (
    <Sheet title="New task" onClose={onClose}>
      <Field label="Type"><Chips value={kind} onChange={setKind} options={kinds.map(k => ({ key: k.key, label: k.label }))} /></Field>
      <Sub style={{ marginTop: -6, marginBottom: 12 }}>{`Phases: ${def.phases.join(', ')}`}</Sub>
      <Field label="What needs doing"><Input value={title} onChangeText={setTitle} placeholder="For example: follow up with 4 student unions" /></Field>
      <Field label="Assign to"><Assignees base={base} user={user} value={assignee} onChange={setAssignee} /></Field>
      <Field label="Due date (optional, YYYY-MM-DD)"><Input value={due} onChangeText={setDue} placeholder="2026-12-30" autoCapitalize="none" keyboardType="numbers-and-punctuation" maxLength={10} /></Field>
      <Field label="Notes (optional)"><Input value={notes} onChangeText={setNotes} multiline /></Field>
      <Btn label={busy ? 'Adding...' : 'Add task'} onPress={submit} disabled={busy || !title.trim()} />
    </Sheet>
  )
}

function TaskDetail({ hub, base, user, task, onClose, changeTask }) {
  const tone = useTone()
  const { colors } = useTheme()
  const def = kindDef(hub, task.kind)
  const phase = phaseOf(def, task)
  const idx = def.phases.indexOf(phase)
  const next = def.phases[idx + 1]
  const [title, setTitle] = useState(task.title)
  const [notes, setNotes] = useState(task.description || '')
  const [assignee, setAssignee] = useState(task.assigned_to || '')
  const [due, setDue] = useState(task.target_date || '')
  useEffect(() => { setDue(task.target_date || '') }, [task.target_date])
  const setPhase = p => changeTask(task, { phase: p, status: statusForPhase(def, p) })
  const extend = days => {
    const from = task.target_date && task.target_date > todayStr() ? task.target_date : todayStr()
    changeTask(task, { target_date: addDays(from, days) }, { extended: true })
  }
  function save() {
    const patch = {}
    if (title.trim() && title.trim() !== task.title) patch.title = title.trim()
    if ((notes || '') !== (task.description || '')) patch.description = notes
    if ((assignee || '') !== (task.assigned_to || '')) { patch.assigned_to = assignee || null; patch.assignee_name = base.team.find(t => t.user_id === assignee)?.full_name || (assignee === user?.id ? 'You' : 'Unassigned') }
    if ((due || '') !== (task.target_date || '') && (due === '' || isDateStr(due))) patch.target_date = due || null
    if (Object.keys(patch).length) changeTask(task, patch)
    onClose()
  }
  return (
    <Sheet title={def.key === 'general' ? 'Task' : def.label} onClose={save}>
      <Field label="Task"><Input value={title} onChangeText={setTitle} maxLength={140} /></Field>
      <Sub style={{ marginBottom: 6 }}>Phase</Sub>
      <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 6 }}>
        {def.phases.map((p, i) => (
          <TouchableOpacity key={p} onPress={() => setPhase(p)} accessibilityState={{ selected: i === idx }}
            style={{ paddingHorizontal: 13, paddingVertical: 8, borderRadius: 999, borderWidth: 1, borderColor: i <= idx ? tone.a : colors.border, backgroundColor: i === idx ? tone.a : i < idx ? tone.s : colors.surfaceAlt }}>
            <Txt weight="semi" size={13} color={i === idx ? '#fff' : i < idx ? '#1E3A5F' : colors.textPrimary}>{p}</Txt>
          </TouchableOpacity>
        ))}
      </View>
      {next ? (
        <Btn label={idx + 1 === def.phases.length - 1 ? `Finish: ${next}` : `Move to ${next}`} onPress={() => setPhase(next)} />
      ) : (
        <Btn ghost label="Reopen this task" onPress={() => setPhase(def.phases[Math.max(0, def.phases.length - 2)])} />
      )}
      <Sub style={{ marginTop: 16, marginBottom: 6 }}>{`Due ${task.target_date ? niceDate(task.target_date) : '(no date)'}${task.extended_count ? ` \u00B7 extended ${task.extended_count} time${task.extended_count === 1 ? '' : 's'}` : ''}`}</Sub>
      <Chips value="" onChange={k => extend(Number(k))} options={[{ key: '1', label: '+1 day' }, { key: '3', label: '+3 days' }, { key: '7', label: '+1 week' }]} />
      <View style={{ height: 12 }} />
      <Field label="Pick a date (YYYY-MM-DD)"><Input value={due} onChangeText={setDue} placeholder="2026-12-30" autoCapitalize="none" keyboardType="numbers-and-punctuation" maxLength={10} /></Field>
      <Field label="Assigned to"><Assignees base={base} user={user} value={assignee} onChange={setAssignee} /></Field>
      <Field label="Notes"><Input value={notes} onChangeText={setNotes} multiline placeholder="Add an update" /></Field>
      {task.source === 'system' ? <Sub>From UBP. Added by the system, and closed automatically when the real thing is done.</Sub> : null}
      <Btn label="Save and close" onPress={save} />
    </Sheet>
  )
}

function AddPersonSheet({ hub, base, user, onClose, flash, reload }) {
  const options = base.team.filter(t => !t.is_lead && t.user_id !== user?.id && t.reports_to !== user?.id)
  async function add(p) {
    try { await setReportsTo(hub, p.user_id, user.id); await reload(); onClose(); flash(`${firstName(p.full_name)} added to your team`) } catch (e) { flash(e?.message || 'Could not add them.') }
  }
  return (
    <Sheet title="Add someone to my team" onClose={onClose}>
      {options.length === 0 ? <Empty>Everyone on this team is already with you.</Empty> : options.map(p => <Opt key={p.user_id} onPress={() => add(p)}>{`${p.full_name}${p.role_title ? ` \u00B7 ${p.role_title}` : ''}`}</Opt>)}
    </Sheet>
  )
}

/* ───────── Reports ───────── */
function ReportsTab({ cfg, kpis, base, openCount, classic }) {
  const byStatus = s => base.tasks.filter(t => t.status === s).length
  const doneBy = Object.values(base.tasks.filter(t => t.status === 'done' && t.assignee_name).reduce((m, t) => { m[t.assignee_name] = m[t.assignee_name] || { label: t.assignee_name, value: 0 }; m[t.assignee_name].value += 1; return m }, {})).sort((x, y) => y.value - x.value)
  return (
    <>
      <Txt weight="serif" size={28}>{`${cfg.label} numbers`}</Txt>
      {!kpis ? <Card><Sub>Loading the numbers...</Sub></Card> : kpis.reports.map(r => <ChartCard key={r.title} c={r} />)}
      {doneBy.length ? <Card title="Who did what"><Bars rows={doneBy} /></Card> : null}
      <Card title="Team tasks">
        <Bars rows={[{ label: 'To do', value: byStatus('todo') }, { label: 'Doing', value: byStatus('in_progress') }, { label: 'Done', value: byStatus('done') }]} />
        <Sub style={{ marginTop: 8 }}>{`${openCount} open across the team.`}</Sub>
      </Card>
      {classic ? (
        <Card title="Detailed numbers">
          <Sub>The longer report with every chart, the register tables and the team tools for this dashboard.</Sub>
          <Btn ghost label="Open the detailed dashboard" onPress={classic} />
        </Card>
      ) : null}
    </>
  )
}

/* ───────── Me ───────── */
function MeTab({ hub, cfg, user, me, roleTitle, isLead, otherHubs, goHub, flash, reload }) {
  const [roleName, setRoleName] = useState('')
  const [busy, setBusy] = useState(false)
  async function saveRole() {
    setBusy(true)
    try { const n = await setTeamRoleName(hub, roleName); await reload(); flash(n ? `Role name set for ${n} ${n === 1 ? 'person' : 'people'}` : 'Add people to your team first') } catch (e) { flash(e?.message || 'Could not save that.') } finally { setBusy(false) }
  }
  return (
    <>
      <View style={{ flexDirection: 'row', alignItems: 'center', gap: 14 }}>
        <Avatar name={me?.full_name || user?.email} url={me?.avatar_url} size={64} />
        <View style={{ flex: 1 }}><Txt weight="serif" size={26}>{me?.full_name || firstName(user?.email)}</Txt><Sub>{`${roleTitle} \u00B7 ${cfg.label}`}</Sub></View>
      </View>
      <Card title="Account"><KeyRows rows={[['Email', user?.email || ''], ['Team', cfg.label], ['Role', roleTitle]]} /></Card>
      {isLead ? (
        <Card title="Team settings">
          <Field label="Role name for everyone under me"><Input value={roleName} onChangeText={setRoleName} placeholder="For example: Associate" maxLength={50} /></Field>
          <Btn label={busy ? 'Saving...' : 'Give this role name to my team'} onPress={saveRole} disabled={busy || !roleName.trim()} style={{ marginTop: 0 }} />
        </Card>
      ) : null}
      {otherHubs.length ? <Card title="Switch team">{otherHubs.map(h => <Opt key={h.key} onPress={() => goHub(h.key)}>{h.label}</Opt>)}</Card> : null}
    </>
  )
}
