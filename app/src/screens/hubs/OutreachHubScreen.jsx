import { useCallback, useEffect, useMemo, useState } from 'react'
import { Text, View } from 'react-native'
import { AlertCircle, Handshake, Heart, HeartHandshake, Inbox, Megaphone, PhoneCall, UserCheck, Users } from 'lucide-react-native'
import { useTheme } from '../../context/ThemeContext'
import {
  getOutreachInboundPipeline, getOutreachCoachRecruitmentSnapshot, getOutreachPartnerSnapshot,
  getOutreachPartnerGrowthByMonth, getOutreachPartnerFollowTrendByMonth,
  getOutreachContacts, createOutreachContact, setOutreachContactStatus, getOutreachContactsSignedComparison,
} from '../../lib/studioMetrics'
import {
  HUB_ACCENTS, HubScreen, Panel, SectionTitle, Glance, Stats, Bars, Trend, Rows, Note, Callout, Chips, Field, Input, Button, FormPanel,
  Comparison, TeamSections, useTeamBlock, useStatus, fmt, fmtDate, todayISO,
} from '../../components/hub/hubKit'

const TEAM = 'outreach'
const ACCENT = HUB_ACCENTS.outreach
const TYPES = { partner: 'Partner', coach: 'Coach', ambassador: 'Ambassador', handler: 'Campus Handler', other: 'Other' }
const STATUSES = { contacted: 'Contacted', responded: 'Responded', declined: 'Declined', signed: 'Signed' }
const STATUS_DOT = { contacted: 'grey', responded: 'yellow', declined: 'red', signed: 'green' }

export default function OutreachHubScreen({ navigation }) {
  const { colors } = useTheme()
  const st = useStatus()
  const block = useTeamBlock(TEAM)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [pipeline, setPipeline] = useState([])
  const [coach, setCoach] = useState(null)
  const [partner, setPartner] = useState(null)
  const [growth, setGrowth] = useState([])
  const [follows, setFollows] = useState([])
  const [contacts, setContacts] = useState([])
  const [win, setWin] = useState('week')
  const [cmp, setCmp] = useState(null)
  const [form, setForm] = useState({ entityType: 'partner', entityName: '', contactChannel: '', contactedAt: todayISO(), notes: '' })
  const [busy, setBusy] = useState(false)

  const load = useCallback(async () => {
    setLoading(true); setError('')
    try {
      const [p, c, pa, g, f, ct, cm] = await Promise.all([
        getOutreachInboundPipeline(), getOutreachCoachRecruitmentSnapshot(), getOutreachPartnerSnapshot(),
        getOutreachPartnerGrowthByMonth(), getOutreachPartnerFollowTrendByMonth(), getOutreachContacts(),
        getOutreachContactsSignedComparison(win),
      ])
      setPipeline(p.value || []); setCoach(c.value || null); setPartner(pa.value || null)
      setGrowth(g.value || []); setFollows(f.value || []); setContacts(ct.value || []); setCmp(cm.value || null)
    } catch (e) { setError(e.message || 'Could not load dashboard data.') } finally { setLoading(false) }
  }, [win])
  useEffect(() => { load() }, [load])

  const byStatus = useMemo(() => {
    const n = { contacted: 0, responded: 0, declined: 0, signed: 0 }
    for (const c of contacts) n[c.status] = (n[c.status] || 0) + 1
    return n
  }, [contacts])
  const totalPipeline = pipeline.reduce((a, p) => a + (p.pipeline_count || 0), 0)

  async function logContact() {
    if (!form.entityName.trim()) return
    setBusy(true)
    try {
      await createOutreachContact({
        entityType: form.entityType, entityName: form.entityName.trim(), contactChannel: form.contactChannel.trim() || null,
        contactedAt: form.contactedAt ? new Date(form.contactedAt).toISOString() : null, notes: form.notes.trim() || null, status: 'contacted',
      })
      setForm({ entityType: 'partner', entityName: '', contactChannel: '', contactedAt: todayISO(), notes: '' })
      setContacts((await getOutreachContacts()).value || [])
    } catch (e) { setError(e.message || 'Could not log that contact.') } finally { setBusy(false) }
  }
  async function changeStatus(id, status) {
    try {
      await setOutreachContactStatus(id, status)
      setContacts((await getOutreachContacts()).value || [])
      setCmp((await getOutreachContactsSignedComparison(win)).value || null)
    } catch (e) { setError(e.message || 'Could not update that contact.') }
  }

  const glance = [
    { key: 'rp', label: 'Real partners', value: fmt(partner?.real_partners), sub: `${fmt(partner?.active_partners)} active` },
    { key: 'lc', label: 'Live coaches', value: fmt(coach?.real_live_coaches), health: coach && coach.real_live_coaches === 0 ? 'critical' : 'good' },
    { key: 'cs', label: 'Contacts signed', value: fmt(byStatus.signed), sub: `of ${fmt(contacts.length)} logged` },
  ]

  return (
    <HubScreen hubKey={TEAM} title="Outreach Dashboard" accent={ACCENT} navigation={navigation}
      subtitle="Inbound pipeline, partner and coach recruitment, the outreach log and the campaign task board."
      error={error || block.error} loading={loading} onRefresh={async () => { await load(); await block.reload() }}
      glance={<Glance items={glance} accent={ACCENT} />}>

      <Panel>
        <SectionTitle eyebrow="Snapshot" title="Partners and top of funnel" caption="Real counts. Demo and sample partner rows are left out." />
        <Stats cells={[
          { key: 'a', label: 'Real partners', value: fmt(partner?.real_partners), icon: Handshake, accent: ACCENT },
          { key: 'b', label: 'Active partners', value: fmt(partner?.active_partners), icon: UserCheck, accent: st.green },
          { key: 'c', label: 'Verified partners', value: fmt(partner?.verified_partners), icon: UserCheck, accent: partner?.verified_partners > 0 ? st.green : st.yellow },
          { key: 'd', label: 'Early access signups', value: fmt(partner?.early_access_signups), icon: Heart },
        ]} />
      </Panel>

      <Panel>
        <SectionTitle eyebrow="Drill-down" title="Inbound pipeline" caption={totalPipeline === 0 ? 'Nothing inbound yet. This fills in as real enquiries and applications arrive.' : `${fmt(totalPipeline)} real inbound records across every enquiry and application type.`} />
        <Bars data={pipeline.map(p => ({ name: p.display_label, value: p.pipeline_count }))} accent={ACCENT} empty="No pipeline data yet." />
        <Text style={{ marginTop: 12, fontFamily: 'DMSans_400Regular', fontSize: 12, color: colors.textSecondary }}>Referrals: {fmt(partner?.referrals_count)}</Text>
      </Panel>

      <Panel>
        <SectionTitle eyebrow="Important" title="Real coach recruitment" caption="Checked live. This is the real number, not rounded up." />
        {coach ? (
          <>
            <Callout status={coach.real_live_coaches > 0 ? 'green' : 'red'}>
              {`${fmt(coach.real_live_coaches)} real, live Elevation coach${coach.real_live_coaches === 1 ? '' : 'es'} today.`}
              {coach.real_live_coaches === 0 ? ' Real coach recruitment has not landed a live coach yet.' : ''}
            </Callout>
            <View style={{ height: 14 }} />
            <Bars accent={ACCENT} data={[
              { name: 'Real live coaches', value: coach.real_live_coaches, color: coach.real_live_coaches > 0 ? st.green : st.red },
              { name: 'Demo accounts', value: coach.banned_demo_accounts, color: st.grey },
              { name: 'Seed listings', value: coach.seed_listings, color: st.grey },
            ]} />
            <Text style={{ marginTop: 10, fontFamily: 'DMSans_400Regular', fontSize: 12, color: colors.textSecondary, lineHeight: 18 }}>
              {`${fmt(coach.total_coach_profiles)} coach profiles in total. Seed listings have no real person behind them.`}
            </Text>
          </>
        ) : <Note icon={Users}>Loading...</Note>}
      </Panel>

      <Panel>
        <SectionTitle eyebrow="Growth" title="Partner growth, new per month" />
        <Trend data={growth.map(m => ({ x: m.month_label, y: m.new_partners }))} accent={ACCENT} empty="Not enough real partner growth yet to show a trend." />
      </Panel>
      <Panel>
        <SectionTitle eyebrow="Engagement" title="Partner follows, per month" />
        <Trend data={follows.map(m => ({ x: m.month_label, y: m.new_follows }))} accent={ACCENT} empty="Not enough real engagement yet to show a trend." />
      </Panel>

      <Panel>
        <SectionTitle eyebrow="Log" title="Outreach Log" caption="Who has been contacted, when, and the outcome." />
        <FormPanel>
          <Field label="Type"><Chips accent={ACCENT} value={form.entityType} onChange={v => setForm(f => ({ ...f, entityType: v }))} options={Object.entries(TYPES).map(([key, label]) => ({ key, label }))} /></Field>
          <Field label="Name"><Input value={form.entityName} onChangeText={v => setForm(f => ({ ...f, entityName: v }))} placeholder="Who was contacted" /></Field>
          <View style={{ flexDirection: 'row', gap: 10 }}>
            <View style={{ flex: 1 }}><Field label="Channel"><Input value={form.contactChannel} onChangeText={v => setForm(f => ({ ...f, contactChannel: v }))} placeholder="Email, phone" /></Field></View>
            <View style={{ flex: 1 }}><Field label="Contacted"><Input value={form.contactedAt} onChangeText={v => setForm(f => ({ ...f, contactedAt: v }))} placeholder="YYYY-MM-DD" autoCapitalize="none" /></Field></View>
          </View>
          <Field label="Notes"><Input value={form.notes} onChangeText={v => setForm(f => ({ ...f, notes: v }))} placeholder="Optional detail" /></Field>
          <Button label="Log contact" icon={PhoneCall} accent={ACCENT} busy={busy} disabled={!form.entityName.trim()} onPress={logContact} />
        </FormPanel>
        <View style={{ height: 14 }} />
        <Stats cells={[
          { key: 'c', label: 'Contacted', value: fmt(byStatus.contacted), icon: PhoneCall },
          { key: 'r', label: 'Responded', value: fmt(byStatus.responded), icon: Megaphone, accent: st.yellow },
          { key: 'd', label: 'Declined', value: fmt(byStatus.declined), icon: AlertCircle, accent: st.red },
          { key: 's', label: 'Signed', value: fmt(byStatus.signed), icon: HeartHandshake, accent: st.green },
        ]} />
        <View style={{ height: 14 }} />
        {contacts.length === 0 ? <Note icon={Inbox}>No outreach logged yet. Use the form above to log the first contact.</Note> : (
          <View style={{ gap: 8 }}>
            {contacts.map(c => (
              <View key={c.id} style={{ borderWidth: 1, borderColor: colors.border, borderRadius: 10, padding: 12, backgroundColor: colors.surfaceAlt }}>
                <Text style={{ fontFamily: 'DMSans_600SemiBold', fontSize: 14, color: colors.textPrimary }}>{c.entity_name}</Text>
                <Text style={{ fontFamily: 'DMSans_400Regular', fontSize: 12, color: colors.textSecondary, marginTop: 3, lineHeight: 17 }}>
                  {`${TYPES[c.entity_type] || c.entity_type} \u00B7 ${c.contact_channel || 'No channel'} \u00B7 ${fmtDate(c.contacted_at)} \u00B7 ${c.logged_by_label || ''}`}
                </Text>
                {!!c.notes && <Text style={{ fontFamily: 'DMSans_400Regular', fontSize: 12.5, color: colors.textSecondary, marginTop: 4, lineHeight: 18 }}>{c.notes}</Text>}
                <View style={{ marginTop: 8 }}>
                  <Chips accent={st[STATUS_DOT[c.status]] === st.grey ? ACCENT : st[STATUS_DOT[c.status]]} value={c.status}
                    onChange={v => v !== c.status && changeStatus(c.id, v)} options={Object.entries(STATUSES).map(([key, label]) => ({ key, label }))} />
                </View>
              </View>
            ))}
          </View>
        )}
      </Panel>

      <Comparison entityLabel="Contacts signed" value={cmp?.signed_this_period ?? null} topValue={null} lowestValue={null}
        lastPeriodValue={cmp?.signed_last_period ?? null} unit="contacts" window={win} onWindowChange={setWin} accent={ACCENT}
        emptyNote={cmp && cmp.signed_this_period === 0 && cmp.signed_last_period === 0 ? 'No contacts have moved to Signed this window or last. This fills in as real outreach closes out.' : null} />

      <TeamSections team={TEAM} accent={ACCENT} block={block} hubLabel="Outreach" taskTitle="Campaign Task Board"
        taskCaption="Outreach campaigns, targets, batches and delegated work for the team." />
    </HubScreen>
  )
}
