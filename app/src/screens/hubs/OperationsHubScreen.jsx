import { useCallback, useEffect, useState } from 'react'
import { Text, TouchableOpacity, View } from 'react-native'
import { AlertTriangle, CheckCircle2, Clock, Ghost, ListChecks, ShieldAlert, Star, Timer, Truck } from 'lucide-react-native'
import { useTheme } from '../../context/ThemeContext'
import { useAuth } from '../../context/AuthContext'
import { supabase } from '../../lib/supabase'
import {
  HUB_ACCENTS, HubScreen, Panel, TeamSections, useTeamBlock, SectionTitle, Glance, Stats, Bars, Note, Callout, Chips, Field, Input, Button, Dot,
  useStatus, fmt, fmtDate,
} from '../../components/hub/hubKit'

const TEAM = 'operations'
const ACCENT = HUB_ACCENTS.operations || '#1E3A5F'
const RANGES = [{ key: 'today', label: 'Today' }, { key: 'week', label: 'This week' }, { key: 'month', label: 'This month' }, { key: 'year', label: 'This year' }]
const GDPR_LABELS = { export: 'Data export', deletion: 'Account deletion', correction: 'Data correction', restriction: 'Restrict processing' }
const EMPTY_TIMES = { avg_assignment_minutes: null, avg_delivery_hours: null, overdue_count: 0 }
const EMPTY_SUNDAY = { depth: 0, monday_rota_handlers: 0, declared_capacity_avg: 0, checked_in: 0, cap: 0 }
const EMPTY_TIER = { premium_count: 0, standard_count: 0, protected_standard_count: 0 }

function Card({ children }) {
  const { colors } = useTheme()
  return <View style={{ borderWidth: 1, borderColor: colors.border, borderRadius: 10, padding: 12, backgroundColor: colors.surfaceAlt, gap: 5 }}>{children}</View>
}
function Line({ children, strong }) {
  const { colors } = useTheme()
  return <Text style={{ fontFamily: strong ? 'DMSans_600SemiBold' : 'DMSans_400Regular', fontSize: strong ? 14 : 12.5, color: strong ? colors.textPrimary : colors.textSecondary, lineHeight: 18 }}>{children}</Text>
}

export default function OperationsHubScreen({ navigation }) {
  const { colors } = useTheme()
  const st = useStatus()
  const { user } = useAuth()
  const block = useTeamBlock(TEAM)
  const [range, setRange] = useState('month')
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [snap, setSnap] = useState(null)
  const [times, setTimes] = useState(EMPTY_TIMES)
  const [handlers, setHandlers] = useState([])
  const [sunday, setSunday] = useState(EMPTY_SUNDAY)
  const [campus, setCampus] = useState([])
  const [service, setService] = useState([])
  const [tier, setTier] = useState(EMPTY_TIER)
  const [hottest, setHottest] = useState({ Today: [], 'This week': [], 'This year': [] })
  const [gdpr, setGdpr] = useState([])
  const [open, setOpen] = useState(null)
  const [note, setNote] = useState('')
  const [saving, setSaving] = useState(false)
  const [gdprError, setGdprError] = useState('')

  const loadGdpr = useCallback(async () => {
    const { data, error: e } = await supabase.from('gdpr_requests')
      .select('id, request_type, status, requested_at, due_at, name, email, message, user_id, notes')
      .in('status', ['pending', 'in_progress']).order('due_at', { ascending: true })
    if (!e) setGdpr(data || [])
  }, [])
  useEffect(() => { loadGdpr() }, [loadGdpr])

  const load = useCallback(async () => {
    setLoading(true); setError('')
    try {
      const res = await Promise.all([
        supabase.rpc('get_ops_queue_snapshot'), supabase.rpc('get_ops_queue_times', { _range: range }), supabase.rpc('get_handler_roster'),
        supabase.rpc('get_sunday_queue_status'), supabase.rpc('get_campus_demand', { _range: range }), supabase.rpc('get_service_demand', { _range: range }),
        supabase.rpc('get_tier_mix', { _range: range }), supabase.rpc('get_service_demand', { _range: 'today' }),
        supabase.rpc('get_service_demand', { _range: 'week' }), supabase.rpc('get_service_demand', { _range: 'year' }),
      ])
      const bad = res.find(r => r.error)
      if (bad) throw bad.error
      const [s, t, h, su, ca, se, ti, ht, hw, hy] = res
      setSnap(s.data?.[0] || null); setTimes(t.data?.[0] || EMPTY_TIMES); setHandlers(h.data || []); setSunday(su.data?.[0] || EMPTY_SUNDAY)
      setCampus((ca.data || []).map(r => ({ name: r.institution, value: r.submission_count })))
      setService((se.data || []).map(r => ({ name: r.service_name, value: r.submission_count })))
      setTier(ti.data?.[0] || EMPTY_TIER)
      setHottest({
        Today: (ht.data || []).slice(0, 5).map(r => r.service_name),
        'This week': (hw.data || []).slice(0, 5).map(r => r.service_name),
        'This year': (hy.data || []).slice(0, 5).map(r => r.service_name),
      })
    } catch (e) { setError(e.message || 'Could not load dashboard data.') } finally { setLoading(false) }
  }, [range])
  useEffect(() => { load() }, [load])

  async function markDone() {
    if (!open || saving) return
    setSaving(true); setGdprError('')
    const { error: e } = await supabase.from('gdpr_requests')
      .update({ status: 'completed', processed_at: new Date().toISOString(), processed_by: user?.id, notes: note.trim() || null }).eq('id', open.id)
    setSaving(false)
    if (e) { setGdprError(e.message || 'Could not mark this request complete. Try again.'); return }
    setGdpr(p => p.filter(r => r.id !== open.id)); setOpen(null); setNote('')
  }

  const urgency = snap ? { green: snap.green_count, amber: snap.amber_count, red: snap.red_count } : { green: 0, amber: 0, red: 0 }
  const proPct = (tier.premium_count + tier.standard_count) > 0 ? Math.round((tier.premium_count / (tier.premium_count + tier.standard_count)) * 100) : 0
  const glance = [
    { key: 'a', label: 'In queue now', value: fmt(snap?.queued ?? 0) },
    { key: 'b', label: 'Completed today', value: fmt(snap?.completed_today ?? 0), health: 'good' },
    { key: 'c', label: 'Tickets overdue', value: fmt(times.overdue_count ?? 0), health: (times.overdue_count || 0) > 0 ? 'critical' : 'good' },
  ]

  return (
    <HubScreen hubKey={TEAM} title="Operations Dashboard" accent={ACCENT} navigation={navigation}
      subtitle="Order fills, queues, handler status, and demand by campus and service type."
      error={error || block.error} loading={loading} onRefresh={async () => { await load(); await loadGdpr(); await block.reload() }}
      glance={<Glance items={glance} accent={ACCENT} />}>

      <Panel>
        <SectionTitle eyebrow="Time range" title="Show numbers for" />
        <Chips accent={ACCENT} value={range} onChange={setRange} options={RANGES} />
      </Panel>

      <Panel>
        <SectionTitle eyebrow="Queue" title="Right now" />
        <Stats cells={[
          { key: 'a', label: 'Tickets in queue right now', value: fmt(snap?.queued ?? 0), icon: ListChecks },
          { key: 'b', label: 'Tickets in progress', value: fmt(snap?.in_progress ?? 0), icon: Timer },
          { key: 'c', label: 'Completed today', value: fmt(snap?.completed_today ?? 0), icon: CheckCircle2, accent: st.green },
          { key: 'd', label: 'Average time to assignment', value: times.avg_assignment_minutes != null ? `${times.avg_assignment_minutes} min` : '-', icon: Clock },
          { key: 'e', label: 'Average time to delivery', value: times.avg_delivery_hours != null ? `${times.avg_delivery_hours} hrs` : '-', icon: Truck },
          { key: 'f', label: 'Tickets overdue', value: fmt(times.overdue_count ?? 0), icon: AlertTriangle, accent: (times.overdue_count || 0) > 0 ? st.red : st.green },
        ]} />
      </Panel>

      <Panel>
        <SectionTitle eyebrow="Deadlines" title="Deadline urgency breakdown" caption="Tickets are colour-coded by time remaining. A Standard ticket that turns red is lifted to the same urgency as Premium." />
        <Stats columns={3} cells={[
          { key: 'g', label: 'Green, plenty of time', value: fmt(urgency.green), accent: st.green },
          { key: 'a', label: 'Amber, approaching', value: fmt(urgency.amber), accent: st.yellow },
          { key: 'r', label: 'Red, imminent', value: fmt(urgency.red), accent: st.red, icon: ShieldAlert },
        ]} />
      </Panel>

      <Panel>
        <SectionTitle eyebrow="Compliance" title="GDPR requests awaiting action" caption="Open and in progress. Due dates are legal deadlines." />
        {gdpr.length === 0 ? <Callout status="green">No GDPR requests waiting. All clear.</Callout> : (
          <View style={{ gap: 8 }}>
            {gdpr.map(r => {
              const overdue = new Date(r.due_at) < new Date()
              const isOpen = open?.id === r.id
              return (
                <Card key={r.id}>
                  <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: 8 }}>
                    <Line strong>{GDPR_LABELS[r.request_type] || r.request_type}</Line>
                    <View style={{ flexDirection: 'row', alignItems: 'center', gap: 6 }}><Dot status={overdue ? 'red' : 'yellow'} /><Text style={{ fontFamily: 'DMSans_600SemiBold', fontSize: 12, color: colors.textPrimary, textTransform: 'capitalize' }}>{String(r.status).replace('_', ' ')}</Text></View>
                  </View>
                  <Line>{r.name || r.email || 'Registered app user'}</Line>
                  <Line>{`Requested ${fmtDate(r.requested_at)} \u00B7 ${overdue ? 'Overdue, was due' : 'Due'} ${fmtDate(r.due_at)}`}</Line>
                  {isOpen ? (
                    <View style={{ marginTop: 6 }}>
                      {!!r.message && <Line>{r.message}</Line>}
                      <Field label="Note (optional)"><Input value={note} onChangeText={setNote} placeholder="What was done" multiline /></Field>
                      {!!gdprError && <Line>{gdprError}</Line>}
                      <View style={{ flexDirection: 'row', gap: 8 }}>
                        <View style={{ flex: 1 }}><Button label="Mark complete" accent={ACCENT} onPress={markDone} busy={saving} /></View>
                        <TouchableOpacity onPress={() => { setOpen(null); setNote('') }} activeOpacity={0.8} style={{ paddingHorizontal: 14, justifyContent: 'center' }}><Text style={{ fontFamily: 'DMSans_600SemiBold', fontSize: 13, color: colors.textSecondary }}>Cancel</Text></TouchableOpacity>
                      </View>
                    </View>
                  ) : (
                    <TouchableOpacity onPress={() => { setOpen(r); setNote(r.notes || ''); setGdprError('') }} activeOpacity={0.8} style={{ alignSelf: 'flex-start', borderWidth: 1, borderColor: colors.border, borderRadius: 8, paddingHorizontal: 12, paddingVertical: 8, marginTop: 4 }}>
                      <Text style={{ fontFamily: 'DMSans_600SemiBold', fontSize: 12.5, color: colors.textPrimary }}>View and complete</Text>
                    </TouchableOpacity>
                  )}
                </Card>
              )
            })}
          </View>
        )}
      </Panel>

      <Panel>
        <SectionTitle eyebrow="Roster" title="Campus Handler roster" caption="Live status, load and specialism per handler." />
        {handlers.length === 0 ? <Note>No handlers on the roster yet.</Note> : (
          <View style={{ gap: 8 }}>
            {handlers.map(h => (
              <Card key={h.handler_id}>
                <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: 8 }}>
                  <View style={{ flexDirection: 'row', alignItems: 'center', gap: 6, flex: 1 }}>
                    <Text style={{ fontFamily: 'DMSans_600SemiBold', fontSize: 14, color: colors.textPrimary }} numberOfLines={1}>{h.name}</Text>
                    {!!h.is_ghost && <Ghost size={13} color={colors.textSecondary} />}
                  </View>
                  <View style={{ flexDirection: 'row', alignItems: 'center', gap: 6 }}><Dot status={h.status === 'Online' ? 'green' : h.status === 'On rota' ? 'yellow' : 'grey'} /><Text style={{ fontFamily: 'DMSans_600SemiBold', fontSize: 12, color: colors.textPrimary }}>{h.status}</Text></View>
                </View>
                <Line>{`${fmt(h.active_tickets)} active \u00B7 ${fmt(h.completed_today)} done today`}</Line>
                {h.avg_rating != null && <View style={{ flexDirection: 'row', alignItems: 'center', gap: 5 }}><Star size={12} color={colors.textSecondary} /><Line>{`${Number(h.avg_rating).toFixed(1)} (${h.rating_count})`}</Line></View>}
                <Line>{(h.specialisms || []).length === 0 ? 'No specialisms declared' : (h.specialisms || []).join(', ')}</Line>
              </Card>
            ))}
          </View>
        )}
      </Panel>

      <Panel>
        <SectionTitle eyebrow="Named mechanic" title="Sunday Queue" caption="Always visible, whatever day it is." />
        <Stats cells={[
          { key: 'd', label: 'Sunday queue depth', value: fmt(sunday.depth) },
          { key: 'c', label: 'Cap', sub: `${sunday.monday_rota_handlers} rota handlers \u00D7 70% of ${sunday.declared_capacity_avg ?? 0} avg capacity`, value: fmt(sunday.cap) },
          { key: 'k', label: 'Checked in', sub: 'Monday rota handlers confirmed', value: `${sunday.checked_in} / ${sunday.monday_rota_handlers}` },
        ]} />
      </Panel>

      <Panel>
        <SectionTitle eyebrow="Demand" title="Submissions by campus" caption="Institutions generating the most submissions this period." />
        <Bars accent={ACCENT} data={campus} empty="No submissions in this range yet." />
      </Panel>

      <Panel>
        <SectionTitle eyebrow="Demand" title="Requests by service type" caption="Most requested Foundation and Elevation services this period." />
        <Bars accent={ACCENT} data={service} empty="No requests in this range yet." />
      </Panel>

      <Panel>
        <SectionTitle eyebrow="Trending" title="Hottest outputs" caption="Top requested service types, by timeframe." />
        <View style={{ gap: 12 }}>
          {Object.entries(hottest).map(([period, items]) => (
            <View key={period}>
              <Text style={{ fontFamily: 'DMSans_700Bold', fontSize: 11, color: colors.textPrimary, textTransform: 'uppercase', letterSpacing: 0.5, marginBottom: 6 }}>{period}</Text>
              {items.length === 0 ? <Line>Nothing yet</Line> : items.map((n, i) => <Line key={n}>{`${i + 1}. ${n}`}</Line>)}
            </View>
          ))}
        </View>
      </Panel>

      <Panel>
        <SectionTitle eyebrow="Tier mix" title="Submissions this period, Pro vs Standard" />
        <View style={{ flexDirection: 'row', height: 14, borderRadius: 7, overflow: 'hidden', backgroundColor: colors.surfaceAlt, borderWidth: 1, borderColor: colors.border }}>
          <View style={{ width: `${proPct}%`, backgroundColor: ACCENT }} />
        </View>
        <View style={{ marginTop: 10, gap: 4 }}>
          <Line>{`Pro, ${proPct}% (${fmt(tier.premium_count)})`}</Line>
          <Line>{`Standard, ${100 - proPct}% (${fmt(tier.standard_count)})`}</Line>
          <Line>{`${fmt(tier.protected_standard_count)} Standard tickets are in the protection zone. A Standard ticket cannot be pushed back more than 10 places in the queue.`}</Line>
        </View>
      </Panel>

      <TeamSections team={TEAM} accent={ACCENT} block={block} hubLabel="Operations" taskTitle="Task Board" taskCaption="Targets and delegated work for the team." />
    </HubScreen>
  )
}
