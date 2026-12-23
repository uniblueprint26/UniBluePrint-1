import { useCallback, useEffect, useMemo, useState } from 'react'
import { Switch, Text, View } from 'react-native'
import { Eye, Inbox, Mail, MousePointerClick, Save, Star } from 'lucide-react-native'
import { useTheme } from '../../context/ThemeContext'
import {
  getMarketingEngagementFunnel, getMarketingEngagementByPartner, getMarketingDealClaimsComparison,
  getMarketingEarlyAccessSignups, getMarketingEarlyAccessSignupsByMonth,
  getMarketingFeaturedContent, setMarketingFeaturedContentActive, updateMarketingFeaturedContentDetails,
} from '../../lib/studioMetrics'
import {
  HUB_ACCENTS, HubScreen, Panel, SectionTitle, Glance, Stats, Bars, Trend, Rows, Note, Dot, Field, Input, Button, Comparison,
  TeamSections, useTeamBlock, useStatus, fmt, fmtDate,
} from '../../components/hub/hubKit'

const TEAM = 'marketing'
const ACCENT = HUB_ACCENTS.marketing
const TYPES = { foundation_service: 'Foundation service', coach: 'Coach', lifestyle_partner: 'Lifestyle partner', campus_board: 'Campus board', course_board: 'Course board' }

export default function MarketingHubScreen({ navigation }) {
  const { colors } = useTheme()
  const st = useStatus()
  const block = useTeamBlock(TEAM)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [funnel, setFunnel] = useState(null)
  const [byPartner, setByPartner] = useState([])
  const [cmp, setCmp] = useState(null)
  const [win, setWin] = useState('week')
  const [signups, setSignups] = useState([])
  const [byMonth, setByMonth] = useState([])
  const [featured, setFeatured] = useState([])
  const [drafts, setDrafts] = useState({})
  const [saving, setSaving] = useState(null)

  const applyFeatured = rows => {
    setFeatured(rows)
    setDrafts(Object.fromEntries(rows.map(f => [f.id, { caption: f.caption || '', ctaLabel: f.cta_label || '', priority: String(f.priority ?? 0) }])))
  }

  const load = useCallback(async () => {
    setLoading(true); setError('')
    try {
      const [fn, bp, cm, su, sm, ft] = await Promise.all([
        getMarketingEngagementFunnel(), getMarketingEngagementByPartner(), getMarketingDealClaimsComparison(win),
        getMarketingEarlyAccessSignups(), getMarketingEarlyAccessSignupsByMonth(), getMarketingFeaturedContent(),
      ])
      setFunnel(fn.value || null); setByPartner(bp.value || []); setCmp(cm.value || null)
      setSignups(su.value || []); setByMonth(sm.value || []); applyFeatured(ft.value || [])
    } catch (e) { setError(e.message || 'Could not load dashboard data.') } finally { setLoading(false) }
  }, [win])
  useEffect(() => { load() }, [load])

  const activeCount = featured.filter(f => f.active).length
  const byType = useMemo(() => {
    const n = {}
    for (const f of featured) if (f.active) n[f.content_type] = (n[f.content_type] || 0) + 1
    return n
  }, [featured])

  async function toggle(id, active) {
    setSaving(id)
    try { await setMarketingFeaturedContentActive(id, active); applyFeatured((await getMarketingFeaturedContent()).value || []) }
    catch (e) { setError(e.message || 'Could not update that featured row.') } finally { setSaving(null) }
  }
  async function saveDraft(id) {
    const d = drafts[id]
    if (!d) return
    setSaving(id)
    try {
      await updateMarketingFeaturedContentDetails(id, { caption: d.caption.trim() || null, ctaLabel: d.ctaLabel.trim() || null, priority: d.priority !== '' ? Number(d.priority) : null })
      applyFeatured((await getMarketingFeaturedContent()).value || [])
    } catch (e) { setError(e.message || 'Could not save that featured row.') } finally { setSaving(null) }
  }
  const setDraft = (id, k, v) => setDrafts(d => ({ ...d, [id]: { ...d[id], [k]: v } }))

  const glance = [
    { key: 'a', label: 'Active featured pins', value: fmt(activeCount), sub: `of ${fmt(featured.length)} total` },
    { key: 'b', label: 'Real deal views', value: fmt(funnel?.real_views), health: funnel?.real_claims > 0 ? 'good' : undefined },
    { key: 'c', label: 'Early access signups', value: fmt(signups.length) },
  ]

  return (
    <HubScreen hubKey={TEAM} title="Marketing Dashboard" accent={ACCENT} navigation={navigation}
      subtitle="Deal engagement, early access leads, the featured content rotation and the content and campaign task board."
      error={error || block.error} loading={loading} onRefresh={async () => { await load(); await block.reload() }}
      glance={<Glance items={glance} accent={ACCENT} />}>

      <Panel>
        <SectionTitle eyebrow="Snapshot" title="Engagement at a glance" caption="Real counts. Demo accounts are left out." />
        <Stats cells={[
          { key: 'a', label: 'Real deal views', value: fmt(funnel?.real_views), icon: Eye, accent: ACCENT },
          { key: 'b', label: 'Real deal claims', value: fmt(funnel?.real_claims), icon: MousePointerClick, accent: funnel?.real_claims > 0 ? st.green : st.yellow },
          { key: 'c', label: 'Early access signups', value: fmt(signups.length), icon: Mail },
          { key: 'd', label: 'Active featured pins', value: fmt(activeCount), icon: Star, accent: ACCENT },
        ]} />
      </Panel>

      <Panel>
        <SectionTitle eyebrow="Real" title="Deal views to claims" caption={funnel ? `${fmt(funnel.total_views)} raw views and ${fmt(funnel.total_claims)} raw claims are logged. ${fmt(funnel.banned_views)} views and ${fmt(funnel.banned_claims)} claims are from demo accounts and are left out.` : 'Loading...'} />
        <Bars accent={ACCENT} data={funnel ? [
          { name: 'Real views', value: funnel.real_views, color: ACCENT },
          { name: 'Real claims', value: funnel.real_claims, color: funnel.real_claims > 0 ? st.green : st.red },
        ] : []} empty="Loading..." />
      </Panel>

      <Panel>
        <SectionTitle eyebrow="Top of funnel" title="Early access signups, per month" />
        <Trend data={byMonth.map(m => ({ x: m.month_label, y: m.signup_count }))} accent={ACCENT} empty="Not enough real signups yet to show a monthly trend." />
      </Panel>

      <Panel>
        <SectionTitle eyebrow="Live" title="Currently featured, by type" caption={`${fmt(activeCount)} of ${fmt(featured.length)} featured rows are active on the Home Spotlight right now.`} />
        <Bars accent={ACCENT} data={Object.keys(TYPES).map(k => ({ name: TYPES[k], value: byType[k] || 0 }))} empty="Nothing currently featured." />
      </Panel>

      <Panel>
        <SectionTitle eyebrow="Drill-down" title="Per-partner engagement" caption="Real views and claims for each partner. Demo accounts and sample partners are left out." />
        <Rows accent={ACCENT} empty="No real per-partner engagement yet." rows={byPartner.map(p => ({ key: p.partner_name, title: p.partner_name, sub: `${fmt(p.real_views)} views \u00B7 ${fmt(p.real_claims)} claims` }))} />
      </Panel>

      <Panel>
        <SectionTitle eyebrow="Manage" title="Featured Content" caption="What is in rotation on the Home Spotlight today. Turn a pin off or on, or edit its caption, button label and order." />
        {featured.length === 0 ? <Note icon={Inbox}>Loading...</Note> : (
          <View style={{ gap: 10 }}>
            {featured.map(f => {
              const d = drafts[f.id] || { caption: '', ctaLabel: '', priority: '0' }
              return (
                <View key={f.id} style={{ borderWidth: 1, borderColor: colors.border, borderRadius: 10, padding: 12, backgroundColor: colors.surfaceAlt }}>
                  <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: 8 }}>
                    <View style={{ flex: 1 }}>
                      <Text style={{ fontFamily: 'DMSans_600SemiBold', fontSize: 13.5, color: colors.textPrimary }}>{TYPES[f.content_type] || f.content_type}</Text>
                      <Text style={{ fontFamily: 'DMSans_400Regular', fontSize: 11.5, color: colors.textSecondary }} numberOfLines={1}>{String(f.ref_id)}</Text>
                    </View>
                    <Text style={{ fontFamily: 'DMSans_600SemiBold', fontSize: 12, color: f.active ? st.green : colors.textSecondary }}>{f.active ? 'Active' : 'Off'}</Text>
                    <Switch value={!!f.active} disabled={saving === f.id} onValueChange={v => toggle(f.id, v)} trackColor={{ true: ACCENT }} />
                  </View>
                  <View style={{ marginTop: 10 }}>
                    <Field label="Caption"><Input value={d.caption} onChangeText={v => setDraft(f.id, 'caption', v)} placeholder="Editorial caption" /></Field>
                    <View style={{ flexDirection: 'row', gap: 10 }}>
                      <View style={{ flex: 2 }}><Field label="Button label"><Input value={d.ctaLabel} onChangeText={v => setDraft(f.id, 'ctaLabel', v)} placeholder="Optional" /></Field></View>
                      <View style={{ flex: 1 }}><Field label="Order"><Input value={d.priority} onChangeText={v => setDraft(f.id, 'priority', v)} keyboardType="numeric" /></Field></View>
                    </View>
                    <Button label="Save" icon={Save} accent={ACCENT} busy={saving === f.id} onPress={() => saveDraft(f.id)} />
                  </View>
                </View>
              )
            })}
          </View>
        )}
      </Panel>

      <Panel>
        <SectionTitle eyebrow="Real" title="Early Access Leads" caption="Every real early access signup." />
        <Rows empty="No early access signups yet." rows={signups.map(x => ({
          key: x.id, title: x.email, sub: `${x.source || 'No source'} \u00B7 ${fmtDate(x.created_at)}`,
          right: <View style={{ flexDirection: 'row', alignItems: 'center', gap: 6 }}><Dot status={x.marketing_consent ? 'green' : 'grey'} /><Text style={{ fontFamily: 'DMSans_400Regular', fontSize: 11.5, color: colors.textSecondary }}>{x.marketing_consent ? 'Consent' : 'No consent'}</Text></View>,
        }))} />
      </Panel>

      <Comparison entityLabel="Real deal claims" value={cmp?.claims_this_period ?? null} topValue={null} lowestValue={null}
        lastPeriodValue={cmp?.claims_last_period ?? null} unit="claims" window={win} onWindowChange={setWin} accent={ACCENT}
        emptyNote={cmp && cmp.claims_this_period === 0 && cmp.claims_last_period === 0 ? 'No real deal claims this window or last. This fills in the moment a real student claims a deal.' : null} />

      <TeamSections team={TEAM} accent={ACCENT} block={block} hubLabel="Marketing" taskTitle="Content and Campaign Task Board"
        taskCaption="Content batches, campaign targets and delegated work for the team." />
    </HubScreen>
  )
}
