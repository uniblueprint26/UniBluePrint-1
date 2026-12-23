import { useCallback, useEffect, useMemo, useState } from 'react'
import { Text, View } from 'react-native'
import { AlertCircle, Bug, Inbox, Lightbulb, Server, ShieldAlert } from 'lucide-react-native'
import { useTheme } from '../../context/ThemeContext'
import {
  getTechAdvisorSnapshot, getTechEdgeFunctionSnapshot, getTechFunctionHealthRates, getTechGenerationUsageSummary,
  getTechIdeas, createTechIdea, setTechIdeaStatus, getTechIdeasTriagedComparison, getTechIdeasTriagedTrend,
} from '../../lib/studioMetrics'
import {
  HUB_ACCENTS, HubScreen, Panel, SectionTitle, Glance, Stats, Bars, Trend, Rows, Note, Dot, Chips, Field, Input, Button, FormPanel,
  Comparison, TaskBoard, TeamSections, useTeamBlock, useStatus, fmt, fmtEuro, fmtDate,
} from '../../components/hub/hubKit'

const TEAM = 'tech'
const ACCENT = HUB_ACCENTS.tech
const LINT_BASELINE = { errors: 0, warnings: 14, capturedAt: '2026-10-22' }
const IDEA_LABELS = { new: 'New', under_review: 'Under review', brought_to_founder: 'Brought to founder', actioned: 'Actioned', declined: 'Declined' }
const IDEA_DOT = { new: 'grey', under_review: 'yellow', brought_to_founder: 'yellow', actioned: 'green', declined: 'red' }
const RANGES = [{ key: 'day', label: 'Day' }, { key: 'week', label: 'Week' }, { key: 'month', label: 'Month' }, { key: 'year', label: 'Year' }]

export default function TechHubScreen({ navigation }) {
  const { colors } = useTheme()
  const st = useStatus()
  const block = useTeamBlock(TEAM)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [findings, setFindings] = useState([])
  const [fns, setFns] = useState([])
  const [genUsage, setGenUsage] = useState({ call_count: 0, total_cost_cents: 0, by_function: [] })
  const [genRange, setGenRange] = useState('month')
  const [ideas, setIdeas] = useState([])
  const [win, setWin] = useState('week')
  const [cmp, setCmp] = useState(null)
  const [trend, setTrend] = useState([])
  const [form, setForm] = useState({ title: '', description: '' })
  const [busy, setBusy] = useState(false)
  const [qaOnly, setQaOnly] = useState(false)

  const load = useCallback(async () => {
    setLoading(true); setError('')
    try {
      const [a, e, , g, i, c, t] = await Promise.all([
        getTechAdvisorSnapshot(), getTechEdgeFunctionSnapshot(), getTechFunctionHealthRates(), getTechGenerationUsageSummary(genRange),
        getTechIdeas(), getTechIdeasTriagedComparison(win), getTechIdeasTriagedTrend(8),
      ])
      setFindings(a.value || []); setFns(e.value || [])
      setGenUsage(g.value || { call_count: 0, total_cost_cents: 0, by_function: [] })
      setIdeas(i.value || []); setCmp(c.value || null); setTrend(t.value || [])
    } catch (err) { setError(err.message || 'Could not load dashboard data.') } finally { setLoading(false) }
  }, [genRange, win])
  useEffect(() => { load() }, [load])

  const sev = useMemo(() => {
    const t = { security: { ERROR: 0, WARN: 0, INFO: 0 }, performance: { ERROR: 0, WARN: 0, INFO: 0 } }
    for (const f of findings) if (t[f.category]) t[f.category][f.level] = (t[f.category][f.level] || 0) + f.finding_count
    return t
  }, [findings])
  const totalErrors = sev.security.ERROR + sev.performance.ERROR
  const totalFindings = findings.reduce((a, f) => a + f.finding_count, 0)
  const capturedAt = findings[0]?.captured_at || fns[0]?.captured_at || null
  const fnCounts = {
    total: fns.length, active: fns.filter(f => f.status === 'ACTIVE').length,
    verified: fns.filter(f => f.verify_jwt).length, publicNoJwt: fns.filter(f => !f.verify_jwt).length,
  }
  const awaiting = ideas.filter(i => i.status === 'new' || i.status === 'under_review').length

  async function submitIdea() {
    if (!form.title.trim()) return
    setBusy(true)
    try { await createTechIdea(form.title.trim(), form.description.trim() || null); setForm({ title: '', description: '' }); setIdeas((await getTechIdeas()).value || []) }
    catch (e) { setError(e.message || 'Could not submit that idea.') } finally { setBusy(false) }
  }
  async function changeIdea(id, status) {
    try { await setTechIdeaStatus(id, status); setIdeas((await getTechIdeas()).value || []) }
    catch (e) { setError(e.message || 'Could not update that idea.') }
  }

  const qaBlock = useMemo(() => qaOnly ? { ...block, tasks: block.tasks.filter(t => (t.batch_label || '').trim().toLowerCase() === 'qa') } : block, [block, qaOnly])
  const sevData = c => [{ name: 'Error', value: sev[c].ERROR, color: st.red }, { name: 'Warn', value: sev[c].WARN, color: st.yellow }, { name: 'Info', value: sev[c].INFO, color: st.grey }]

  const glance = [
    { key: 'e', label: 'Error findings', value: fmt(totalErrors), health: totalErrors > 0 ? 'critical' : 'good' },
    { key: 'f', label: 'Edge Functions', value: fmt(fnCounts.total) },
    { key: 'i', label: 'Ideas to triage', value: fmt(awaiting), health: ideas.some(i => i.status === 'brought_to_founder') ? 'warn' : undefined },
  ]

  return (
    <HubScreen hubKey={TEAM} title="Tech Dashboard" accent={ACCENT} navigation={navigation}
      subtitle="Live platform health, an idea inbox and the QA and test board."
      error={error || block.error} loading={loading} onRefresh={async () => { await load(); await block.reload() }}
      glance={<Glance items={glance} accent={ACCENT} />}>

      <Panel>
        <SectionTitle eyebrow="Snapshot" title="Health at a glance" caption={`Security and performance advisor counts, captured ${capturedAt ? new Date(capturedAt).toLocaleString('en-IE', { day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit' }) : 'not yet'}. A snapshot, not a live feed.`} />
        <Stats cells={[
          { key: 'a', label: 'Error findings', value: fmt(totalErrors), icon: ShieldAlert, accent: totalErrors > 0 ? st.red : st.green },
          { key: 'b', label: 'Total advisor findings', value: fmt(totalFindings), icon: AlertCircle, accent: st.yellow },
          { key: 'c', label: 'Deployed Edge Functions', value: fmt(fnCounts.total), icon: Server },
          { key: 'd', label: `Lint warnings (${LINT_BASELINE.capturedAt})`, value: fmt(LINT_BASELINE.warnings), icon: Bug, accent: LINT_BASELINE.errors > 0 ? st.red : st.yellow },
        ]} />
      </Panel>

      <Panel><SectionTitle eyebrow="Live health" title="Security advisor findings" /><Bars data={sevData('security')} accent={ACCENT} /></Panel>
      <Panel><SectionTitle eyebrow="Live health" title="Performance advisor findings" /><Bars data={sevData('performance')} accent={ACCENT} /></Panel>
      <Panel>
        <SectionTitle eyebrow="Infrastructure" title="Edge Functions" caption={`${fmt(fnCounts.total)} deployed functions.`} />
        <Bars accent={ACCENT} data={[{ name: 'Active', value: fnCounts.active, color: st.green }, { name: 'JWT verified', value: fnCounts.verified }, { name: 'Public (no JWT)', value: fnCounts.publicNoJwt, color: st.yellow }]} />
      </Panel>

      <Panel>
        <SectionTitle eyebrow="AI generation" title="Generation calls by function"
          caption={genUsage.call_count === 0 ? 'No real AI generation calls logged in this range.' : `${fmt(genUsage.call_count)} real calls, ${fmtEuro(genUsage.total_cost_cents)} estimated cost in this range.`} />
        <View style={{ marginBottom: 12 }}><Chips accent={ACCENT} options={RANGES} value={genRange} onChange={setGenRange} /></View>
        <Bars accent={ACCENT} data={(genUsage.by_function || []).map(f => ({ name: f.function_name, value: f.calls }))} empty="No AI generation calls logged yet in this range." />
      </Panel>

      <Panel>
        <SectionTitle eyebrow="Live health" title="Advisor findings mix" caption="Security and performance combined into one mix." />
        <Bars accent={ACCENT} empty="No advisor snapshot captured yet." data={[
          { name: 'Error', value: sev.security.ERROR + sev.performance.ERROR, color: st.red },
          { name: 'Warn', value: sev.security.WARN + sev.performance.WARN, color: st.yellow },
          { name: 'Info', value: sev.security.INFO + sev.performance.INFO, color: st.grey },
        ]} />
      </Panel>

      <Panel>
        <SectionTitle eyebrow="Drill-down" title="Advisor findings by check" caption="Every check the advisors report, with its severity and count." />
        <Rows empty="No advisor snapshot captured yet." rows={findings.map(f => ({
          key: `${f.category}-${f.lint_name}`, title: f.title, sub: `${f.category} \u00B7 ${f.level}`, value: fmt(f.finding_count),
          right: <Dot status={f.level === 'ERROR' ? 'red' : f.level === 'WARN' ? 'yellow' : 'grey'} />,
        }))} />
      </Panel>

      <Panel>
        <SectionTitle eyebrow="Drill-down" title="Deployed Edge Functions" />
        <Rows empty="No Edge Function snapshot captured yet." rows={fns.map(f => ({
          key: f.slug, title: f.slug, sub: `v${f.version} \u00B7 ${f.verify_jwt ? 'JWT verified' : 'Public'}`,
          right: <View style={{ flexDirection: 'row', alignItems: 'center', gap: 6 }}><Dot status={f.status === 'ACTIVE' ? 'green' : 'grey'} /><Text style={{ fontFamily: 'DMSans_400Regular', fontSize: 11.5, color: colors.textSecondary }}>{f.status}</Text></View>,
        }))} />
      </Panel>

      <Panel>
        <SectionTitle eyebrow="Ideas" title="Idea Inbox" caption="Anyone on Tech can submit an idea. A team lead triages it: under review, actioned, declined, or brought to the founder." />
        <FormPanel>
          <Field label="Title"><Input value={form.title} onChangeText={v => setForm(f => ({ ...f, title: v }))} placeholder="What is the idea" /></Field>
          <Field label="Description"><Input value={form.description} onChangeText={v => setForm(f => ({ ...f, description: v }))} placeholder="Optional detail" /></Field>
          <Button label="Submit idea" icon={Lightbulb} accent={ACCENT} busy={busy} disabled={!form.title.trim()} onPress={submitIdea} />
        </FormPanel>
        <View style={{ height: 14 }} />
        {ideas.length === 0 ? <Note icon={Inbox}>No ideas submitted yet. Add the first one above.</Note> : (
          <View style={{ gap: 8 }}>
            {ideas.map(idea => (
              <View key={idea.id} style={{ borderWidth: 1, borderColor: colors.border, borderRadius: 10, padding: 12, backgroundColor: colors.surfaceAlt }}>
                <Text style={{ fontFamily: 'DMSans_600SemiBold', fontSize: 14, color: colors.textPrimary }}>{idea.title}</Text>
                {!!idea.description && <Text style={{ fontFamily: 'DMSans_400Regular', fontSize: 12.5, color: colors.textSecondary, marginTop: 3, lineHeight: 18 }}>{idea.description}</Text>}
                <Text style={{ fontFamily: 'DMSans_400Regular', fontSize: 11.5, color: colors.textSecondary, marginTop: 4 }}>{`${idea.submitted_by_label} \u00B7 ${fmtDate(idea.created_at)}`}</Text>
                {!!idea.reviewer_notes && <Text style={{ fontFamily: 'DMSans_400Regular', fontSize: 12, color: colors.textSecondary, marginTop: 4, fontStyle: 'italic' }}>{idea.reviewer_notes}</Text>}
                <View style={{ marginTop: 8 }}>
                  {block.isLead
                    ? <Chips accent={ACCENT} value={idea.status} onChange={v => v !== idea.status && changeIdea(idea.id, v)} options={Object.entries(IDEA_LABELS).map(([key, label]) => ({ key, label }))} />
                    : <View style={{ flexDirection: 'row', alignItems: 'center', gap: 6 }}><Dot status={IDEA_DOT[idea.status]} /><Text style={{ fontFamily: 'DMSans_600SemiBold', fontSize: 12, color: colors.textPrimary }}>{IDEA_LABELS[idea.status] || idea.status}</Text></View>}
                </View>
              </View>
            ))}
          </View>
        )}
      </Panel>

      <Comparison entityLabel="Ideas triaged" value={cmp?.triaged_this_period ?? null} topValue={null} lowestValue={null}
        lastPeriodValue={cmp?.triaged_last_period ?? null} unit="ideas" window={win} onWindowChange={setWin} accent={ACCENT}
        emptyNote={cmp && cmp.triaged_this_period === 0 && cmp.triaged_last_period === 0 ? 'No ideas have been triaged this window or last. This fills in as the team works through the inbox.' : null} />

      <Panel>
        <SectionTitle eyebrow="Trend" title="Ideas triaged, weekly" />
        <Trend data={trend.map(w => ({ x: w.week_label, y: w.triaged_count }))} accent={ACCENT} empty="Not enough real triage activity yet to show a weekly trend." />
      </Panel>

      <Panel>
        <SectionTitle eyebrow="QA" title="QA / Test Board" caption={'Use the batch label "QA" for test tracking so it can be filtered to just those tasks.'} />
        <View style={{ marginBottom: 12 }}>
          <Chips accent={ACCENT} value={qaOnly ? 'qa' : 'all'} onChange={v => setQaOnly(v === 'qa')} options={[{ key: 'all', label: 'All tasks' }, { key: 'qa', label: 'QA only' }]} />
        </View>
        <TaskBoard block={qaBlock} accent={ACCENT} emptyLabel={qaOnly ? 'No QA tasks yet. Add one with the batch label QA.' : 'No tasks yet. Add the first one above.'} />
      </Panel>

      <TeamSections team={TEAM} accent={ACCENT} block={block} hubLabel="Tech" hideTasks />
    </HubScreen>
  )
}
