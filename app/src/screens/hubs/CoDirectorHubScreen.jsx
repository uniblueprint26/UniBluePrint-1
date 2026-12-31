import { useCallback, useEffect, useMemo, useState } from 'react'
import { Text, View } from 'react-native'
import { CheckCircle2, Euro, Eye, HeartHandshake, Inbox, Landmark, MousePointerClick, PiggyBank, TrendingUp, UserCheck } from 'lucide-react-native'
import { useTheme } from '../../context/ThemeContext'
import {
  getFinanceRevenueSnapshot, getFinanceMarginSummary, getLegalContracts, getTechAdvisorSnapshot,
  getOutreachInboundPipeline, getOutreachCoachRecruitmentSnapshot, getMarketingEngagementFunnel,
  getCoDirectorPendingDecisions, getAllPendingStudioRequests, getAllStudioGoals,
} from '../../lib/studioMetrics'
import {
  HUB_ACCENTS, HUB_LABELS, HubScreen, Panel, SectionTitle, Glance, Stats, Bars, Note, Callout, TaskBoard, RequestPanel, Faq,
  useTeamBlock, useStatus, fmt, fmtEuro, fmtDate,
} from '../../components/hub/hubKit'

const TEAM = 'co_director'
const ACCENT = HUB_ACCENTS.co_director
const EMPTY_REV = { estimated_mrr_cents: 0, estimated_arr_cents: 0 }
const EMPTY_MARGIN = { gross_collected_cents: 0, ubp_margin_cents: 0, margin_pct: null }
const DECISIONS = {
  legal_contract_needs_fix: { label: 'Legal: contract needs a fix', hub: 'legal' },
  money_request_pending: { label: 'Finance: money request', hub: 'finance' },
  tech_idea_escalated: { label: 'Tech: idea escalated', hub: 'tech' },
  team_task_overdue: { label: 'Overdue task', hub: 'co_director' },
  outreach_contact_stalled: { label: 'Outreach: contact stalled', hub: 'outreach' },
}

function fmtDT(d) { return d ? new Date(d).toLocaleString('en-IE', { day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit' }) : '-' }

export function HubBadge({ hub, label }) {
  const c = HUB_ACCENTS[hub] || ACCENT
  const { colors, isDark } = useTheme()
  return (
    <View style={{ flexDirection: 'row', alignItems: 'center', gap: 5, alignSelf: 'flex-start', borderRadius: 999, borderWidth: 1, borderColor: `${c}${isDark ? '80' : '33'}`, backgroundColor: `${c}${isDark ? '33' : '14'}`, paddingHorizontal: 10, paddingVertical: 3 }}>
      <View style={{ width: 6, height: 6, borderRadius: 3, backgroundColor: c }} />
      <Text style={{ fontFamily: 'DMSans_700Bold', fontSize: 11, color: isDark ? colors.textPrimary : c }}>{label}</Text>
    </View>
  )
}

export default function CoDirectorHubScreen({ navigation }) {
  const { colors } = useTheme()
  const st = useStatus()
  const block = useTeamBlock(TEAM)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [rev, setRev] = useState(EMPTY_REV)
  const [margin, setMargin] = useState(EMPTY_MARGIN)
  const [contracts, setContracts] = useState([])
  const [advisor, setAdvisor] = useState([])
  const [pipeline, setPipeline] = useState([])
  const [coach, setCoach] = useState(null)
  const [funnel, setFunnel] = useState(null)
  const [decisions, setDecisions] = useState([])
  const [allReq, setAllReq] = useState([])
  const [allGoals, setAllGoals] = useState([])

  const load = useCallback(async () => {
    setLoading(true); setError('')
    try {
      const [r, m, c, a, p, co, f, d, ar, ag] = await Promise.all([
        getFinanceRevenueSnapshot('month'), getFinanceMarginSummary('month'), getLegalContracts(), getTechAdvisorSnapshot(),
        getOutreachInboundPipeline(), getOutreachCoachRecruitmentSnapshot(), getMarketingEngagementFunnel(),
        getCoDirectorPendingDecisions(), getAllPendingStudioRequests(), getAllStudioGoals(),
      ])
      setRev(r.value || EMPTY_REV); setMargin(m.value || EMPTY_MARGIN); setContracts(c.value || []); setAdvisor(a.value || [])
      setPipeline(p.value || []); setCoach(co.value || null); setFunnel(f.value || null); setDecisions(d.value || [])
      setAllReq(ar.value || []); setAllGoals(ag.value || [])
    } catch (e) { setError(e.message || 'Could not load the rollup data.') } finally { setLoading(false) }
  }, [])
  useEffect(() => { load() }, [load])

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
  const capturedAt = advisor[0]?.captured_at || null
  const totalPipeline = pipeline.reduce((a, p) => a + (p.pipeline_count || 0), 0)
  const tCount = k => block.tasks.filter(t => t.status === k).length

  const glance = [
    { key: 'm', label: 'Estimated MRR', value: fmtEuro(rev.estimated_mrr_cents) },
    { key: 'd', label: 'Pending decisions', value: fmt(decisions.length), health: decisions.length > 0 ? 'warn' : 'good' },
    { key: 'e', label: 'Tech error findings', value: fmt(sev.ERROR), health: sev.ERROR > 0 ? 'critical' : 'good' },
  ]

  return (
    <HubScreen hubKey={TEAM} title="Co-Director Dashboard" accent={ACCENT} navigation={navigation}
      subtitle="One rollup of Outreach, Marketing, Finance, Tech and Legal. Every figure is read live from each team's own dashboard."
      error={error || block.error} loading={loading} onRefresh={async () => { await load(); await block.reload() }}
      glance={<Glance items={glance} accent={ACCENT} />}>

      <Panel>
        <SectionTitle eyebrow="From Finance" title="Revenue and margin" caption="Subscription MRR and ARR, and UBP take-home margin this month. Demo accounts are left out." />
        <Stats cells={[
          { key: 'a', label: 'Estimated MRR', value: fmtEuro(rev.estimated_mrr_cents), icon: Euro, accent: HUB_ACCENTS.finance },
          { key: 'b', label: 'Estimated ARR', value: fmtEuro(rev.estimated_arr_cents), icon: TrendingUp, accent: HUB_ACCENTS.finance },
          { key: 'c', label: 'UBP margin this month', value: fmtEuro(margin.ubp_margin_cents), icon: PiggyBank, accent: st.green, sub: margin.margin_pct != null ? `${Number(margin.margin_pct).toFixed(1)}% of gross` : 'No gross yet' },
          { key: 'd', label: 'Gross collected', value: fmtEuro(margin.gross_collected_cents), icon: Landmark },
        ]} />
      </Panel>

      <Panel>
        <SectionTitle eyebrow="From Legal" title="Contracts register, by status" caption="The same contracts list the Legal dashboard uses. See Legal for GDPR requests and acknowledgement coverage." />
        <Bars accent={HUB_ACCENTS.legal} empty="No contracts tracked yet." data={[
          { name: 'Not sent', value: byStatus.not_sent, color: st.grey }, { name: 'Sent', value: byStatus.sent, color: st.yellow },
          { name: 'Signed', value: byStatus.signed, color: st.green }, { name: 'Needs fix', value: byStatus.needs_fix, color: st.red },
          { name: 'Expired', value: byStatus.expired, color: st.red },
        ]} />
      </Panel>

      <Panel>
        <SectionTitle eyebrow="From Tech" title="Platform health, by severity" caption={`Security and performance advisor findings, captured ${capturedAt ? fmtDT(capturedAt) : 'not yet'}. A snapshot.`} />
        <Bars accent={HUB_ACCENTS.tech} empty="No advisor snapshot captured yet." data={[{ name: 'Error', value: sev.ERROR, color: st.red }, { name: 'Warn', value: sev.WARN, color: st.yellow }, { name: 'Info', value: sev.INFO, color: st.grey }]} />
      </Panel>

      <Panel>
        <SectionTitle eyebrow="From Outreach" title="Inbound pipeline and coach recruitment" caption="Every enquiry and application type, plus the real coach count." />
        <Stats columns={1} cells={[{ key: 'p', label: 'Total inbound pipeline, all types', value: fmt(totalPipeline), icon: Inbox, accent: HUB_ACCENTS.outreach }]} />
        <View style={{ height: 12 }} />
        <Callout status={coach?.real_live_coaches > 0 ? 'green' : 'red'}>
          {`${coach ? fmt(coach.real_live_coaches) : '-'} real, live Elevation coach${coach?.real_live_coaches === 1 ? '' : 'es'} recruited to date.`}
          {coach && coach.real_live_coaches === 0 ? ' This is the real number. See Outreach for the breakdown.' : ''}
        </Callout>
      </Panel>

      <Panel>
        <SectionTitle eyebrow="From Marketing" title="Deal engagement funnel" caption="Real views and claims, with the raw totals as context." />
        <Stats cells={[
          { key: 'a', label: 'Real deal views', value: fmt(funnel?.real_views), icon: Eye, accent: HUB_ACCENTS.marketing },
          { key: 'b', label: 'Real deal claims', value: fmt(funnel?.real_claims), icon: MousePointerClick, accent: funnel?.real_claims > 0 ? st.green : st.yellow },
          { key: 'c', label: 'Raw views (incl. demo)', value: fmt(funnel?.total_views), icon: Eye },
          { key: 'd', label: 'Raw claims (incl. demo)', value: fmt(funnel?.total_claims), icon: MousePointerClick },
        ]} />
      </Panel>

      <Panel>
        <SectionTitle eyebrow="Across every team" title="What needs a decision" caption="Contracts that need a fix, money requests, escalated ideas, overdue tasks and stalled outreach." />
        {decisions.length === 0 ? <Callout status="green">Nothing pending. Every category is caught up right now.</Callout> : (
          <View style={{ gap: 8 }}>
            {decisions.map((d, i) => {
              const meta = DECISIONS[d.category] || { label: d.category, hub: 'co_director' }
              return (
                <View key={`${d.category}-${i}`} style={{ borderWidth: 1, borderColor: colors.border, borderRadius: 10, padding: 12, backgroundColor: colors.surfaceAlt, gap: 6 }}>
                  <HubBadge hub={meta.hub} label={meta.label} />
                  <Text style={{ fontFamily: 'DMSans_600SemiBold', fontSize: 14, color: colors.textPrimary }}>{d.label}</Text>
                  {!!d.detail && <Text style={{ fontFamily: 'DMSans_400Regular', fontSize: 12.5, color: colors.textSecondary, lineHeight: 18 }}>{d.detail}</Text>}
                  <Text style={{ fontFamily: 'DMSans_400Regular', fontSize: 11.5, color: colors.textSecondary }}>{fmtDT(d.flagged_at)}</Text>
                </View>
              )
            })}
          </View>
        )}
      </Panel>

      <Panel>
        <SectionTitle eyebrow="Team" title="Co-Director Priorities" caption="Your own priorities and delegated work." />
        <Stats columns={3} cells={[
          { key: 't', label: 'To do', value: fmt(tCount('todo')), icon: Inbox },
          { key: 'p', label: 'In progress', value: fmt(tCount('in_progress')), icon: TrendingUp, accent: st.yellow },
          { key: 'd', label: 'Done', value: fmt(tCount('done')), icon: HeartHandshake, accent: st.green },
        ]} />
        <View style={{ height: 14 }} />
        <TaskBoard block={block} accent={ACCENT} emptyLabel="No priorities yet. Add the first one above." />
      </Panel>

      <Panel>
        <SectionTitle eyebrow="Across every team" title="Cross-team requests, company-wide" caption="Every request waiting on someone, whichever team it is for." />
        {allReq.length === 0 ? <Callout status="green">Nothing pending. No request is waiting on anyone right now.</Callout> : (
          <View style={{ gap: 8 }}>
            {allReq.map(r => (
              <View key={r.id} style={{ borderWidth: 1, borderColor: colors.border, borderRadius: 10, padding: 12, backgroundColor: colors.surfaceAlt, gap: 6 }}>
                <View style={{ flexDirection: 'row', alignItems: 'center', flexWrap: 'wrap', gap: 6 }}>
                  <HubBadge hub={r.requester_team} label={HUB_LABELS[r.requester_team] || r.requester_team} />
                  <Text style={{ fontFamily: 'DMSans_600SemiBold', fontSize: 12, color: colors.textSecondary }}>to</Text>
                  <HubBadge hub={r.target_team} label={HUB_LABELS[r.target_team] || r.target_team} />
                </View>
                <Text style={{ fontFamily: 'DMSans_600SemiBold', fontSize: 13, color: colors.textPrimary, textTransform: 'capitalize' }}>{String(r.request_type).replace('_', ' ')}</Text>
                <Text style={{ fontFamily: 'DMSans_400Regular', fontSize: 12.5, color: colors.textSecondary, lineHeight: 18 }}>{(r.related_task_title ? `${r.related_task_title}. ` : '') + r.message}</Text>
                <Text style={{ fontFamily: 'DMSans_400Regular', fontSize: 11.5, color: colors.textSecondary }}>{fmtDT(r.created_at)}</Text>
              </View>
            ))}
          </View>
        )}
      </Panel>

      <Panel>
        <SectionTitle eyebrow="Teamwork" title="Requests" caption="Hand a task to another team, or ask for access. Approving a handoff moves it to that team's board." />
        <RequestPanel team={TEAM} block={block} accent={ACCENT} />
      </Panel>

      <Panel>
        <SectionTitle eyebrow="Across every team" title="Goals, company-wide" caption="Every team's monthly goals, newest month first. Each is set from that team's own Goals panel by its lead." />
        {allGoals.length === 0 ? <Note>No goals set by any team yet.</Note> : (
          <View style={{ gap: 8 }}>
            {allGoals.map(g => (
              <View key={g.id} style={{ borderWidth: 1, borderColor: colors.border, borderRadius: 10, padding: 12, backgroundColor: colors.surfaceAlt, gap: 6 }}>
                <HubBadge hub={g.team} label={HUB_LABELS[g.team] || g.team} />
                <Text style={{ fontFamily: 'DMSans_600SemiBold', fontSize: 14, color: colors.textPrimary }}>{g.title}</Text>
                <Text style={{ fontFamily: 'DMSans_400Regular', fontSize: 12, color: colors.textSecondary }}>
                  {`${new Date(g.month).toLocaleDateString('en-IE', { month: 'long', year: 'numeric' })} \u00B7 ${g.target_value != null ? `${g.current_value ?? 0} / ${g.target_value} ${g.target_unit || ''}` : 'No target'} \u00B7 ${String(g.status).replace('_', ' ')}`}
                </Text>
                <Text style={{ fontFamily: 'DMSans_400Regular', fontSize: 11.5, color: colors.textSecondary }}>{`Updated ${fmtDT(g.updated_at)}`}</Text>
              </View>
            ))}
          </View>
        )}
      </Panel>

      <Faq hubKey={TEAM} accent={ACCENT} />
    </HubScreen>
  )
}
