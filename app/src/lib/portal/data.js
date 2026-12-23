import { supabase } from '../supabase'
import {
  getTeamTasks, listStudioGoals, listStudioRequests, getIsTeamLead, getActiveStudioGreeting,
} from '../studioMetrics'

const val = r => (r && r.value !== undefined ? r.value : null)
const safe = async (fn, fallback) => { try { return val(await fn()) ?? fallback } catch { return fallback } }

// Everything a team portal needs that is the same for every hub.
export async function loadPortalBase(hub) {
  // Everything starts at once. The old order waited for the first group, then the team, then the notes,
  // then a network sign in check, one after the other, which is what made a team take so long to open.
  // The leader check feeds the notes, so only that pair is chained.
  const leadAndNotes = safe(() => getIsTeamLead(hub), false).then(async isLead => {
    let notes = {}
    if (isLead) {
      try {
        const { data } = await supabase.from('portal_member_notes').select('member_id, nickname, traits').eq('hub', hub)
        notes = Object.fromEntries((data || []).map(r => [r.member_id, { nickname: r.nickname || '', traits: r.traits || [] }]))
      } catch { /* notes stay empty */ }
    }
    return { isLead, notes }
  })
  // What this person is greeted as, and a leader's own nickname. Each person can read only their own row.
  // The session is read from the phone, not asked of the server.
  const displayP = (async () => {
    const empty = { greeting_name: '', leader_nickname: '' }
    try {
      const { data: sess } = await supabase.auth.getSession()
      const uid = sess?.session?.user?.id
      if (!uid) return empty
      const { data } = await supabase.from('portal_person_display').select('greeting_name, leader_nickname').eq('user_id', uid).maybeSingle()
      return data ? { greeting_name: data.greeting_name || '', leader_nickname: data.leader_nickname || '' } : empty
    } catch { return empty }
  })()
  const [tasks, goals, requests, greeting, teamRes, lead, display] = await Promise.all([
    safe(() => getTeamTasks(hub), []),
    safe(() => listStudioGoals(hub), []),
    safe(() => listStudioRequests(hub), []),
    safe(() => getActiveStudioGreeting(hub), null),
    supabase.rpc('portal_team', { p_hub: hub }),
    leadAndNotes,
    displayP,
  ])
  if (teamRes.error) throw teamRes.error
  return { tasks, goals, requests, isLead: lead.isLead, greeting, team: teamRes.data || [], notes: lead.notes, display }
}

export async function saveNotes(hub, memberId, userId, { nickname, traits }) {
  const { error } = await supabase.from('portal_member_notes').upsert({
    hub, member_id: memberId, nickname: nickname?.trim() || null, traits: traits || [], updated_by: userId, updated_at: new Date().toISOString(),
  }, { onConflict: 'hub,member_id' })
  if (error) throw error
}

export async function setPosition(hub, memberId, position) {
  const { error } = await supabase.rpc('portal_set_position', { p_hub: hub, p_member: memberId, p_position: position || null })
  if (error) throw error
}

export async function setReportsTo(hub, memberId, leaderId) {
  const { error } = await supabase.rpc('portal_set_reports_to', { p_hub: hub, p_member: memberId, p_reports_to: leaderId || null })
  if (error) throw error
}

export async function setTeamRoleName(hub, title) {
  const { data, error } = await supabase.rpc('portal_set_team_role_name', { p_hub: hub, p_title: title })
  if (error) throw error
  return data
}

// Tasks: typed, with a phase. The database keeps the status in step with the phase.
export async function createPortalTask(hub, f) {
  const { data, error } = await supabase.rpc('portal_create_task', {
    _team: hub, _title: f.title, _kind: f.kind || null, _phase: f.phase || null, _status: f.status || 'todo',
    _description: f.description || null, _target_date: f.targetDate || null, _assigned_to: f.assignedTo || null,
  })
  if (error) throw error
  return data
}

export async function updatePortalTask(id, f) {
  const { error } = await supabase.rpc('portal_update_task', {
    _id: id, _title: f.title ?? null, _description: f.description ?? null,
    _target_date: f.targetDate || null, _clear_target_date: !!f.clearDate,
    _assigned_to: f.assignedTo || null, _clear_assigned: !!f.clearAssigned,
    _phase: f.phase ?? null, _status: f.status ?? null, _extended: !!f.extended,
  })
  if (error) throw error
}

// Live: call back whenever a task changes in these teams. Returns an unsubscribe function.
export function watchTasks(onChange, onStatus) {
  const name = `portal-tasks-${Math.random().toString(36).slice(2, 8)}`
  // No filter: the database only sends changes to tasks this person may see, and the event body can arrive
  // empty for protected rows, so any change just means "reload the tasks".
  const ch = supabase.channel(name)
    .on('postgres_changes', { event: '*', schema: 'public', table: 'team_tasks' }, payload => onChange(payload))
    .subscribe(status => { if (onStatus) onStatus(status) })
  return () => { try { supabase.removeChannel(ch) } catch { /* ignore */ } }
}

// Founder and Co-Director: every team with its people, for the Teams tab.
export async function loadOverviewTeams(hubs) {
  const out = []
  await Promise.all(hubs.map(async h => {
    const { data } = await supabase.rpc('portal_team', { p_hub: h })
    out.push({ hub: h, people: data || [] })
  }))
  return hubs.map(h => out.find(o => o.hub === h)).filter(Boolean)
}
