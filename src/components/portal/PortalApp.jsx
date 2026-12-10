import { useCallback, useEffect, useMemo, useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { ChevronDown, Home, Users, ListChecks, BarChart3, User, Plus, Sun, Moon, ArrowLeft, Lock, X, LogOut, ExternalLink } from 'lucide-react'
import './portal.css'
import { PORTAL_HUBS, PALETTE, OVERVIEW_TEAMS, heroInk, hubText, hubClassicPath } from './hubs'
import { loadHubKpis } from './kpis'
import { loadPortalBase, loadOverviewTeams, saveNotes, setPosition, setReportsTo, setTeamRoleName, createTeamTask, setTeamTaskStatus } from './data'
import { Avatar, Pill, Kpi, Card, Empty, Sheet, Check48, Bars, Line, Donut, Rows } from './ui'
import { useAuth } from '../../context/AuthContext'
import { supabase } from '../../lib/supabase'
import { useStudioTheme } from '../studio/useStudioTheme'
import { hubsAccessibleTo } from '../studio/hubRegistry'
import { launchState } from '../../config/launch'

const TABS = [
  { key: 'home', label: 'Home', Icon: Home },
  { key: 'team', label: 'My team', Icon: Users },
  { key: 'tasks', label: 'Tasks', Icon: ListChecks },
  { key: 'reports', label: 'Reports', Icon: BarChart3 },
  { key: 'me', label: 'Me', Icon: User },
]

function greetingWord() {
  const h = new Date().getHours()
  return h < 12 ? 'Good morning' : h < 18 ? 'Good afternoon' : 'Good evening'
}
const firstName = n => String(n || '').trim().split(/\s+/)[0] || 'there'
const statusLabel = s => (s === 'in_progress' ? 'Doing' : s === 'done' ? 'Done' : 'To do')

export default function PortalApp({ hub }) {
  const cfg = PORTAL_HUBS[hub]
  const { user, roles } = useAuth()
  const { isDark, toggle } = useStudioTheme()
  const navigate = useNavigate()
  const [tab, setTab] = useState('home')
  const [personId, setPersonId] = useState(null)
  const [base, setBase] = useState(null)
  const [kpis, setKpis] = useState(null)
  const [overview, setOverview] = useState(null)
  const [error, setError] = useState('')
  const [sheet, setSheet] = useState(null)
  const [toast, setToast] = useState('')

  const flash = useCallback(msg => { setToast(msg); setTimeout(() => setToast(''), 2600) }, [])

  const reload = useCallback(async () => {
    setError('')
    try { setBase(await loadPortalBase(hub)) } catch (e) { setError(e?.message || 'Could not load your team.') }
  }, [hub])

  useEffect(() => {
    setBase(null); setKpis(null); setOverview(null); setTab('home'); setPersonId(null); reload(); loadHubKpis(hub).then(setKpis)
    if (PORTAL_HUBS[hub].overview) loadOverviewTeams(OVERVIEW_TEAMS).then(setOverview)
  }, [hub, reload])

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
  const otherHubs = useMemo(() => hubsAccessibleTo(roles, hub), [roles, hub])

  const myTasks = useMemo(() => (base?.tasks || []).filter(t => t.assigned_to === user?.id && t.status !== 'done'), [base, user])
  const openCount = (base?.tasks || []).filter(t => t.status !== 'done').length
  const incoming = (base?.requests || []).filter(r => r.status === 'pending' && r.direction === 'incoming')
  const needs = myTasks.length + incoming.length

  async function toggleTask(t) {
    const next = t.status === 'done' ? 'todo' : 'done'
    try { await setTeamTaskStatus(t.id, next); await reload() } catch (e) { flash(e?.message || 'Could not update that task.') }
  }

  const person = personId ? base?.team.find(t => t.user_id === personId) : null

  return (
    <div className="pt" data-theme={isDark ? 'dark' : 'light'} style={{ '--hub': PALETTE[hub].a, '--hub-deep': PALETTE[hub].d, '--hub-soft': PALETTE[hub].s, '--hub-mid': PALETTE[hub].m, '--hub-ink': heroInk(PALETTE[hub].a), '--hub-text': PALETTE[hub].d, padding: '20px 12px 40px' }}>
      <div className="app" data-testid="portal-app">
        <div className="bar gutter">
          <div className="sl">
            {person ? (
              <button type="button" className="ibtn" onClick={() => setPersonId(null)} aria-label="Back"><ArrowLeft size={20} /></button>
            ) : (
              <button type="button" className="ibtn" onClick={toggle} aria-label={isDark ? 'Switch to light' : 'Switch to dark'}>{isDark ? <Sun size={18} /> : <Moon size={18} />}</button>
            )}
          </div>
          <button type="button" className="title" onClick={() => otherHubs.length && setSheet('hubs')} aria-label="Switch team" style={{ cursor: otherHubs.length ? 'pointer' : 'default' }}>
            {person ? firstName(person.full_name) : cfg.label}
            {!person && otherHubs.length ? <ChevronDown size={16} /> : null}
          </button>
          <div className="sr"><Link to={hubClassicPath(hub)} className="ibtn" aria-label="Classic dashboard" title="Classic dashboard"><ExternalLink size={17} /></Link></div>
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
            <PersonScreen {...{ hub, cfg, base, person, isLead, user, flash, reload, setSheet }} />
          ) : tab === 'home' ? (
            <HomeScreen {...{ cfg, base, kpis, me, roleTitle, isLead, myTeam, myTasks, incoming, needs, user, toggleTask, setTab, setPersonId, overview, navigate }} />
          ) : tab === 'team' && cfg.overview ? (
            <OverviewTeams {...{ overview, navigate }} />
          ) : tab === 'team' ? (
            <TeamScreen {...{ hub, cfg, base, isLead, myTeam, me, setPersonId, setSheet, flash, reload }} />
          ) : tab === 'tasks' ? (
            <TasksScreen {...{ base, user, toggleTask, setSheet }} />
          ) : tab === 'reports' ? (
            <ReportsScreen {...{ cfg, kpis, base, openCount }} />
          ) : (
            <MeScreen {...{ hub, cfg, user, me, roleTitle, isLead, otherHubs, isDark, toggle, navigate, flash, reload }} />
          )}
        </div>

        {sheet === 'hubs' && (
          <Sheet title="Switch team" onClose={() => setSheet(null)}>
            {otherHubs.map(h => (
              <button key={h.key} type="button" className="opt" onClick={() => { setSheet(null); navigate(h.path) }}>{h.label}</button>
            ))}
          </Sheet>
        )}
        {sheet && typeof sheet === 'object' && sheet.type === 'task' && (
          <TaskSheet {...{ hub, base, user, onClose: () => setSheet(null), flash, reload, preset: sheet.assignee }} />
        )}
        {sheet && typeof sheet === 'object' && sheet.type === 'add' && (
          <AddPersonSheet {...{ hub, base, user, onClose: () => setSheet(null), flash, reload }} />
        )}
        {toast ? <div className="toast" role="status">{toast}</div> : null}

        <nav className="nav" aria-label="Portal sections">
          {TABS.map(({ key, label: l, Icon }) => { const label = key === 'team' && cfg.overview ? 'Teams' : l; return (
            <button key={key} type="button" className={tab === key && !person ? 'on' : ''} onClick={() => { setPersonId(null); setTab(key) }} aria-current={tab === key && !person ? 'page' : undefined}>
              <Icon size={22} />{label}
            </button>
          ) })}
        </nav>
      </div>
    </div>
  )
}

/* ───────── Home ───────── */
function HomeScreen({ cfg, base, kpis, me, roleTitle, isLead, myTeam, myTasks, incoming, needs, user, toggleTask, setTab, setPersonId, overview, navigate }) {
  const ink = heroInk(cfg.accent)
  const first = firstName(me?.full_name || user?.user_metadata?.full_name || user?.email)
  const tasksByUser = id => base.tasks.filter(t => t.assigned_to === id && t.status !== 'done').length
  return (
    <>
      <div className="hero" style={{ color: ink }}>
        <div className="ubpmark" aria-hidden="true">UBP</div>
        <svg className="heroart" width="170" height="150" viewBox="0 0 170 150" fill="none" aria-hidden="true"><circle cx="124" cy="46" r="26" stroke="currentColor" strokeWidth="2" /><circle cx="124" cy="46" r="46" stroke="currentColor" strokeWidth="2" opacity=".7" /><circle cx="124" cy="46" r="66" stroke="currentColor" strokeWidth="2" opacity=".45" /><circle cx="124" cy="46" r="86" stroke="currentColor" strokeWidth="2" opacity=".25" /></svg>
        <div className="mini" style={{ color: ink, opacity: 0.85 }}>{cfg.label} team {'·'} {roleTitle}{isLead && !/lead/i.test(roleTitle) ? ' · Leader' : ''}</div>
        <div className="big" style={{ marginTop: 6 }}>{greetingWord()}, {first}</div>
        <div style={{ opacity: 0.9, fontSize: 13, marginTop: 4 }}>
          {needs ? `${needs} thing${needs === 1 ? '' : 's'} need you today` : 'Nothing needs you right now'}{cfg.overview ? (overview ? ` · ${overview.length} teams, ${overview.reduce((s, o) => s + o.people.length, 0)} people` : '') : isLead ? ` · ${myTeam.length} ${myTeam.length === 1 ? 'person' : 'people'} in your team` : ''}
        </div>
      </div>

      <div className="kpis">
        {(kpis?.home || (kpis ? [] : [{}, {}, {}, {}])).map((k, i) => (
          k.label ? <Kpi key={k.label} {...k} /> : <div key={i} className="kpi"><div className="l">&nbsp;</div><div className="v">-</div></div>
        ))}
      </div>
      {kpis?.failed ? <p className="note">Some numbers could not load. Try again in a minute.</p> : null}
      {cfg.overview && kpis?.switcher ? <SwitchChart tabs={kpis.switcher} /> : null}
      {(kpis?.charts || []).map(c => <ChartCard key={c.title} c={c} />)}

      {cfg.overview && kpis?.decisions?.length ? (
        <Card title="Needs a decision">
          {kpis.decisions.slice(0, 4).map((d, i) => <div className="row" key={i}><span style={{ fontSize: 14 }}>{d.label}</span><Pill tone="warn">{d.category}</Pill></div>)}
        </Card>
      ) : null}

      {cfg.overview && overview ? (
        <Card title="Teams" link="All teams" onLink={() => setTab('team')}>
          {overview.map(o => <button type="button" key={o.hub} className="li" style={{ width: '100%', border: 0, background: 'transparent', textAlign: 'left', borderTop: '1px solid var(--line)' }} onClick={() => navigate(PORTAL_HUBS[o.hub].path)}><span className="av" style={{ background: PORTAL_HUBS[o.hub].accent, color: '#fff' }}>{PORTAL_HUBS[o.hub].label[0]}</span><div className="m"><div className="t">{PORTAL_HUBS[o.hub].label}</div><div className="s">{o.people.length} {o.people.length === 1 ? 'person' : 'people'}</div></div></button>)}
        </Card>
      ) : null}

      {(cfg.key === 'handler' || cfg.key === 'operations') ? (
        <Card title="The queue"><p className="note" style={{ margin: 0 }}>Claim, review and deliver tickets in the full queue.</p><Link to="/handler/queue/classic" className="btn wide" style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', textDecoration: 'none' }}>Open the ticket queue</Link></Card>
      ) : null}

      {isLead && !cfg.overview && (
        <Card title="My team today" link="See all" onLink={() => setTab('team')}>
          {myTeam.length === 0 ? <Empty>No one is in your team yet. Add people from My team.</Empty> : myTeam.slice(0, 4).map(p => (
            <button type="button" key={p.user_id} className="li" style={{ width: '100%', border: 0, background: 'transparent', textAlign: 'left', borderTop: '1px solid var(--line)' }} onClick={() => { setPersonId(p.user_id) }}>
              <Avatar name={p.full_name} url={p.avatar_url} accent={cfg.accent} />
              <div className="m"><div className="t">{p.full_name}</div><div className="s">{p.role_title || 'Team member'}</div></div>
              <Pill tone={tasksByUser(p.user_id) ? 'warn' : 'ok'}>{tasksByUser(p.user_id)} open</Pill>
            </button>
          ))}
        </Card>
      )}

      <Card title="Needs me" link="All tasks" onLink={() => setTab('tasks')}>
        {myTasks.length === 0 && incoming.length === 0 ? <Empty>You are all caught up.</Empty> : null}
        {myTasks.slice(0, 4).map(t => (
          <Check48 key={t.id} done={false} onToggle={() => toggleTask(t)} label={t.title} sub={t.batch_label || (t.target_date ? `Due ${t.target_date}` : '')} right={<Pill tone={t.status === 'in_progress' ? 'wait' : 'warn'}>{statusLabel(t.status)}</Pill>} />
        ))}
        {incoming.slice(0, 3).map(r => (
          <div className="row" key={r.id}><span style={{ fontSize: 14 }}>Request from {r.requester_team}: {r.message}</span><Pill tone="warn">Review</Pill></div>
        ))}
      </Card>

      <Card title="Team goals">
        {base.goals.length === 0 ? <Empty>No goals set this month.</Empty> : base.goals.slice(0, 4).map(g => {
          const target = Number(g.target_value) || 0, cur = Number(g.current_value) || 0
          const pctDone = target > 0 ? Math.min(100, Math.round((cur / target) * 100)) : 0
          return (
            <div key={g.id} style={{ marginTop: 10 }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 13 }}><span>{g.title}</span><b>{cur} of {target}{g.target_unit ? ` ${g.target_unit}` : ''}</b></div>
              <div className="hbar"><i style={{ width: `${pctDone}%`, background: 'var(--hub)' }} /></div>
            </div>
          )
        })}
      </Card>

      {base.greeting?.message ? (
        <Card><div style={{ fontWeight: 700, fontSize: 13 }}>{base.greeting.source === 'team' ? 'From the team' : base.greeting.source === 'user' ? 'A note for you' : 'Welcome back'}</div><div className="note" style={{ marginTop: 4 }}>{base.greeting.message}</div></Card>
      ) : null}
    </>
  )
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
function PersonScreen({ hub, cfg, base, person, isLead, user, flash, reload, setSheet }) {
  const note = base.notes[person.user_id] || { nickname: '', traits: [] }
  const [nick, setNick] = useState(note.nickname)
  const [traits, setTraits] = useState(note.traits)
  const [pos, setPos] = useState(person.position_number ? String(person.position_number) : '')
  const [newTrait, setNewTrait] = useState('')
  const [saving, setSaving] = useState(false)
  useEffect(() => { setNick(note.nickname); setTraits(note.traits); setPos(person.position_number ? String(person.position_number) : '') }, [person.user_id]) // eslint-disable-line react-hooks/exhaustive-deps
  const theirs = base.tasks.filter(t => t.assigned_to === person.user_id)
  const open = theirs.filter(t => t.status !== 'done')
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
        <Kpi label="Open tasks" value={open.length} sub={open.length ? 'in progress' : 'all clear'} />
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
        {open.length === 0 ? <Empty>Nothing open.</Empty> : open.map(t => (
          <div className="row" key={t.id}><span style={{ fontSize: 14, fontWeight: 600 }}>{t.title}</span><Pill tone={t.status === 'in_progress' ? 'wait' : 'warn'}>{statusLabel(t.status)}</Pill></div>
        ))}
      </Card>
      {isLead && person.reports_to === user?.id ? <button type="button" className="btn wide" style={{ background: 'transparent', color: 'var(--ink)', border: '1px solid var(--line)' }} onClick={remove}>Remove from my team</button> : null}
    </>
  )
}

/* ───────── Tasks ───────── */
function TasksScreen({ base, user, toggleTask, setSheet }) {
  const [view, setView] = useState('list')
  const [who, setWho] = useState('all')
  const tasks = (base.tasks || []).filter(t => who === 'all' || t.assigned_to === user?.id)
  const cols = [['todo', 'To do'], ['in_progress', 'Doing'], ['done', 'Done']]
  return (
    <>
      <div className="tabs">
        <button type="button" className={who === 'all' ? 'on' : ''} onClick={() => setWho('all')}>All tasks</button>
        <button type="button" className={who === 'mine' ? 'on' : ''} onClick={() => setWho('mine')}>Mine</button>
        <button type="button" className={view === 'list' ? 'on' : ''} onClick={() => setView('list')}>List</button>
        <button type="button" className={view === 'board' ? 'on' : ''} onClick={() => setView('board')}>Board</button>
      </div>
      {view === 'list' ? (
        <Card>
          {tasks.length === 0 ? <Empty>No tasks yet. Tap + to add one.</Empty> : tasks.map(t => (
            <Check48 key={t.id} done={t.status === 'done'} onToggle={() => toggleTask(t)} label={t.title} sub={[t.assignee_name, t.batch_label, t.target_date ? `Due ${t.target_date}` : ''].filter(Boolean).join(' · ')} right={<Pill tone={t.status === 'done' ? 'ok' : t.status === 'in_progress' ? 'wait' : 'warn'}>{statusLabel(t.status)}</Pill>} />
          ))}
        </Card>
      ) : cols.map(([key, label]) => (
        <Card key={key} title={`${label} (${tasks.filter(t => t.status === key).length})`}>
          {tasks.filter(t => t.status === key).length === 0 ? <Empty>Empty.</Empty> : tasks.filter(t => t.status === key).map(t => (
            <Check48 key={t.id} done={t.status === 'done'} onToggle={() => toggleTask(t)} label={t.title} sub={t.assignee_name || 'Unassigned'} />
          ))}
        </Card>
      ))}
      <button type="button" className="fab" onClick={() => setSheet({ type: 'task' })} aria-label="Add a task" style={{ background: 'var(--hub)' }}><Plus size={24} color="#fff" /></button>
    </>
  )
}

function TaskSheet({ hub, base, user, onClose, flash, reload, preset }) {
  const [title, setTitle] = useState('')
  const [assignee, setAssignee] = useState(preset || '')
  const [due, setDue] = useState('')
  const [busy, setBusy] = useState(false)
  async function submit() {
    if (!title.trim()) return
    setBusy(true)
    try {
      await createTeamTask(hub, { title: title.trim(), targetDate: due || null, assignedTo: assignee || null })
      await reload(); onClose(); flash('Task added')
    } catch (e) { flash(e?.message || 'Could not add that task.') } finally { setBusy(false) }
  }
  return (
    <Sheet title="New task" onClose={onClose}>
      <label className="f">What needs doing<input className="in" value={title} onChange={e => setTitle(e.target.value)} placeholder="For example: follow up with 4 student unions" autoFocus /></label>
      <label className="f">Assign to
        <select className="in" value={assignee} onChange={e => setAssignee(e.target.value)}>
          <option value="">Nobody yet</option>
          <option value={user?.id}>Me</option>
          {base.team.filter(t => t.user_id !== user?.id).map(t => <option key={t.user_id} value={t.user_id}>{t.full_name}</option>)}
        </select>
      </label>
      <label className="f">Due date (optional)<input className="in" type="date" value={due} onChange={e => setDue(e.target.value)} /></label>
      <button type="button" className="btn wide" onClick={submit} disabled={busy || !title.trim()}>{busy ? 'Adding...' : 'Add task'}</button>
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
    <Card title={c.title}>
      {c.kind === 'line' ? <Line points={c.points} money={c.money} /> : c.kind === 'bars' ? <Bars rows={c.rows} money={c.money} pct={c.pct} /> : c.kind === 'donut' ? <Donut parts={c.parts} centre={c.centre} sub={c.sub} /> : <Rows rows={c.rows || []} />}
    </Card>
  )
}

function SwitchChart({ tabs }) {
  const [i, setI] = useState(0)
  const t = tabs[i]
  return (
    <Card title={t.title}>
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
  const app = launchState().stage === 'live'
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
        <Link to={hubClassicPath(hub)} className="opt" style={{ display: 'flex', alignItems: 'center', width: '100%', marginTop: 8, textDecoration: 'none', color: 'inherit' }}>Open the classic {cfg.label} dashboard</Link>
      </Card>
      <Card title="The UBP app">
        <p className="note" style={{ margin: 0 }}>Your login works in the app too. {app ? 'Free to download.' : 'It launches on 26 December.'}</p>
        {app ? <Link to="/download" className="btn wide" style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', textDecoration: 'none' }}>Get the app</Link> : null}
      </Card>
      <button type="button" className="btn wide" style={{ background: 'transparent', color: 'var(--ink)', border: '1px solid var(--line)' }} onClick={async () => { await supabase.auth.signOut(); navigate('/sign-in') }}><LogOut size={14} style={{ verticalAlign: '-2px', marginRight: 6 }} />Sign out</button>
    </>
  )
}
