import { useCallback, useEffect, useMemo, useState } from 'react'
import { Text, View } from 'react-native'
import { AlertCircle, AlertTriangle, CheckCircle2, FolderOpen, Inbox, Mail, Users } from 'lucide-react-native'
import { useTheme } from '../../context/ThemeContext'
import {
  getLegalContracts, setLegalContractStatus, getLegalContractsResolvedComparison, getLegalContractsResolvedTrend,
  getLegalGdprRequests, getLegalAcknowledgementCoverage,
} from '../../lib/studioMetrics'
import {
  HUB_ACCENTS, HubScreen, Panel, SectionTitle, Glance, Stats, Bars, Trend, Note, Dot, Chips, Comparison,
  TeamSections, useTeamBlock, useStatus, fmt, fmtDate,
} from '../../components/hub/hubKit'

const TEAM = 'legal'
const ACCENT = HUB_ACCENTS.legal
const CONTRACT_LABELS = { not_sent: 'Not sent', sent: 'Sent', signed: 'Signed', needs_fix: 'Needs fix', expired: 'Expired' }
const CONTRACT_DOT = { not_sent: 'grey', sent: 'yellow', signed: 'green', needs_fix: 'red', expired: 'red' }
const GDPR_TYPES = { export: 'Export', deletion: 'Deletion', correction: 'Correction', restriction: 'Restriction' }
const DOC_TYPES = { terms_of_service: 'Terms of Service', privacy_policy: 'Privacy Policy' }

export default function LegalHubScreen({ navigation }) {
  const { colors } = useTheme()
  const st = useStatus()
  const block = useTeamBlock(TEAM)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [contracts, setContracts] = useState([])
  const [gdpr, setGdpr] = useState([])
  const [ack, setAck] = useState([])
  const [win, setWin] = useState('week')
  const [cmp, setCmp] = useState(null)
  const [trend, setTrend] = useState([])
  const [savingId, setSavingId] = useState(null)

  const load = useCallback(async () => {
    setLoading(true); setError('')
    try {
      const [c, g, a, cm, t] = await Promise.all([
        getLegalContracts(), getLegalGdprRequests(), getLegalAcknowledgementCoverage(), getLegalContractsResolvedComparison(win), getLegalContractsResolvedTrend(8),
      ])
      setContracts(c.value || []); setGdpr(g.value || []); setAck(a.value || []); setCmp(cm.value || null); setTrend(t.value || [])
    } catch (e) { setError(e.message || 'Could not load dashboard data.') } finally { setLoading(false) }
  }, [win])
  useEffect(() => { load() }, [load])

  const byStatus = useMemo(() => {
    const n = { not_sent: 0, sent: 0, signed: 0, needs_fix: 0, expired: 0 }
    for (const c of contracts) n[c.status] = (n[c.status] || 0) + 1
    return n
  }, [contracts])
  const open = gdpr.filter(r => r.status === 'pending' || r.status === 'in_progress').length
  const overdue = gdpr.filter(r => r.is_overdue).length
  const completed = gdpr.filter(r => r.status === 'completed').length
  const rejected = gdpr.filter(r => r.status === 'rejected').length
  const avgAck = ack.length ? `${Math.round(ack.reduce((a, x) => a + (x.coverage_pct || 0), 0) / ack.length)}%` : '-'

  const folders = useMemo(() => {
    const m = new Map()
    for (const t of block.tasks) {
      const label = t.assignee_name || 'Unassigned'
      if (!m.has(label)) m.set(label, [])
      m.get(label).push(t)
    }
    return [...m.entries()].map(([label, tasks]) => ({ label, tasks }))
  }, [block.tasks])

  async function changeContract(id, status) {
    setSavingId(id)
    try { await setLegalContractStatus(id, status); setContracts((await getLegalContracts()).value || []); setCmp((await getLegalContractsResolvedComparison(win)).value || null) }
    catch (e) { setError(e.message || 'Could not update that contract.') } finally { setSavingId(null) }
  }

  const glance = [
    { key: 's', label: 'Contracts signed', value: fmt(byStatus.signed), sub: `of ${fmt(contracts.length)} tracked` },
    { key: 'g', label: 'GDPR requests open', value: fmt(open), health: overdue > 0 ? 'critical' : open > 0 ? 'warn' : 'good' },
    { key: 'a', label: 'Avg. acknowledgement', value: avgAck },
  ]

  return (
    <HubScreen hubKey={TEAM} title="Legal Dashboard" accent={ACCENT} navigation={navigation}
      subtitle="Contracts register, GDPR and acknowledgement compliance, and team tasks."
      error={error || block.error} loading={loading} onRefresh={async () => { await load(); await block.reload() }}
      glance={<Glance items={glance} accent={ACCENT} />}>

      <Panel>
        <SectionTitle eyebrow="Contracts" title="Register by status" caption={`${fmt(contracts.length)} partners and coaches tracked. Every status reflects real paperwork.`} />
        <Bars accent={ACCENT} empty="No contracts tracked yet." data={[
          { name: 'Not sent', value: byStatus.not_sent, color: st.grey }, { name: 'Sent', value: byStatus.sent, color: st.yellow },
          { name: 'Signed', value: byStatus.signed, color: st.green }, { name: 'Needs fix', value: byStatus.needs_fix, color: st.red },
          { name: 'Expired', value: byStatus.expired, color: st.red },
        ]} />
      </Panel>

      <Panel>
        <SectionTitle eyebrow="Compliance" title="GDPR requests" caption={gdpr.length === 0 ? 'No requests on file today.' : 'Real requests, by status.'} />
        <Bars accent={ACCENT} empty="No GDPR requests on file." data={[
          { name: 'Open', value: open, color: st.yellow }, { name: 'Overdue', value: overdue, color: st.red },
          { name: 'Completed', value: completed, color: st.green }, { name: 'Rejected', value: rejected, color: st.grey },
        ]} />
      </Panel>

      <Panel>
        <SectionTitle eyebrow="Compliance" title="Acknowledgement coverage" caption="Share of active users who have acknowledged the latest version of each document." />
        <Bars accent={ACCENT} format={v => `${v}%`} empty="No acknowledgement data yet." data={ack.map(a => ({ name: DOC_TYPES[a.document_type] || a.document_type, value: a.coverage_pct ?? 0 }))} />
      </Panel>

      <Panel>
        <SectionTitle eyebrow="Tasks" title="Legal tasks by status" caption={block.tasks.length === 0 ? 'No tasks created yet.' : 'Tasks for the Legal team.'} />
        <Bars accent={ACCENT} empty="No tasks yet." data={[
          { name: 'To do', value: block.tasks.filter(t => t.status === 'todo').length, color: st.grey },
          { name: 'In progress', value: block.tasks.filter(t => t.status === 'in_progress').length, color: st.yellow },
          { name: 'Done', value: block.tasks.filter(t => t.status === 'done').length, color: st.green },
        ]} />
      </Panel>

      <Panel>
        <SectionTitle eyebrow="Contracts Register" title="Partner and coach contracts" caption="Update a status as the paperwork moves." />
        {contracts.length === 0 ? <Note icon={Inbox}>No contracts tracked yet.</Note> : (
          <View style={{ gap: 8 }}>
            {contracts.map(c => (
              <View key={c.id} style={{ borderWidth: 1, borderColor: colors.border, borderRadius: 10, padding: 12, backgroundColor: colors.surfaceAlt, opacity: savingId === c.id ? 0.5 : 1 }}>
                <Text style={{ fontFamily: 'DMSans_600SemiBold', fontSize: 14, color: colors.textPrimary }}>{c.display_name}</Text>
                <Text style={{ fontFamily: 'DMSans_400Regular', fontSize: 12, color: colors.textSecondary, marginTop: 3 }}>{`${c.entity_type} \u00B7 ${c.contract_name}`}</Text>
                {!!c.notes && <Text style={{ fontFamily: 'DMSans_400Regular', fontSize: 12.5, color: colors.textSecondary, marginTop: 4, lineHeight: 18 }}>{c.notes}</Text>}
                {!!c.last_checked_by_label && <Text style={{ fontFamily: 'DMSans_400Regular', fontSize: 11.5, color: colors.textSecondary, marginTop: 4 }}>Last checked by {c.last_checked_by_label}</Text>}
                <View style={{ marginTop: 8 }}>
                  <Chips accent={ACCENT} value={c.status} onChange={v => v !== c.status && changeContract(c.id, v)} options={Object.entries(CONTRACT_LABELS).map(([key, label]) => ({ key, label }))} />
                </View>
              </View>
            ))}
          </View>
        )}
      </Panel>

      <Panel>
        <SectionTitle eyebrow="Compliance" title="GDPR request queue" caption={gdpr.length === 0 ? 'No requests on file today.' : 'Real requests, by status.'} />
        <Stats cells={[
          { key: 'o', label: 'Open requests', value: fmt(open), icon: Inbox, accent: st.yellow },
          { key: 'v', label: 'Overdue', value: fmt(overdue), icon: AlertTriangle, accent: overdue > 0 ? st.red : st.green },
          { key: 'c', label: 'Completed', value: fmt(completed), icon: CheckCircle2, accent: st.green },
          { key: 'r', label: 'Rejected', value: fmt(rejected), icon: AlertCircle },
        ]} />
        <View style={{ height: 14 }} />
        {gdpr.length === 0 ? <Note icon={Inbox}>No GDPR requests on file.</Note> : (
          <View style={{ gap: 8 }}>
            {gdpr.map(r => (
              <View key={r.id} style={{ borderWidth: 1, borderColor: colors.border, borderRadius: 10, padding: 12, backgroundColor: colors.surfaceAlt }}>
                <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' }}>
                  <Text style={{ fontFamily: 'DMSans_600SemiBold', fontSize: 14, color: colors.textPrimary }}>{GDPR_TYPES[r.request_type] || r.request_type}</Text>
                  <View style={{ flexDirection: 'row', alignItems: 'center', gap: 6 }}>
                    <Dot status={r.is_overdue ? 'red' : r.status === 'completed' ? 'green' : r.status === 'rejected' ? 'grey' : 'yellow'} />
                    <Text style={{ fontFamily: 'DMSans_600SemiBold', fontSize: 12, color: colors.textPrimary }}>{r.is_overdue ? 'Overdue' : r.status}</Text>
                  </View>
                </View>
                <Text style={{ fontFamily: 'DMSans_400Regular', fontSize: 12, color: colors.textSecondary, marginTop: 4 }}>{`Requested ${fmtDate(r.requested_at)} \u00B7 due ${fmtDate(r.due_at)}`}</Text>
                <View style={{ flexDirection: 'row', alignItems: 'center', gap: 6, marginTop: 4 }}><Mail size={12} color={colors.textSecondary} /><Text style={{ fontFamily: 'DMSans_400Regular', fontSize: 12, color: colors.textSecondary }}>{r.requester_label}</Text></View>
              </View>
            ))}
          </View>
        )}
      </Panel>

      <Panel>
        <SectionTitle eyebrow="Compliance" title="Terms and Privacy acknowledgement" caption="Share of active users who have acknowledged the latest version of each document." />
        <Stats columns={1} cells={ack.map(a => ({
          key: a.document_type, label: DOC_TYPES[a.document_type] || a.document_type, value: a.coverage_pct != null ? `${a.coverage_pct}%` : '-',
          sub: `${fmt(a.acknowledged_count)} of ${fmt(a.active_user_count)} active users${a.latest_version ? ` \u00B7 latest version ${a.latest_version}` : ' \u00B7 no version recorded yet'}`,
        }))} />
        {ack.length === 0 && <Note>No acknowledgement data yet.</Note>}
      </Panel>

      <Comparison entityLabel="Contracts resolved" value={cmp?.resolved_this_period ?? null} topValue={null} lowestValue={null}
        lastPeriodValue={cmp?.resolved_last_period ?? null} unit="contracts" window={win} onWindowChange={setWin} accent={ACCENT}
        emptyNote={cmp && cmp.resolved_this_period === 0 && cmp.resolved_last_period === 0 ? 'No contracts have moved to Signed this window or last. This fills in as real paperwork closes out.' : null} />
      <Panel>
        <SectionTitle eyebrow="Trend" title="Contracts resolved, weekly" />
        <Trend data={trend.map(w => ({ x: w.week_label, y: w.resolved_count }))} accent={ACCENT} empty="Not enough real paperwork closing out yet to show a weekly trend." />
      </Panel>

      <TeamSections team={TEAM} accent={ACCENT} block={block} hubLabel="Legal" canViewAll taskTitle="Tasks and Batches"
        taskCaption="Targets, batches and delegated work for the team."
        afterTasks={(
          <Panel>
            <SectionTitle eyebrow="Team" title="Individual folders" caption="Legal tasks grouped by who they are assigned to." />
            {folders.length === 0 ? <Note icon={FolderOpen}>No tasks assigned to anyone yet.</Note> : (
              <View style={{ gap: 10 }}>
                {folders.map(f => (
                  <View key={f.label} style={{ borderWidth: 1, borderColor: colors.border, borderRadius: 10, padding: 12, backgroundColor: colors.surfaceAlt }}>
                    <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8, marginBottom: 10 }}>
                      <Users size={14} color={ACCENT} />
                      <Text style={{ fontFamily: 'DMSans_700Bold', fontSize: 13, color: colors.textPrimary }}>{f.label}</Text>
                      <Text style={{ fontFamily: 'DMSans_400Regular', fontSize: 12, color: colors.textSecondary }}>{`(${f.tasks.length})`}</Text>
                    </View>
                    <View style={{ gap: 8 }}>
                      {f.tasks.map(t => (
                        <View key={t.id} style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: 12 }}>
                          <Text style={{ flex: 1, fontFamily: 'DMSans_400Regular', fontSize: 12.5, color: colors.textPrimary }} numberOfLines={1}>{t.title}</Text>
                          <Dot status={t.status === 'done' ? 'green' : t.status === 'in_progress' ? 'yellow' : 'grey'} />
                        </View>
                      ))}
                    </View>
                  </View>
                ))}
              </View>
            )}
          </Panel>
        )} />
    </HubScreen>
  )
}
