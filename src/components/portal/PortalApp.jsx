import { useCallback, useEffect, useMemo, useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { ChevronDown, Plus, Sun, Moon, ArrowLeft, Lock, X, LogOut, House, Users, ListChecks, ChartColumn, UserRound, ArrowLeftRight, Globe, SlidersHorizontal } from 'lucide-react'
import './portal.css'
import { PORTAL_HUBS, PALETTE, OVERVIEW_TEAMS, heroInk } from './hubs'
import { loadHubRaw, buildHubKpis } from './kpis'
import { kindsFor, kindDef, phaseOf, statusForPhase, lastPhase } from './teamConfig'
import { loadPortalBase, loadOverviewTeams, saveNotes, setPosition, setReportsTo, setTeamRoleName, createPortalTask, updatePortalTask, watchTasks } from './data'
import { getTeamTasks } from '../../lib/studioMetrics'
import { Avatar, Pill, Kpi, Card, Empty, Sheet, Check48, ItemList, Bars, Line, Donut, Rows, UbpWordmark } from './ui'
import { PriorityMark } from '../priority/PriorityShell'
import ToolsScreen from './Tools'
import { useAuth } from '../../context/AuthContext'
import { supabase } from '../../lib/supabase'
import { useStudioTheme } from '../studio/useStudioTheme'
import { hubsAccessibleTo } from '../studio/hubRegistry'
import { LAUNCH_DATE_TEXT } from '../../config/launch'
import { useLaunch } from '../../config/useLaunch'

// The order teams are always listed in.
const HUB_ORDER = ['outreach', 'marketing', 'finance', 'tech', 'legal', 'operations', 'handler', 'founder', 'co_director']
const TABS = [
  { key: 'home', label: 'Home', Icon: House },
  { key: 'team', label: 'My team', Icon: Users },
  { key: 'tasks', label: 'Tasks', Icon: ListChecks },
  { key: 'reports', label: 'Reports', Icon: ChartColumn },
  { key: 'me', label: 'Me', Icon: UserRound },
]
// Founder, Co-Director and Operations also get the Tools tab (switches, and the tools added after it).
const TOOLS_TAB = { key: 'tools', label: 'Tools', Icon: SlidersHorizontal }
const TOOLS_HUBS = ['founder', 'co_director', 'operations']

function greetingWord() {
  const h = new Date().getHours()
  return h < 12 ? 'Good morning' : h < 18 ? 'Good afternoon' : 'Good evening'
}
// The personal note you wrote for this person, else your note for the team. If there is neither, nothing shows.
function greetingNote(greeting) {
  if (!greeting?.message) return null
  return { text: greeting.message, label: greeting.source === 'user' ? 'A note for you' : greeting.source === 'team' ? 'From the team' : 'Welcome back' }
}
const LAUNCH_DAY = new Date(2026, 11, 26)
function daysToLaunch() {
  const now = new Date()
  return Math.ceil((LAUNCH_DAY - new Date(now.getFullYear(), now.getMonth(), now.getDate())) / 86400000)
}
function LaunchCountdown() {
  const days = daysToLaunch()
  const live = days <= 0
  return (
    <div className="countdown" role="status" aria-label={live ? 'UBP has launched' : `${days} days until UBP launches`}>
      <div className="cdn"><b>{live ? 'Live' : days}</b>{live ? null : <span>{days === 1 ? 'day' : 'days'}</span>}</div>
      <div className="cdt"><div className="cdh">{live ? 'UBP has launched' : 'Until UBP launches'}</div><div className="cds">Saturday 26 December 2026</div></div>
    </div>
  )
}
const firstName = n => String(n || '').trim().split(/\s+/)[0] || 'there'

export default function PortalApp({ hub }) {
  const cfg = PORTAL_HUBS[hub]
  const { user, roles } = useAuth()
  const { isDark, toggle } = useStudioTheme()
  const navigate = useNavigate()
  const [tab, setTab] = useState('home')
  const [personId, setPersonId] = useState(null)
  const [base, setBase] = useState(null)
  const [raw, setRaw] = useState(null)
  const [overview, setOverview] = useState(null)
  const [error, setError] = useState('')
  const [sheet, setSheet] = useState(null)
  const [toast, setToast] = useState('')
  const [live, setLive] = useState(false)

  const flash = useCallback(msg => { setToast(msg); setTimeout(() => setToast(''), 2600) }, [])

  const reload = useCallback(async () => {
    setError('')
    try { setBase(await loadPortalBase(hub)) } catch (e) { setError(e?.message || 'Could not load your team.') }
  }, [hub])

  useEffect(() => {
    setBase(null); setRaw(null); setOverview(null); setTab('home'); setPersonId(null); setLive(false); reload(); loadHubRaw(hub).then(setRaw)
    if (PORTAL_HUBS[hub].overview) loadOverviewTeams(OVERVIEW_TEAMS).then(setOverview)
  }, [hub, reload])

  // Live: when anyone on the team adds or moves a task, the list and the numbers update on their own.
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
    const slow = setInterval(() => { if (!document.hidden) loadHubRaw(hub).then(r => setRaw(r)) }, 90000)
    return () => { clearTimeout(timer); clearInterval(slow); off() }
  }, [hub])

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
  const otherHubs = useMemo(() => {
    const list = [...hubsAccessibleTo(roles, hub)]
    // Operations has its own dashboard but is not in the shared hub list yet.
    if (hub !== 'operations' && (roles || []).some(r => ['operations', 'founder', 'admin', 'co_director'].includes(r)) && !list.some(h => h.key === 'operations')) {
      list.push({ key: 'operations', label: 'Operations', path: '/admin/operations' })
    }
    return list.sort((a, b) => HUB_ORDER.indexOf(a.key) - HUB_ORDER.indexOf(b.key))
  }, [roles, hub])

  const tk = new Date().toISOString().slice(0, 10)
  const myTasks = useMemo(() => (base?.tasks || []).filter(t => t.assigned_to === user?.id && t.status !== 'done'), [base, user])
  const openCount = (base?.tasks || []).filter(t => t.status !== 'done').length
  const incoming = (base?.requests || []).filter(r => r.status === 'pending' && r.direction === 'incoming')
  const needs = myTasks.length + incoming.length
  const dueToday = myTasks.filter(t => t.target_date && t.target_date <= tk).length

  // Change a task: the screen updates straight away, then the database confirms.
  async function changeTask(t, patch, extra = {}) {
    const prev = base.tasks
    setBase(b => ({ ...b, tasks: b.tasks.map(x => (x.id === t.id ? { ...x, ...patch, updated_at: new Date().toISOString() } : x)) }))
    try {
      await updatePortalTask(t.id, extra.api || {
        phase: patch.phase, status: patch.status, targetDate: patch.target_date, clearDate: patch.target_date === null,
        extended: extra.extended, title: patch.title, description: patch.description, assignedTo: patch.assigned_to, clearAssigned: patch.assigned_to === null,
      })
    } catch (e) {
      setBase(b => ({ ...b, tasks: prev })); flash(e?.message || 'Could not update that task.')
    }
  }

  function toggleTask(t) {
    const def = kindDef(hub, t.kind)
    if (t.status === 'done') {
      const back = def.phases[Math.max(0, def.phases.length - 2)]
      changeTask(t, { phase: back, status: statusForPhase(def, back) })
    } else {
      changeTask(t, { phase: lastPhase(def), status: 'done' })
    }
  }

  const person = personId ? base?.team.find(t => t.user_id === personId) : null
  const open = t => setSheet({ type: 'detail', id: t.id })

  return (
    <div className="pt" data-theme={isDark ? 'dark' : 'light'} data-hub={hub} style={{ '--hub': PALETTE[hub].a, '--hub-deep': PALETTE[hub].d, '--hub-soft': PALETTE[hub].s, '--hub-mid': PALETTE[hub].m, '--hub-ink': hub === 'co_director' ? '#070707' : heroInk(PALETTE[hub].a), '--hub-text': PALETTE[hub].d }}>
      <div className="app" data-testid="portal-app">
        <div className="bar gutter">
          <div className="sl">
            {person ? (
              <button type="button" className="ibtn" onClick={() => setPersonId(null)} aria-label="Back"><ArrowLeft size={20} /></button>
            ) : hub === 'co_director' ? (
              <Link to="/" className="brand priobrand" aria-label="Priority"><PriorityMark size={34} /><span className="chrome pword">Priority</span></Link>
            ) : (
              <Link to="/" className="brand" aria-label="UBP home"><UbpWordmark height={34} /></Link>
            )}
          </div>
          <button type="button" className="title" onClick={() => otherHubs.length && setSheet('hubs')} aria-label="Switch team" style={{ cursor: otherHubs.length ? 'pointer' : 'default' }}>
            {person ? firstName(person.full_name) : cfg.label}
            {!person && otherHubs.length ? <ChevronDown size={16} /> : null}
          </button>
          <div className="sr"><button type="button" className="ibtn" onClick={toggle} aria-label={isDark ? 'Switch to light' : 'Switch to dark'}>{isDark ? <Sun size={18} /> : <Moon size={18} />}</button></div>
        </div>

        <div className="content gutter">
          {error ? (
            <Card title="Could not load">
              <p className="note">{error}</p>
              <button type="button" className="btn wide" onClick={reload}>Try again</button>
            </Card>
          ) : !base ? (
            <Card><p className="note" style={{ margin: 0 }}>Loading your {cfg.label} team...</p></Card>
          ) : person ? (
            <PersonScreen {...{ hub, cfg, base, person, isLead, user, flash, reload, setSheet, open }} />
          ) : tab === 'home' ? (
            <HomeScreen {...{ hub, cfg, base, kpis, me, roleTitle, isLead, myTeam, myTasks, incoming, needs, dueToday, user, toggleTask, open, setTab, setPersonId, overview, navigate, live }} />
          ) : tab === 'team' && cfg.overview ? (
            <OverviewTeams {...{ overview, navigate }} />
          ) : tab === 'team' ? (
            <TeamScreen {...{ hub, cfg, base, isLead, myTeam, me, setPersonId, setSheet, flash, reload }} />
          ) : tab === 'tasks' ? (
            <TasksScreen {...{ hub, base, user, toggleTask, open, setSheet, live }} />
          ) : tab === 'tools' && TOOLS_HUBS.includes(hub) ? (
            <ToolsScreen {...{ hub, flash }} />
          ) : tab === 'reports' ? (
            <ReportsScreen {...{ cfg, kpis, base, openCount }} />
          ) : (
            <MeScreen {...{ hub, cfg, user, me, roleTitle, isLead, otherHubs, isDark, toggle, navigate, flash, reload }} />
          )}
        </div>

        {sheet === 'hubs' && (
          <Sheet title="Switch team" onClose={() => setSheet(null)}>
            {otherHubs.map(h => (
              <button key={h.key} type="button" className="opt optrow" onClick={() => { setSheet(null); navigate(h.path) }}><i className="dot" style={{ background: PALETTE[h.key]?.a || 'var(--hub)' }} />{h.label}</button>
            ))}
          </Sheet>
        )}
        {sheet && typeof sheet === 'object' && sheet.type === 'task' && (
          <TaskSheet {...{ hub, base, user, onClose: () => setSheet(null), flash, preset: sheet.assignee, onCreated: t => setBase(b => ({ ...b, tasks: [t, ...b.tasks] })) }} />
        )}
        {sheet && typeof sheet === 'object' && sheet.type === 'detail' && base?.tasks.find(t => t.id === sheet.id) && (
          <TaskDetail {...{ hub, base, user, task: base.tasks.find(t => t.id === sheet.id), onClose: () => setSheet(null), changeTask }} />
        )}
        {sheet && typeof sheet === 'object' && sheet.type === 'add' && (
          <AddPersonSheet {...{ hub, base, user, onClose: () => setSheet(null), flash, reload }} />
        )}
        {toast ? <div className="toast" role="status">{toast}</div> : null}

        <nav className="nav" aria-label="Portal sections">
          <div className="navhead">
            <Avatar name={me?.full_name || user?.email} url={me?.avatar_url} accent={cfg.accent} size={40} />
            <div className="navwho"><div className="nn">{base?.display?.greeting_name || firstName(me?.full_name || user?.user_metadata?.full_name || user?.email)}</div><div className="nr">{roleTitle}</div></div>
          </div>
          {(TOOLS_HUBS.includes(hub) ? [...TABS.slice(0, 4), TOOLS_TAB, TABS[4]] : TABS).map(({ key, label: l, Icon }) => { const label = key === 'team' && cfg.overview ? 'Teams' : l; return (
            <button key={key} type="button" className={tab === key && !person ? 'on' : ''} onClick={() => { setPersonId(null); setTab(key) }} aria-current={tab === key && !person ? 'page' : undefined}>
              <span className="navl"><Icon size={19} strokeWidth={2} aria-hidden="true" /><span>{label}</span></span>
              {key === 'tasks' && base && needs > 0 ? <span className="nbadge" aria-label={`${needs} for you`}>{needs}</span> : null}
            </button>
          ) })}
          <div className="navfoot">
            {otherHubs.length ? <button type="button" className="navlink" onClick={() => setSheet('hubs')}><ArrowLeftRight size={17} aria-hidden="true" />Switch team</button> : null}
            <Link to="/" className="navlink"><Globe size={17} aria-hidden="true" />Back to the website</Link>
            <button type="button" className="navlink" onClick={toggle}>{isDark ? <Sun size={17} aria-hidden="true" /> : <Moon size={17} aria-hidden="true" />}{isDark ? 'Light mode' : 'Dark mode'}</button>
          </div>
        </nav>
      </div>
    </div>
  )
}

const todayStr = () => new Date().toISOString().slice(0, 10)
const addDays = (dateStr, days) => { const d = new Date(`${dateStr}T12:00:00`); d.setDate(d.getDate() + days); return d.toISOString().slice(0, 10) }
const niceDate = s => (s ? new Date(`${s}T12:00:00`).toLocaleDateString('en-IE', { day: 'numeric', month: 'short' }) : '')
function dueLabel(t) {
  if (!t.target_date || t.status === 'done') return ''
  const tk = todayStr()
  if (t.target_date < tk) return `Overdue, ${niceDate(t.target_date)}`
  if (t.target_date === tk) return 'Due today'
  return `Due ${niceDate(t.target_date)}`
}

/* ───────── Home ───────── */
function HomeScreen({ hub, cfg, base, kpis, me, roleTitle, isLead, myTeam, myTasks, incoming, needs, dueToday, user, toggleTask, open, setTab, setPersonId, overview, navigate, live }) {
  const first = base.display?.greeting_name || firstName(me?.full_name || user?.user_metadata?.full_name || user?.email)
  const nick = base.display?.leader_nickname || ''
  const tasksByUser = id => base.tasks.filter(t => t.assigned_to === id && t.status !== 'done').length
  const summary = [
    needs ? `${needs} thing${needs === 1 ? '' : 's'} need you` : 'Nothing needs you right now',
    dueToday ? `${dueToday} due today` : '',
    cfg.overview ? (overview ? `${overview.length} teams, ${overview.reduce((s, o) => s + o.people.length, 0)} people` : '') : isLead ? `${myTeam.length} ${myTeam.length === 1 ? 'person' : 'people'} in your team` : '',
  ].filter(Boolean).join(' · ')
  return (
    <>
      <div className="greet">
<div className="eyerow">
                  <div className="eyebrow">{[cfg.overview ? cfg.label : `${cfg.label} team`, roleTitle.toLowerCase() === cfg.label.toLowerCase() ? '' : roleTitle, isLead && !cfg.overview && !/lead/i.test(roleTitle) ? 'Leader' : ''].filter(Boolean).join(' · ')}</div>
          {nick ? <span className="nick" title="Your nickname">{nick}</span> : null}
        </div>
        <h1 className="h1">{greetingWord()}, {first}</h1>
        <div className="sub">{summary}{live ? <span className="livedot" title="Updating live"><i />Live</span> : null}</div>
      </div>
      {!cfg.overview ? <LaunchCountdown /> : null}
      {(() => { const g = greetingNote(base.greeting); return !g ? null : (
        <figure className="gnote">
          <div className="gl">{g.label}{roleTitle ? ` · ${roleTitle}` : ''}</div>
          <blockquote>{g.text}</blockquote>
        </figure>
      ) })()}

      <div className="kpis">
        {(kpis?.home || (kpis ? [] : [{}, {}, {}, {}])).map((k, i) => (
          k.label ? <Kpi key={k.label} {...k} /> : <div key={i} className="kpi"><div className="l">&nbsp;</div><div className="v">-</div></div>
        ))}
      </div>
      {kpis?.failed ? <p className="note">Some numbers could not load. Try again in a minute.</p> : null}
      {cfg.overview && kpis?.switcher ? <SwitchChart tabs={kpis.switcher} /> : null}
      {cfg.overview && kpis?.cards ? kpis.cards.map(c => <ChartCard key={c.title} c={c} />) : null}
      {(kpis?.charts || []).map(c => <ChartCard key={c.title} c={c} />)}

      {cfg.overview && overview ? (
        <Card half title="Teams" link="All teams" onLink={() => setTab('team')}>
          {overview.map(o => <button type="button" key={o.hub} className="li btnrow" onClick={() => navigate(PORTAL_HUBS[o.hub].path)}><span className="av" style={{ background: PORTAL_HUBS[o.hub].accent, color: '#fff' }}>{PORTAL_HUBS[o.hub].label[0]}</span><div className="m"><div className="t">{PORTAL_HUBS[o.hub].label}</div><div className="s">{o.people.length} {o.people.length === 1 ? 'person' : 'people'}</div></div></button>)}
        </Card>
      ) : null}

      {(cfg.key === 'handler' || cfg.key === 'operations') ? (
        <Card half title="The queue"><p className="note" style={{ margin: 0 }}>Claim, review and deliver tickets in the full queue.</p><Link to="/handler/queue/classic" className="btn wide linkbtn">Open the ticket queue</Link></Card>
      ) : null}

      {isLead && !cfg.overview && (
        <Card half title="My team today" link="See all" onLink={() => setTab('team')}>
          {myTeam.length === 0 ? <Empty>No one is in your team yet. Add people from My team.</Empty> : myTeam.slice(0, 4).map(p => (
            <button type="button" key={p.user_id} className="li btnrow" onClick={() => { setPersonId(p.user_id) }}>
              <Avatar name={p.full_name} url={p.avatar_url} accent={cfg.accent} />
              <div className="m"><div className="t">{p.full_name}</div><div className="s">{p.role_title || 'Team member'}</div></div>
              <Pill tone={tasksByUser(p.user_id) ? 'warn' : 'ok'}>{tasksByUser(p.user_id)} open</Pill>
            </button>
          ))}
        </Card>
      )}

      <Card half title="Needs me" link="All tasks" onLink={() => setTab('tasks')}>
        {myTasks.length === 0 && incoming.length === 0 ? <Empty>You are all caught up.</Empty> : null}
        {myTasks.slice(0, 5).map(t => (
          <Check48 key={t.id} done={false} onToggle={() => toggleTask(t)} onOpen={() => open(t)} label={t.title} sub={taskSub(hub, t)} right={<Pill tone={dueLabel(t).startsWith('Overdue') ? 'warn' : 'wait'}>{phaseOf(kindDef(hub, t.kind), t)}</Pill>} />
        ))}
        {incoming.slice(0, 3).map(r => (
          <div className="row" key={r.id}><span style={{ fontSize: 14 }}>Request from {r.requester_team}: {r.message}</span><Pill tone="warn">Review</Pill></div>
        ))}
      </Card>

      <Card half title="Team goals">
        {base.goals.length === 0 ? <Empty>No goals set this month.</Empty> : base.goals.slice(0, 4).map(g => {
          const target = Number(g.target_value) || 0, cur = Number(g.current_value) || 0
          const pctDone = target > 0 ? Math.min(100, Math.round((cur / target) * 100)) : 0
          return (
            <div key={g.id} style={{ marginTop: 10 }}>
              <div className="goalrow"><span>{g.title}</span><b>{cur} of {target}{g.target_unit ? ` ${g.target_unit}` : ''}</b></div>
              <div className="hbar"><i style={{ width: `${pctDone}%` }} /></div>
            </div>
          )
        })}
      </Card>

    </>
  )
}

function taskSub(hub, t) {
  const def = kindDef(hub, t.kind)
  return [def.key === 'general' ? '' : def.label, dueLabel(t), t.source === 'system' ? 'From UBP' : ''].filter(Boolean).join(' · ')
}

/* ───────── My team ───────── */
function TeamScreen({ cfg, base, isLead, myTeam, me, setPersonId, setSheet }) {
  const mine = myTeam
  const tasksByUser = id => base.tasks.filter(t => t.assigned_to === id && t.status !== 'done').length
  const roleNames = [...new Set(mine.map(p => p.role_title).filter(Boolean))]
  return (
    <>
      <div className="kpis">
        <Kpi label={isLead ? 'People under me' : 'My teammates'} value={mine.length} sub={`${cfg.label} team`} />
        <Kpi label="Role name" value={me?.role_title ? me.role_title.split(' ').slice(0, 2).join(' ') : roleNames[0] || 'Team member'} sub={isLead ? 'set in Me' : ''} />
      </div>
      {isLead ? (
        <div className="note" style={{ display: 'flex', gap: 8, alignItems: 'flex-start', background: 'var(--info-bg)', borderRadius: 12, padding: 10 }}>
          <Lock size={14} style={{ flex: 'none', marginTop: 2 }} />
          <span>Nicknames and traits are only visible to you and the founder. Position numbers are visible to everyone on the team.</span>
        </div>
      ) : null}
      <Card>
        {mine.length === 0 ? <Empty>{isLead ? 'No one is on your team yet. Add someone below.' : 'No teammates to show yet.'}</Empty> : mine.map(p => (
          <button type="button" key={p.user_id} className="li" style={{ width: '100%', border: 0, background: 'transparent', textAlign: 'left', borderTop: '1px solid var(--line)' }} onClick={() => setPersonId(p.user_id)}>
            <Avatar name={p.full_name} url={p.avatar_url} accent={cfg.accent} />
            <div className="m">
              <div className="t">{p.full_name}{p.position_number ? <span className="pill wait" style={{ marginLeft: 8 }}>{p.position_number}</span> : null}</div>
              <div className="s">{p.role_title || 'Team member'}</div>
            </div>
            <Pill tone={tasksByUser(p.user_id) ? 'warn' : 'ok'}>{tasksByUser(p.user_id)} open</Pill>
          </button>
        ))}
      </Card>
      {isLead ? <button type="button" className="btn wide" onClick={() => setSheet({ type: 'add' })}>Add someone to my team</button> : null}
    </>
  )
}

/* ───────── Founder and Co-Director: every team ───────── */
function OverviewTeams({ overview, navigate }) {
  return (
    <>
      <div className="h1" style={{ fontSize: 28 }}>Teams</div>
      {!overview ? <Card><p className="note" style={{ margin: 0 }}>Loading the teams...</p></Card> : overview.map(o => {
        const t = PORTAL_HUBS[o.hub]
        const leads = o.people.filter(p => p.is_lead).map(p => p.full_name)
        return (
          <Card key={o.hub}>
            <button type="button" className="li" style={{ width: '100%', border: 0, background: 'transparent', textAlign: 'left', padding: 0 }} onClick={() => navigate(t.path)}>
              <span className="av" style={{ background: t.accent, color: '#fff' }}>{t.label[0]}</span>
              <div className="m"><div className="t">{t.label}</div><div className="s">{o.people.length} {o.people.length === 1 ? 'person' : 'people'}{leads.length ? ` \u00b7 Led by ${leads.join(', ')}` : ''}</div></div>
            </button>
            {o.people.length === 0 ? <Empty>No one in this team yet.</Empty> : o.people.map(p => (
              <div className="row" key={p.user_id}><span style={{ fontSize: 14 }}>{p.full_name}{p.position_number ? <span className="pill wait" style={{ marginLeft: 8 }}>{p.position_number}</span> : null}</span><span className="sub">{p.role_title || (p.is_lead ? 'Leader' : 'Team member')}</span></div>
            ))}
          </Card>
        )
      })}
    </>
  )
}

/* ───────── Person ───────── */
function PersonScreen({ hub, cfg, base, person, isLead, user, flash, reload, setSheet, open }) {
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
      <div style={{ display: 'flex', alignItems: 'center', gap: 14 }}>
        <Avatar name={person.full_name} url={person.avatar_url} accent={cfg.accent} size={64} />
        <div>
          <div className="h1" style={{ fontSize: 26 }}>{person.full_name}{person.position_number ? <span className="pill wait" style={{ marginLeft: 8, fontSize: 14, verticalAlign: 'middle' }}>{person.position_number}</span> : null}</div>
          <div className="sub">{person.role_title || 'Team member'} {'·'} {cfg.label}</div>
        </div>
      </div>
      <div className="kpis">
        <Kpi label="Tasks done" value={done.length} sub="all time" />
        <Kpi label="Open tasks" value={openTasks.length} sub={openTasks.length ? 'in progress' : 'all clear'} />
      </div>

      {canEdit ? (
        <Card title="Leader only">
          <div style={{ display: 'flex', alignItems: 'center', gap: 6, marginBottom: 8 }}><Pill tone="ok"><Lock size={11} style={{ verticalAlign: '-1px' }} /> Private</Pill></div>
          <label className="f">Nickname<input className="in" value={nick} onChange={e => setNick(e.target.value)} maxLength={40} placeholder="Add a nickname" /></label>
          <label className="f">Position number<input className="in" inputMode="numeric" value={pos} onChange={e => setPos(e.target.value.replace(/\D/g, '').slice(0, 2))} placeholder="1 to 99" /></label>
          <div className="k sub" style={{ marginBottom: 6 }}>Traits</div>
          <div className="chips">
            {traits.map(t => <button key={t} type="button" className="chip" onClick={() => setTraits(traits.filter(x => x !== t))} aria-label={`Remove ${t}`}>{t} <X size={11} style={{ verticalAlign: '-1px' }} /></button>)}
          </div>
          <div style={{ display: 'flex', gap: 8 }}>
            <input className="in" value={newTrait} onChange={e => setNewTrait(e.target.value)} onKeyDown={e => { if (e.key === 'Enter') { e.preventDefault(); addTrait() } }} maxLength={30} placeholder="Add a trait" />
            <button type="button" className="btn" onClick={addTrait}>Add</button>
          </div>
          <p className="note" style={{ margin: '10px 0 0' }}>Only you and the founder can see or change these. {firstName(person.full_name)} cannot.</p>
          <button type="button" className="btn wide" onClick={save} disabled={saving}>{saving ? 'Saving...' : 'Save'}</button>
        </Card>
      ) : null}

      <Card title={`${firstName(person.full_name)}'s tasks`} link={isLead ? 'Assign' : ''} onLink={() => setSheet({ type: 'task', assignee: person.user_id })}>
        {openTasks.length === 0 ? <Empty>Nothing open.</Empty> : openTasks.map(t => (
          <button type="button" className="li btnrow" key={t.id} onClick={() => open(t)}><div className="m"><div className="t wrap">{t.title}</div><div className="s">{taskSub(hub, t)}</div></div><Pill tone="wait">{phaseOf(kindDef(hub, t.kind), t)}</Pill></button>
        ))}
      </Card>
      {isLead && person.reports_to === user?.id ? <button type="button" className="btn wide" style={{ background: 'transparent', color: 'var(--ink)', border: '1px solid var(--line)' }} onClick={remove}>Remove from my team</button> : null}
    </>
  )
}

/* ───────── Tasks ───────── */
function TasksScreen({ hub, base, user, toggleTask, open, setSheet, live }) {
  const [view, setView] = useState('list')
  const [who, setWho] = useState('all')
  const [kind, setKind] = useState('all')
  const kinds = kindsFor(hub).filter(k => base.tasks.some(t => (t.kind || 'general') === k.key))
  const tasks = (base.tasks || []).filter(t => (who === 'all' || t.assigned_to === user?.id) && (kind === 'all' || (t.kind || 'general') === kind))
  const cols = [['todo', 'To do'], ['in_progress', 'Doing'], ['done', 'Done']]
  const row = t => {
    const def = kindDef(hub, t.kind)
    const late = dueLabel(t).startsWith('Overdue')
    return <Check48 key={t.id} done={t.status === 'done'} onToggle={() => toggleTask(t)} onOpen={() => open(t)} label={t.title}
      sub={[t.assignee_name && t.assignee_name !== 'Unassigned' ? t.assignee_name : 'Unassigned', def.key === 'general' ? '' : def.label, dueLabel(t), t.source === 'system' ? 'From UBP' : ''].filter(Boolean).join(' · ')}
      right={<Pill tone={t.status === 'done' ? 'ok' : late ? 'warn' : 'wait'}>{phaseOf(def, t)}</Pill>} />
  }
  return (
    <>
      <div className="tabs">
        <button type="button" className={who === 'all' ? 'on' : ''} onClick={() => setWho('all')}>All tasks</button>
        <button type="button" className={who === 'mine' ? 'on' : ''} onClick={() => setWho('mine')}>Mine</button>
        <button type="button" className={view === 'list' ? 'on' : ''} onClick={() => setView('list')}>List</button>
        <button type="button" className={view === 'board' ? 'on' : ''} onClick={() => setView('board')}>Board</button>
      </div>
      {kinds.length > 1 ? (
        <div className="tabs">
          <button type="button" className={kind === 'all' ? 'on' : ''} onClick={() => setKind('all')}>Every type</button>
          {kinds.map(k => <button key={k.key} type="button" className={kind === k.key ? 'on' : ''} onClick={() => setKind(k.key)}>{k.label}</button>)}
        </div>
      ) : null}
      {live ? <div className="sub"><span className="livedot" title="Updating live"><i />Live. Changes by your team appear here on their own.</span></div> : null}
      {view === 'list' ? (
        <Card>
          {tasks.length === 0 ? <Empty>No tasks yet. Tap + to add one.</Empty> : tasks.map(row)}
        </Card>
      ) : cols.map(([key, label]) => (
        <Card key={key} title={`${label} (${tasks.filter(t => t.status === key).length})`}>
          {tasks.filter(t => t.status === key).length === 0 ? <Empty>Empty.</Empty> : tasks.filter(t => t.status === key).map(row)}
        </Card>
      ))}
      <button type="button" className="fab" onClick={() => setSheet({ type: 'task' })} aria-label="Add a task"><Plus size={24} color="#fff" /></button>
    </>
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
    setBusy(true)
    try {
      const phase = def.phases[0]
      const id = await createPortalTask(hub, { title: title.trim(), kind, phase, status: statusForPhase(def, phase), targetDate: due || null, assignedTo: assignee || null, description: notes })
      const who = assignee ? base.team.find(t => t.user_id === assignee) : null
      onCreated({ id, team: hub, title: title.trim(), description: notes || null, status: statusForPhase(def, phase), batch_label: null, target_date: due || null, assigned_to: assignee || null, assignee_name: who?.full_name || (assignee === user?.id ? 'You' : 'Unassigned'), kind: kind === 'general' ? null : kind, phase, source: 'manual', extended_count: 0, created_by: user?.id, created_at: new Date().toISOString(), updated_at: new Date().toISOString() })
      onClose(); flash('Task added')
    } catch (e) { flash(e?.message || 'Could not add that task.') } finally { setBusy(false) }
  }
  return (
    <Sheet title="New task" onClose={onClose}>
      <div className="k sub">Type</div>
      <div className="chips">{kinds.map(k => <button key={k.key} type="button" className={`chip${kind === k.key ? ' on' : ''}`} onClick={() => setKind(k.key)}>{k.label}</button>)}</div>
      <div className="sub" style={{ marginTop: -4 }}>Phases: {def.phases.join(', ')}</div>
      <label className="f">What needs doing<input className="in" value={title} onChange={e => setTitle(e.target.value)} placeholder="For example: follow up with 4 student unions" autoFocus /></label>
      <label className="f">Assign to
        <select className="in" value={assignee} onChange={e => setAssignee(e.target.value)}>
          <option value="">Nobody yet</option>
          <option value={user?.id}>Me</option>
          {base.team.filter(t => t.user_id !== user?.id).map(t => <option key={t.user_id} value={t.user_id}>{t.full_name}</option>)}
        </select>
      </label>
      <label className="f">Due date (optional)<input className="in" type="date" value={due} onChange={e => setDue(e.target.value)} /></label>
      <label className="f">Notes (optional)<textarea className="in" rows={2} value={notes} onChange={e => setNotes(e.target.value)} /></label>
      <button type="button" className="btn wide" onClick={submit} disabled={busy || !title.trim()}>{busy ? 'Adding...' : 'Add task'}</button>
    </Sheet>
  )
}

function TaskDetail({ hub, base, user, task, onClose, changeTask }) {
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
    if ((due || '') !== (task.target_date || '')) patch.target_date = due || null
    if (Object.keys(patch).length) changeTask(task, patch)
    onClose()
  }
  return (
    <Sheet title={def.key === 'general' ? 'Task' : def.label} onClose={save}>
      <label className="f">Task<input className="in" value={title} onChange={e => setTitle(e.target.value)} maxLength={140} /></label>
      <div className="k sub">Phase</div>
      <div className="steps" role="group" aria-label="Phase">
        {def.phases.map((p, i) => <button key={p} type="button" className={`step${i === idx ? ' on' : ''}${i < idx ? ' past' : ''}`} onClick={() => setPhase(p)} aria-pressed={i === idx}>{p}</button>)}
      </div>
      {next ? (
        <button type="button" className="btn wide" style={{ marginTop: 0 }} onClick={() => setPhase(next)}>{idx + 1 === def.phases.length - 1 ? `Finish: ${next}` : `Move to ${next}`}</button>
      ) : (
        <button type="button" className="btn wide ghost" style={{ marginTop: 0 }} onClick={() => setPhase(def.phases[Math.max(0, def.phases.length - 2)])}>Reopen this task</button>
      )}
      <div className="k sub">Due {task.target_date ? niceDate(task.target_date) : '(no date)'}{task.extended_count ? ` · extended ${task.extended_count} time${task.extended_count === 1 ? '' : 's'}` : ''}</div>
      <div className="chips">
        <button type="button" className="chip" onClick={() => extend(1)}>+1 day</button>
        <button type="button" className="chip" onClick={() => extend(3)}>+3 days</button>
        <button type="button" className="chip" onClick={() => extend(7)}>+1 week</button>
      </div>
      <label className="f">Pick a date<input className="in" type="date" value={due} onChange={e => setDue(e.target.value)} /></label>
      <label className="f">Assigned to
        <select className="in" value={assignee} onChange={e => setAssignee(e.target.value)}>
          <option value="">Nobody yet</option>
          <option value={user?.id}>Me</option>
          {base.team.filter(t => t.user_id !== user?.id).map(t => <option key={t.user_id} value={t.user_id}>{t.full_name}</option>)}
        </select>
      </label>
      <label className="f">Notes<textarea className="in" rows={3} value={notes} onChange={e => setNotes(e.target.value)} placeholder="Add an update" /></label>
      {task.source === 'system' ? <div className="sub">From UBP. Added by the system, and closed automatically when the real thing is done.</div> : null}
      <button type="button" className="btn wide" style={{ marginTop: 0 }} onClick={save}>Save and close</button>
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
      {options.length === 0 ? <Empty>Everyone on this team is already with you.</Empty> : options.map(p => (
        <button key={p.user_id} type="button" className="opt" onClick={() => add(p)}>{p.full_name}{p.role_title ? ` · ${p.role_title}` : ''}</button>
      ))}
    </Sheet>
  )
}

/* ───────── Charts ───────── */
function ChartCard({ c }) {
  return (
    <Card half title={c.title}>
      {c.kind === 'list' ? <ItemList items={c.items} empty={c.empty} /> : c.kind === 'launch' ? <LaunchBody c={c} /> : c.kind === 'line' ? <Line points={c.points} money={c.money} /> : c.kind === 'bars' ? <Bars rows={c.rows} money={c.money} pct={c.pct} /> : c.kind === 'donut' ? <Donut parts={c.parts} centre={c.centre} sub={c.sub} /> : <Rows rows={c.rows || []} />}
    </Card>
  )
}

function LaunchBody({ c }) {
  const pctDone = c.total ? Math.round((c.done / c.total) * 100) : 0
  return (
    <>
      <div className="bigcount"><b>{c.days}</b><span>{c.days === 1 ? 'day to go' : 'days to go'}</span></div>
      {c.total ? <><div className="goalrow"><span>Ready</span><b>{c.done} of {c.total}</b></div><div className="hbar"><i style={{ width: `${pctDone}%` }} /></div></> : <Empty>Add launch tasks from Tasks with the type Launch task.</Empty>}
      <ItemList items={c.items} empty="" />
    </>
  )
}

function SwitchChart({ tabs }) {
  const [i, setI] = useState(0)
  const t = tabs[i]
  return (
    <Card half title={t.title}>
      <div className="tabs" style={{ marginBottom: 10 }}>{tabs.map((x, k) => <button key={x.label} type="button" className={k === i ? 'on' : ''} onClick={() => setI(k)}>{x.label}</button>)}</div>
      <Line points={t.points} />
    </Card>
  )
}

/* ───────── Reports ───────── */
function ReportsScreen({ cfg, kpis, base, openCount }) {
  const byStatus = s => base.tasks.filter(t => t.status === s).length
  const doneBy = Object.values(base.tasks.filter(t => t.status === 'done' && t.assignee_name).reduce((m, t) => { m[t.assignee_name] = m[t.assignee_name] || { label: t.assignee_name, value: 0 }; m[t.assignee_name].value += 1; return m }, {})).sort((x, y) => y.value - x.value).slice(0, 6)
  return (
    <>
      <div className="h1" style={{ fontSize: 28 }}>{cfg.label} numbers</div>
      {!kpis ? <Card><p className="note" style={{ margin: 0 }}>Loading the numbers...</p></Card> : kpis.reports.map(r => <ChartCard key={r.title} c={r} />)}
      {doneBy.length ? <Card title="Who did what"><Bars rows={doneBy} /></Card> : null}
      <Card title="Team tasks">
        <Bars rows={[{ label: 'To do', value: byStatus('todo') }, { label: 'Doing', value: byStatus('in_progress') }, { label: 'Done', value: byStatus('done') }]} />
        <p className="note" style={{ margin: '8px 0 0' }}>{openCount} open across the team.</p>
      </Card>
    </>
  )
}

/* ───────── Me ───────── */
function MeScreen({ hub, cfg, user, me, roleTitle, isLead, otherHubs, isDark, toggle, navigate, flash, reload }) {
  const [roleName, setRoleName] = useState('')
  const [busy, setBusy] = useState(false)
  const app = useLaunch().live
  async function saveRole() {
    setBusy(true)
    try { const n = await setTeamRoleName(hub, roleName); await reload(); flash(n ? `Role name set for ${n} ${n === 1 ? 'person' : 'people'}` : 'Add people to your team first') } catch (e) { flash(e?.message || 'Could not save that.') } finally { setBusy(false) }
  }
  return (
    <>
      <div style={{ display: 'flex', alignItems: 'center', gap: 14 }}>
        <Avatar name={me?.full_name || user?.email} url={me?.avatar_url} accent={cfg.accent} size={64} />
        <div><div className="h1" style={{ fontSize: 26 }}>{me?.full_name || firstName(user?.email)}</div><div className="sub">{roleTitle} {'·'} {cfg.label}</div></div>
      </div>
      <Card title="Account">
        <Rows rows={[['Email', user?.email || ''], ['Team', cfg.label], ['Role', roleTitle]]} />
      </Card>
      {isLead ? (
        <Card title="Team settings">
          <label className="f">Role name for everyone under me<input className="in" value={roleName} onChange={e => setRoleName(e.target.value)} placeholder="For example: Associate" maxLength={50} /></label>
          <button type="button" className="btn wide" style={{ marginTop: 0 }} onClick={saveRole} disabled={busy || !roleName.trim()}>{busy ? 'Saving...' : 'Give this role name to my team'}</button>
        </Card>
      ) : null}
      {otherHubs.length ? (
        <Card title="Switch team">
          {otherHubs.map(h => <button key={h.key} type="button" className="opt" style={{ width: '100%', marginTop: 6 }} onClick={() => navigate(h.path)}>{h.label}</button>)}
        </Card>
      ) : null}
      <Card title="Display">
        <button type="button" className="opt" style={{ width: '100%' }} onClick={toggle}>{isDark ? 'Switch to light mode' : 'Switch to dark mode'}</button>
        <Link to="/" className="opt" style={{ display: 'flex', alignItems: 'center', width: '100%', marginTop: 8, textDecoration: 'none', color: 'inherit' }}>Back to the website</Link>
      </Card>
      <Card title="The UBP app">
        <p className="note" style={{ margin: 0 }}>Your login works in the app too. {app ? 'Free to download.' : `It launches on ${LAUNCH_DATE_TEXT}.`}</p>
        {app ? <Link to="/download" className="btn wide" style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', textDecoration: 'none' }}>Get the app</Link> : null}
      </Card>
      <button type="button" className="btn wide" style={{ background: 'transparent', color: 'var(--ink)', border: '1px solid var(--line)' }} onClick={async () => { await supabase.auth.signOut(); navigate('/sign-in') }}><LogOut size={14} style={{ verticalAlign: '-2px', marginRight: 6 }} />Sign out</button>
    </>
  )
}
