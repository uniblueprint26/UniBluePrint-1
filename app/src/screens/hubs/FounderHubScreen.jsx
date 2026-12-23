import { useCallback, useEffect, useMemo, useState } from 'react'
import { Text, TouchableOpacity, View } from 'react-native'
import {
  AlertCircle, AlertTriangle, Briefcase, CalendarCheck, CheckCircle2, Clock, Crown, Euro, Eye, FileText, GraduationCap,
  Handshake, HeartHandshake, Inbox, MousePointerClick, PiggyBank, Power, Trash2, TrendingUp, UserCheck, Users, MessageSquareHeart,
} from 'lucide-react-native'
import { useTheme } from '../../context/ThemeContext'
import { supabase } from '../../lib/supabase'
import {
  getFinanceRevenueSnapshot, getFinanceMarginSummary, getLegalContracts, getTechAdvisorSnapshot,
  getOutreachInboundPipeline, getOutreachCoachRecruitmentSnapshot, getMarketingEngagementFunnel, getHandlerQueueSnapshot,
  getCoDirectorPendingDecisions, getAllPendingStudioRequests, getAllStudioGoals, getTeamRoster,
  listStudioGreetings, createStudioGreeting, setStudioGreetingActive, deleteStudioGreeting,
} from '../../lib/studioMetrics'
import {
  HUB_ACCENTS, HUB_LABELS, HubScreen, Panel, SectionTitle, Glance, Stats, Bars, Trend, Note, Callout, TaskBoard, RequestPanel,
  Faq, Field, Input, Chips, Button, FormPanel, useTeamBlock, useStatus, fmt, fmtEuro,
} from '../../components/hub/hubKit'
import { HubBadge } from './CoDirectorHubScreen'

const TEAM = 'founder'
const ACCENT = HUB_ACCENTS.founder
const RANGES = [{ key: 'today', label: 'Today' }, { key: 'week', label: 'This week' }, { key: 'month', label: 'This month' }, { key: 'year', label: 'This year' }]
const EVENT_LABELS = {
  document_submitted: 'Documents submitted (Foundation)', session_booked: 'Sessions booked (Elevation)', note_saved: 'Notes saved',
  handler_review: 'Handler reviews', ad_posted: 'Ad Board posts', partner_deal_viewed: 'Lifestyle deal views',
  partner_deal_claimed: 'Lifestyle deal claims', course_compass_click: 'Course Compass outbound clicks',
}
const DECISIONS = {
  legal_contract_needs_fix: { label: 'Legal: contract needs a fix', hub: 'legal' },
  money_request_pending: { label: 'Finance: money request', hub: 'finance' },
  tech_idea_escalated: { label: 'Tech: idea escalated', hub: 'tech' },
  team_task_overdue: { label: 'Overdue team task', hub: 'founder' },
  outreach_contact_stalled: { label: 'Outreach: contact stalled', hub: 'outreach' },
}
const EMPTY_TOPLINE = { total_members: 0, pro_subscribers: 0, free_members: 0, active_handlers: 0, coach_profiles_listed: 0, active_partners: 0, foundation_submissions: 0, coach_enquiries: 0 }
const EMPTY_RETENTION = { active_pro_count: 0, canceled_in_range: 0, cancellation_rate: null, avg_active_sub_months: null, conversion_rate: null }
const EMPTY_REV = { estimated_mrr_cents: 0, estimated_arr_cents: 0 }
const EMPTY_MARGIN = { gross_collected_cents: 0, ubp_margin_cents: 0, margin_pct: null }

function fmtDT(d) { return d ? new Date(d).toLocaleString('en-IE', { day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit' }) : '-' }

function Card({ children }) {
  const { colors } = useTheme()
  return <View style={{ borderWidth: 1, borderColor: colors.border, borderRadius: 10, padding: 12, backgroundColor: colors.surfaceAlt, gap: 6 }}>{children}</View>
}
function T({ children, strong, small }) {
  const { colors } = useTheme()
  return <Text style={{ fontFamily: strong ? 'DMSans_600SemiBold' : 'DMSans_400Regular', fontSize: small ? 12 : strong ? 14 : 12.5, color: strong ? colors.textPrimary : colors.textSecondary, lineHeight: 18 }}>{children}</Text>
}

export default function FounderHubScreen({ navigation }) {
  const { colors } = useTheme()
  const st = useStatus()
  const block = useTeamBlock(TEAM)
  const [range, setRange] = useState('month')
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [topline, setTopline] = useState(EMPTY_TOPLINE)
  const [engagement, setEngagement] = useState([])
  const [signups, setSignups] = useState([])
  const [partners, setPartners] = useState([])
  const [coaches, setCoaches] = useState([])
  const [campuses, setCampuses] = useState([])
  const [retention, setRetention] = useState(EMPTY_RETENTION)
  const [rev, setRev] = useState(EMPTY_REV)
  const [margin, setMargin] = useState(EMPTY_MARGIN)
  const [contracts, setContracts] = useState([])
  const [advisor, setAdvisor] = useState([])
  const [pipeline, setPipeline] = useState([])
  const [coachSnap, setCoachSnap] = useState(null)
  const [funnel, setFunnel] = useState(null)
  const [handler, setHandler] = useState(null)
  const [decisions, setDecisions] = useState([])
  const [allReq, setAllReq] = useState([])
  const [allGoals, setAllGoals] = useState([])
  const [greetings, setGreetings] = useState([])
  const [gForm, setGForm] = useState({ message: '', scope: 'team', team: 'finance', userId: '' })
  const [gRoster, setGRoster] = useState([])
  const [gSaving, setGSaving] = useState(false)

  const load = useCallback(async () => {
    setLoading(true); setError('')
    try {
      const [tl, en, su, pa, eq, ra, ca, re, r, m, c, a, p, co, f, h, d, ar, ag] = await Promise.all([
        supabase.rpc('get_founder_topline', { _range: range }), supabase.rpc('get_feature_engagement', { _range: range }),
        supabase.rpc('get_weekly_signups'), supabase.rpc('get_all_partner_stats'), supabase.rpc('get_coach_enquiry_counts'),
        supabase.from('coach_rating_summary').select('*'), supabase.rpc('get_campus_breakdown', { _range: range }),
        supabase.rpc('get_retention_snapshot', { _range: range }),
        getFinanceRevenueSnapshot('month'), getFinanceMarginSummary('month'), getLegalContracts(), getTechAdvisorSnapshot(),
        getOutreachInboundPipeline(), getOutreachCoachRecruitmentSnapshot(), getMarketingEngagementFunnel(), getHandlerQueueSnapshot(),
        getCoDirectorPendingDecisions(), getAllPendingStudioRequests(), getAllStudioGoals(),
      ])
      const bad = [tl, en, su, pa, eq, ra, ca, re].find(x => x.error)
      if (bad) throw bad.error
      setTopline(tl.data?.[0] || EMPTY_TOPLINE)
      setEngagement((en.data || []).map(x => ({ name: EVENT_LABELS[x.event_type] || x.event_type, value: x.event_count })))
      setSignups((su.data || []).map(x => x.signups))
      setPartners(pa.data || [])
      const bySlug = Object.fromEntries((ra.data || []).map(x => [x.coach_slug, x]))
      setCoaches((eq.data || []).map(e => ({ ...e, rating: bySlug[e.coach_slug]?.avg_rating ?? null, ratingCount: bySlug[e.coach_slug]?.rating_count ?? 0 })).sort((x, y) => y.enquiry_count - x.enquiry_count))
      setCampuses((ca.data || []).map(x => ({ name: x.institution, members: x.member_count, submissions: x.submission_count })))
      setRetention(re.data?.[0] || EMPTY_RETENTION)
      setRev(r.value || EMPTY_REV); setMargin(m.value || EMPTY_MARGIN); setContracts(c.value || []); setAdvisor(a.value || [])
      setPipeline(p.value || []); setCoachSnap(co.value || null); setFunnel(f.value || null); setHandler(h.value || null)
      setDecisions(d.value || []); setAllReq(ar.value || []); setAllGoals(ag.value || [])
    } catch (e) { setError(e.message || 'Could not load dashboard data.') } finally { setLoading(false) }
  }, [range])
  useEffect(() => { load() }, [load])

  const loadGreetings = useCallback(async () => { try { setGreetings((await listStudioGreetings()).value || []) } catch {} }, [])
  useEffect(() => { loadGreetings() }, [loadGreetings])
  useEffect(() => {
    if (gForm.scope !== 'user') { setGRoster([]); return }
    getTeamRoster(gForm.team).then(r => setGRoster(r.value || [])).catch(() => setGRoster([]))
  }, [gForm.scope, gForm.team])

  async function saveGreeting() {
    if (!gForm.message.trim() || (gForm.scope === 'user' && !gForm.userId)) return
    setGSaving(true)
    try {
      await createStudioGreeting({ message: gForm.message.trim(), scope: gForm.scope, team: gForm.scope === 'team' ? gForm.team : null, userId: gForm.scope === 'user' ? gForm.userId : null })
      setGForm(f => ({ ...f, message: '', userId: '' })); await loadGreetings()
    } catch (e) { setError(e.message || 'Could not save that greeting.') } finally { setGSaving(false) }
  }
  async function toggleGreeting(id, cur) { try { await setStudioGreetingActive(id, !cur); await loadGreetings() } catch (e) { setError(e.message || 'Could not update that greeting.') } }
  async function removeGreeting(id) { try { await deleteStudioGreeting(id); await loadGreetings() } catch (e) { setError(e.message || 'Could not remove that greeting.') } }

  const byStatus = useMemo(() => {
    const n = { not_sent: 0, sent: 0, signed: 0, needs_fix: 0, expired: 0 }
    for (const c of contracts) n[c.status] = (n[c.status] || 0) + 1
    return n
  }, [contracts])
  const sev = useMemo(() => {
    const t = { ERROR: 0, WARN: 0, INFO: 0 }
    for (const f of advisor) t[f.level] = (t[f.level] || 0) + f.finding_count
    return t
  }, [advisor])
  const totalPipeline = pipeline.reduce((a, p) => a + (p.pipeline_count || 0), 0)
  const tCount = k => block.tasks.filter(t => t.status === k).length
  const proShare = topline.total_members > 0 ? Math.round((topline.pro_subscribers / topline.total_members) * 100) : 0

  const glance = [
    { key: 'a', label: 'Total members', value: fmt(topline.total_members) },
    { key: 'b', label: 'Estimated MRR', value: fmtEuro(rev.estimated_mrr_cents), health: rev.estimated_mrr_cents > 0 ? 'good' : undefined },
    { key: 'c', label: 'Pending decisions', value: fmt(decisions.length), health: decisions.length > 0 ? 'warn' : 'good' },
  ]
  const hubCards = [
    { hub: 'finance', title: 'Finance', cells: [
      { key: 'a', label: 'Estimated MRR', value: fmtEuro(rev.estimated_mrr_cents), icon: Euro, accent: HUB_ACCENTS.finance },
      { key: 'b', label: 'UBP margin', value: fmtEuro(margin.ubp_margin_cents), icon: PiggyBank, accent: st.green } ] },
    { hub: 'legal', title: 'Legal', cells: [
      { key: 'a', label: 'Contracts needing a fix', value: fmt(byStatus.needs_fix), icon: AlertTriangle, accent: byStatus.needs_fix > 0 ? st.red : st.green },
      { key: 'b', label: 'Contracts signed', value: fmt(byStatus.signed), icon: CheckCircle2, accent: HUB_ACCENTS.legal } ] },
    { hub: 'tech', title: 'Tech', cells: [
      { key: 'a', label: 'Advisor errors', value: fmt(sev.ERROR), icon: AlertCircle, accent: sev.ERROR > 0 ? st.red : st.green },
      { key: 'b', label: 'Advisor warnings', value: fmt(sev.WARN), icon: AlertTriangle, accent: st.yellow } ] },
    { hub: 'outreach', title: 'Outreach', cells: [
      { key: 'a', label: 'Inbound pipeline, all types', value: fmt(totalPipeline), icon: Inbox, accent: HUB_ACCENTS.outreach },
      { key: 'b', label: 'Real, live coaches', value: fmt(coachSnap?.real_live_coaches), icon: UserCheck, accent: coachSnap?.real_live_coaches > 0 ? st.green : st.yellow } ] },
    { hub: 'marketing', title: 'Marketing', cells: [
      { key: 'a', label: 'Real deal views', value: fmt(funnel?.real_views), icon: Eye, accent: HUB_ACCENTS.marketing },
      { key: 'b', label: 'Real deal claims', value: fmt(funnel?.real_claims), icon: MousePointerClick, accent: funnel?.real_claims > 0 ? st.green : st.yellow } ] },
    { hub: 'handler', title: 'Campus Handler', cells: [
      { key: 'a', label: 'Open tickets', value: fmt(handler?.open_tickets), icon: Inbox, accent: HUB_ACCENTS.handler },
      { key: 'b', label: 'Delivered this week', value: fmt(handler?.delivered_this_week), icon: CheckCircle2, accent: st.green } ] },
  ]
  const canSave = !!gForm.message.trim() && (gForm.scope !== 'user' || !!gForm.userId)

  return (
    <HubScreen hubKey={TEAM} title="Founder Dashboard" accent={ACCENT} navigation={navigation}
      subtitle="Home base. A live rollup of every team's headline numbers, plus platform health, feature usage and partner and coach impact."
      error={error || block.error} loading={loading} onRefresh={async () => { await load(); await block.reload() }}
      glance={<Glance items={glance} accent={ACCENT} />}>

      <Panel>
        <SectionTitle eyebrow="Time range" title="Show numbers for" />
        <Chips accent={ACCENT} value={range} onChange={setRange} options={RANGES} />
      </Panel>

      <Panel>
        <SectionTitle eyebrow="Cross-team rollup, this month" title="Company Overview" caption="Each team's two headline numbers, read live from its own dashboard." />
        <View style={{ gap: 12 }}>
          {hubCards.map(h => (
            <View key={h.hub} style={{ gap: 8 }}>
              <HubBadge hub={h.hub} label={h.title} />
              <Stats cells={h.cells} />
            </View>
          ))}
        </View>
      </Panel>

      <Panel>
        <SectionTitle eyebrow="UniBlueprint platform" title="Platform health" caption="Members, subscribers and team numbers for the range above." />
        <Stats cells={[
          { key: 'm', label: 'Total active members', value: fmt(topline.total_members), icon: Users },
          { key: 'p', label: 'Pro subscribers', sub: `${proShare}% of total`, value: fmt(topline.pro_subscribers), icon: Crown },
          { key: 'f', label: 'Free tier members', value: fmt(topline.free_members), icon: UserCheck },
          { key: 'h', label: 'Active Campus Handlers', value: fmt(topline.active_handlers), icon: Briefcase },
          { key: 'c', label: 'Coach profiles listed', value: fmt(topline.coach_profiles_listed), icon: GraduationCap },
          { key: 'l', label: 'Active Lifestyle Partners', value: fmt(topline.active_partners), icon: Handshake },
          { key: 's', label: 'Foundation submissions', sub: 'this period', value: fmt(topline.foundation_submissions), icon: FileText },
          { key: 'e', label: 'Elevation coach enquiries', sub: 'this period', value: fmt(topline.coach_enquiries), icon: CalendarCheck },
        ]} />
      </Panel>

      <Panel>
        <SectionTitle eyebrow="Growth" title="New sign-ups per week" caption="Last 12 weeks." />
        <Trend accent={ACCENT} data={signups.map((y, i) => ({ x: `W${i + 1}`, y }))} />
      </Panel>

      <Panel>
        <SectionTitle eyebrow="Retention" title="Retention snapshot" />
        <Stats columns={1} cells={[
          { key: 'a', label: 'Pro cancellation, this period', sub: `${fmt(retention.canceled_in_range)} canceled`, value: retention.cancellation_rate != null ? `${retention.cancellation_rate}%` : '-', icon: AlertTriangle, accent: st.yellow },
          { key: 'b', label: 'Average tenure, active subscriptions', value: retention.avg_active_sub_months != null ? `${retention.avg_active_sub_months} mo` : '-', icon: Clock },
          { key: 'c', label: 'Free to Pro conversion rate', value: retention.conversion_rate != null ? `${retention.conversion_rate}%` : '-', icon: TrendingUp, accent: st.green },
        ]} />
      </Panel>

      <Panel>
        <SectionTitle eyebrow="Product usage" title="Feature engagement" caption="What members did in the range above." />
        <Bars accent={ACCENT} data={engagement} empty="No activity recorded for this range yet." />
      </Panel>

      <Panel>
        <SectionTitle eyebrow="Institutions" title="Campus breakdown" caption="Member count by institution, all time. Submission volume this period alongside." />
        {campuses.length === 0 ? <Note>No campus data yet.</Note> : (
          <View style={{ gap: 8 }}>
            {campuses.map(c => (
              <Card key={c.name}>
                <T strong>{c.name}</T>
                <T>{`${fmt(c.members)} members \u00B7 ${fmt(c.submissions)} submissions this period`}</T>
              </Card>
            ))}
          </View>
        )}
      </Panel>

      <Panel>
        <SectionTitle eyebrow="Partner impact" title="Lifestyle partner performance" caption="Views, deal claims and unique members engaged, per partner." />
        {partners.length === 0 ? <Note>No partner activity yet.</Note> : (
          <View style={{ gap: 8 }}>
            {partners.map(p => (
              <Card key={p.partner_id}>
                <T strong>{p.partner_name}</T>
                <T>{`${fmt(p.views)} views \u00B7 ${fmt(p.claims)} claims \u00B7 ${fmt(p.unique_engaged_users)} members engaged`}</T>
              </Card>
            ))}
          </View>
        )}
      </Panel>

      <Panel>
        <SectionTitle eyebrow="Coach impact" title="Uni Coach performance" caption="Enquiries and average rating, per coach." />
        {coaches.length === 0 ? <Note>No coach activity yet.</Note> : (
          <View style={{ gap: 8 }}>
            {coaches.map(c => (
              <Card key={c.coach_slug}>
                <T strong>{c.coach_name}</T>
                <T>{`${c.enquiry_count} enquiries \u00B7 ${c.rating != null ? `${Number(c.rating).toFixed(1)} / 5 (${c.ratingCount})` : 'No ratings yet'}`}</T>
              </Card>
            ))}
          </View>
        )}
      </Panel>

      <Panel>
        <SectionTitle eyebrow="Across every team" title="What needs a decision" caption="Contracts that need a fix, money requests, escalated ideas, overdue tasks and stalled outreach." />
        {decisions.length === 0 ? <Callout status="green">Nothing pending. Every category is caught up right now.</Callout> : (
          <View style={{ gap: 8 }}>
            {decisions.map((d, i) => {
              const meta = DECISIONS[d.category] || { label: d.category, hub: 'founder' }
              return (
                <Card key={`${d.category}-${i}`}>
                  <HubBadge hub={meta.hub} label={meta.label} />
                  <T strong>{d.label}</T>
                  {!!d.detail && <T>{d.detail}</T>}
                  <T small>{fmtDT(d.flagged_at)}</T>
                </Card>
              )
            })}
          </View>
        )}
      </Panel>

      <Panel>
        <SectionTitle eyebrow="Team" title="Founder Priorities" caption="Your own priorities and delegated work." />
        <Stats columns={3} cells={[
          { key: 't', label: 'To do', value: fmt(tCount('todo')), icon: Inbox },
          { key: 'p', label: 'In progress', value: fmt(tCount('in_progress')), icon: TrendingUp, accent: st.yellow },
          { key: 'd', label: 'Done', value: fmt(tCount('done')), icon: HeartHandshake, accent: st.green },
        ]} />
        <View style={{ height: 14 }} />
        <TaskBoard block={block} accent={ACCENT} emptyLabel="No priorities yet. Add the first one above." />
      </Panel>

      <Panel>
        <SectionTitle eyebrow="Team" title="Team Greetings" caption="Set the welcome message each team sees near the top of its dashboard. A team message is seen by everyone on that team. A person message is seen only by them." />
        <FormPanel>
          <Field label="Scope"><Chips accent={ACCENT} value={gForm.scope} onChange={v => setGForm(f => ({ ...f, scope: v, userId: '' }))} options={[{ key: 'team', label: 'Whole team' }, { key: 'user', label: 'One person' }]} /></Field>
          <Field label={gForm.scope === 'user' ? 'Roster' : 'Team'}>
            <Chips accent={ACCENT} value={gForm.team} onChange={v => setGForm(f => ({ ...f, team: v, userId: '' }))} options={Object.keys(HUB_LABELS).map(k => ({ key: k, label: HUB_LABELS[k] }))} />
          </Field>
          {gForm.scope === 'user' && (
            <Field label="Person">
              {gRoster.length === 0 ? <T>No one on that roster.</T> : (
                <Chips accent={ACCENT} value={gForm.userId} onChange={v => setGForm(f => ({ ...f, userId: v }))} options={gRoster.map(m => ({ key: m.user_id, label: m.full_name || m.email }))} />
              )}
            </Field>
          )}
          <Field label="Message"><Input value={gForm.message} onChangeText={v => setGForm(f => ({ ...f, message: v }))} placeholder="The welcome message to show" multiline /></Field>
          <Button label="Save" accent={ACCENT} onPress={saveGreeting} disabled={!canSave} busy={gSaving} />
        </FormPanel>
        <View style={{ height: 12 }} />
        {greetings.length === 0 ? <Note icon={MessageSquareHeart}>No greetings set yet. Every team is showing its quote fallback.</Note> : (
          <View style={{ gap: 8 }}>
            {greetings.map(g => (
              <View key={g.id} style={{ opacity: g.is_active ? 1 : 0.55 }}>
                <Card>
                  <View style={{ flexDirection: 'row', alignItems: 'center', flexWrap: 'wrap', gap: 8 }}>
                    <HubBadge hub="founder" label={g.scope === 'user' ? (g.user_name || 'Person') : (HUB_LABELS[g.team] || g.team)} />
                    {g.scope === 'user' && !!g.team && <T small>{`on ${HUB_LABELS[g.team] || g.team} only`}</T>}
                  </View>
                  <Text style={{ fontFamily: 'DMSans_400Regular', fontSize: 13, color: colors.textPrimary, lineHeight: 19 }}>{g.message}</Text>
                  <T small>{`${g.created_by_name ? `Set by ${g.created_by_name}` : ''}${g.created_at ? ` \u00B7 ${fmtDT(g.created_at)}` : ''}`}</T>
                  <View style={{ flexDirection: 'row', gap: 8, marginTop: 4 }}>
                    <TouchableOpacity onPress={() => toggleGreeting(g.id, g.is_active)} activeOpacity={0.8} style={{ flexDirection: 'row', alignItems: 'center', gap: 6, borderWidth: 1, borderColor: colors.border, borderRadius: 8, paddingHorizontal: 10, paddingVertical: 7 }}>
                      <Power size={13} color={g.is_active ? colors.textSecondary : st.green} />
                      <Text style={{ fontFamily: 'DMSans_600SemiBold', fontSize: 12, color: colors.textPrimary }}>{g.is_active ? 'Deactivate' : 'Activate'}</Text>
                    </TouchableOpacity>
                    <TouchableOpacity onPress={() => removeGreeting(g.id)} activeOpacity={0.8} accessibilityLabel="Remove greeting" style={{ borderWidth: 1, borderColor: colors.border, borderRadius: 8, paddingHorizontal: 10, paddingVertical: 7 }}>
                      <Trash2 size={13} color={st.red} />
                    </TouchableOpacity>
                  </View>
                </Card>
              </View>
            ))}
          </View>
        )}
      </Panel>

      <Panel>
        <SectionTitle eyebrow="Across every team" title="Cross-team requests, company-wide" caption="Every request waiting on someone, whichever team it is for." />
        {allReq.length === 0 ? <Callout status="green">Nothing pending. No request is waiting on anyone right now.</Callout> : (
          <View style={{ gap: 8 }}>
            {allReq.map(r => (
              <Card key={r.id}>
                <View style={{ flexDirection: 'row', alignItems: 'center', flexWrap: 'wrap', gap: 6 }}>
                  <HubBadge hub={r.requester_team} label={HUB_LABELS[r.requester_team] || r.requester_team} />
                  <T small>to</T>
                  <HubBadge hub={r.target_team} label={HUB_LABELS[r.target_team] || r.target_team} />
                </View>
                <T strong>{String(r.request_type).replace('_', ' ')}</T>
                <T>{(r.related_task_title ? `${r.related_task_title}. ` : '') + r.message}</T>
                <T small>{fmtDT(r.created_at)}</T>
              </Card>
            ))}
          </View>
        )}
      </Panel>

      <Panel>
        <SectionTitle eyebrow="Teamwork" title="Requests" caption="Hand a task to another team, or ask for access." />
        <RequestPanel team={TEAM} block={block} accent={ACCENT} />
      </Panel>

      <Panel>
        <SectionTitle eyebrow="Across every team" title="Goals, company-wide" caption="Every team's monthly goals, newest month first." />
        {allGoals.length === 0 ? <Note>No goals set by any team yet.</Note> : (
          <View style={{ gap: 8 }}>
            {allGoals.map(g => (
              <Card key={g.id}>
                <HubBadge hub={g.team} label={HUB_LABELS[g.team] || g.team} />
                <T strong>{g.title}</T>
                <T>{`${new Date(g.month).toLocaleDateString('en-IE', { month: 'long', year: 'numeric' })} \u00B7 ${g.target_value != null ? `${g.current_value ?? 0} / ${g.target_value} ${g.target_unit || ''}` : 'No target'} \u00B7 ${String(g.status).replace('_', ' ')}`}</T>
              </Card>
            ))}
          </View>
        )}
      </Panel>

      <Faq hubKey={TEAM} accent={ACCENT} />
    </HubScreen>
  )
}
