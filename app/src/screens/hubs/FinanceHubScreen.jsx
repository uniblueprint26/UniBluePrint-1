import { useCallback, useEffect, useMemo, useState } from 'react'
import { Text, TouchableOpacity, View } from 'react-native'
import {
  AlertTriangle, Euro, GraduationCap, Handshake, Landmark, Megaphone, PiggyBank, Receipt, TrendingUp, UserCheck, Users, Wallet,
  CheckCircle2, XCircle, CreditCard,
} from 'lucide-react-native'
import { useTheme } from '../../context/ThemeContext'
import {
  getFinanceRevenueSnapshot, getFinanceOneTimePayments, getFinanceMarginSummary, getFinanceCommissionSummary,
  getFinancePartnerPayoutSummary, getFinanceCoachPayoutSummary, getFinancePendingCoachPayouts, getFinancePayoutFailureQueue,
  getFinanceRevenueByCohort, getFinanceCoachRevenueComparison, getMoneyRequests, getFinanceRevenueByTier, getPartnerTierAdminList, decideMoneyRequest, findRising,
} from '../../lib/studioMetrics'
import FinanceToolkit, { TIER_LABELS } from '../../components/hub/FinanceToolkit'
import {
  HUB_ACCENTS, HubScreen, Panel, SectionTitle, Glance, Stats, Trend, Note, Callout, Chips, Comparison, TeamSections, Bars,
  useTeamBlock, useStatus, fmt, fmtEuro, fmtDate,
} from '../../components/hub/hubKit'

const TEAM = 'finance'
const ACCENT = HUB_ACCENTS.finance
const RANGES = [{ key: 'today', label: 'Today' }, { key: 'week', label: 'This week' }, { key: 'month', label: 'This month' }, { key: 'year', label: 'This year' }]
const PENDING_REASON = {
  pending_tier_assignment: 'Awaiting Partner Tier assignment',
  no_connect_account: "Coach hasn't started Stripe onboarding",
  connect_account_not_verified: 'Stripe onboarding not yet verified',
}
const EMPTY_REV = { estimated_mrr_cents: 0, estimated_arr_cents: 0, active_pro_monthly: 0, active_pro_annual: 0, new_subscriptions_in_range: 0, canceled_in_range: 0 }
const EMPTY_ONE = { foundation_revenue_cents: 0, foundation_payments_count: 0, coach_revenue_cents: 0, coach_payments_count: 0, board_listing_revenue_cents: 0, board_listing_payments_count: 0, total_one_time_revenue_cents: 0 }
const EMPTY_MARGIN = { gross_collected_cents: 0, paid_to_coaches_cents: 0, ubp_margin_cents: 0, margin_pct: null }
const EMPTY_COMM = { pending_count: 0, pending_amount_cents: 0, paid_count: 0, paid_amount_cents: 0, declared_in_range_count: 0, declared_in_range_amount_cents: 0 }
const EMPTY_PAY = { pending_count: 0, pending_amount_cents: 0, paid_count: 0, paid_amount_cents: 0 }
const EMPTY_COACH = { pending_count: 0, pending_amount_cents: 0, transferred_count: 0, transferred_amount_cents: 0, failed_count: 0 }

function MoneyRow({ label, count, cents, tone }) {
  const { colors } = useTheme()
  return (
    <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', paddingVertical: 8, borderBottomWidth: 1, borderBottomColor: colors.border }}>
      <View>
        <Text style={{ fontFamily: 'DMSans_600SemiBold', fontSize: 13, color: colors.textPrimary }}>{label}</Text>
        <Text style={{ fontFamily: 'DMSans_400Regular', fontSize: 11.5, color: colors.textSecondary }}>{`${fmt(count)} item${count === 1 ? '' : 's'}`}</Text>
      </View>
      <Text style={{ fontFamily: 'DMSans_700Bold', fontSize: 15, color: tone || colors.textPrimary }}>{fmtEuro(cents)}</Text>
    </View>
  )
}

function Card({ children }) {
  const { colors } = useTheme()
  return <View style={{ borderWidth: 1, borderColor: colors.border, borderRadius: 10, padding: 12, backgroundColor: colors.surfaceAlt, gap: 4 }}>{children}</View>
}

export default function FinanceHubScreen({ navigation }) {
  const { colors } = useTheme()
  const st = useStatus()
  const block = useTeamBlock(TEAM)
  const [range, setRange] = useState('month')
  const [win, setWin] = useState('week')
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [rev, setRev] = useState(EMPTY_REV)
  const [one, setOne] = useState(EMPTY_ONE)
  const [margin, setMargin] = useState(EMPTY_MARGIN)
  const [comm, setComm] = useState(EMPTY_COMM)
  const [pay, setPay] = useState(EMPTY_PAY)
  const [coach, setCoach] = useState(EMPTY_COACH)
  const [pending, setPending] = useState([])
  const [failures, setFailures] = useState([])
  const [cohort, setCohort] = useState([])
  const [cmpRows, setCmpRows] = useState([])
  const [moneyReq, setMoneyReq] = useState([])
  const [byTier, setByTier] = useState([])
  const [clients, setClients] = useState([])

  const load = useCallback(async () => {
    setLoading(true); setError('')
    try {
      const [r, o, m, c, p, cp, pcp, f, co, cm, mr, bt, cl] = await Promise.all([
        getFinanceRevenueSnapshot(range), getFinanceOneTimePayments(range), getFinanceMarginSummary(range), getFinanceCommissionSummary(range),
        getFinancePartnerPayoutSummary(), getFinanceCoachPayoutSummary(), getFinancePendingCoachPayouts(), getFinancePayoutFailureQueue(),
        getFinanceRevenueByCohort(), getFinanceCoachRevenueComparison(win), getMoneyRequests(),
        getFinanceRevenueByTier(range), getPartnerTierAdminList(),
      ])
      setRev(r.value || EMPTY_REV); setOne(o.value || EMPTY_ONE); setMargin(m.value || EMPTY_MARGIN); setComm(c.value || EMPTY_COMM)
      setPay(p.value || EMPTY_PAY); setCoach(cp.value || EMPTY_COACH); setPending(pcp.value || []); setFailures(f.value || [])
      setCohort(co.value || []); setCmpRows(cm.value || []); setMoneyReq(mr.value || [])
      setByTier(bt.value || []); setClients(cl.value || [])
    } catch (e) { setError(e.message || 'Could not load dashboard data.') } finally { setLoading(false) }
  }, [range, win])
  useEffect(() => { load() }, [load])

  async function decide(id, status) {
    try { await decideMoneyRequest(id, status); setMoneyReq((await getMoneyRequests()).value || []) }
    catch (e) { setError(e.message || 'Could not update that request.') }
  }

  const cmp = useMemo(() => {
    const withRev = cmpRows.filter(r => r.revenue_cents_this_period > 0)
    const top = cmpRows[0]
    const low = withRev.length ? withRev[withRev.length - 1] : cmpRows[cmpRows.length - 1]
    const rising = findRising(cmpRows)
    return { any: withRev.length > 0, value: top?.revenue_cents_this_period ?? null, top: top?.revenue_cents_this_period ?? null, low: low?.revenue_cents_this_period ?? null, last: top?.revenue_cents_last_period ?? null, rising }
  }, [cmpRows])

  const totalSubs = (rev.active_pro_monthly || 0) + (rev.active_pro_annual || 0)
  const glance = [
    { key: 'a', label: 'Estimated MRR', value: fmtEuro(rev.estimated_mrr_cents) },
    { key: 'b', label: 'UBP margin', value: fmtEuro(margin.ubp_margin_cents) },
    { key: 'c', label: 'Failed transfers', value: fmt(coach.failed_count), health: coach.failed_count > 0 ? 'critical' : 'good' },
  ]

  return (
    <HubScreen hubKey={TEAM} title="Finance Dashboard" accent={ACCENT} navigation={navigation}
      subtitle="Revenue, commissions, payouts and money requests from other teams. Real data, demo accounts left out."
      error={error || block.error} loading={loading} onRefresh={async () => { await load(); await block.reload() }}
      glance={<Glance items={glance} accent={ACCENT} />}>

      <Panel>
        <SectionTitle eyebrow="Time range" title="Show numbers for" />
        <Chips accent={ACCENT} value={range} onChange={setRange} options={RANGES} />
      </Panel>

      <Panel>
        <SectionTitle eyebrow="Revenue" title="Coaching revenue by tier" caption="Collected coach payments this period, grouped by Partner Tier." />
        <Bars accent={ACCENT} format={v => `\u20AC${Math.round(v)}`} empty="No real coaching revenue this period." data={byTier.map(r => ({ name: TIER_LABELS[r.tier] || r.tier, value: Number(r.revenue_cents) / 100 }))} />
      </Panel>
      <Panel>
        <SectionTitle eyebrow="Revenue" title="One-time revenue by source" caption="Foundation, coaching and board listings this period." />
        <Bars accent={ACCENT} format={v => `\u20AC${Math.round(v)}`} data={[{ name: 'Foundation', value: one.foundation_revenue_cents / 100 }, { name: 'Coaching', value: one.coach_revenue_cents / 100 }, { name: 'Board listings', value: one.board_listing_revenue_cents / 100 }]} />
      </Panel>
      <Panel>
        <SectionTitle eyebrow="Coaches" title="Payout status (all time)" caption="Coach Stripe Connect transfer counts." />
        <Bars accent={ACCENT} empty="No coach Stripe Connect transfers recorded yet." data={[{ name: 'Pending', value: coach.pending_count, color: st.yellow }, { name: 'Transferred', value: coach.transferred_count, color: st.green }, { name: 'Failed', value: coach.failed_count, color: st.red }]} />
      </Panel>
      <Panel>
        <SectionTitle eyebrow="Margin" title="Gross vs paid to coaches" caption={`UBP take-home this period: ${fmtEuro(margin.ubp_margin_cents)}${margin.margin_pct != null ? ` (${Number(margin.margin_pct).toFixed(1)}% margin)` : ''}.`} />
        <Bars accent={ACCENT} format={v => `\u20AC${Math.round(v)}`} data={[{ name: 'Gross collected', value: margin.gross_collected_cents / 100 }, { name: 'Paid to coaches', value: margin.paid_to_coaches_cents / 100 }]} />
      </Panel>

      <Panel>
        <SectionTitle eyebrow="Revenue" title="Subscription revenue" caption="Pro subscriptions at 6.99 a month or 49.99 a year." />
        <Stats cells={[
          { key: 'a', label: 'Estimated MRR', value: fmtEuro(rev.estimated_mrr_cents), icon: Euro },
          { key: 'b', label: 'Estimated ARR', value: fmtEuro(rev.estimated_arr_cents), icon: TrendingUp },
          { key: 'c', label: 'Active Pro subscribers', sub: `${totalSubs} total`, value: `${rev.active_pro_monthly} mo / ${rev.active_pro_annual} yr`, icon: Users },
          { key: 'd', label: 'New this period', sub: `${rev.canceled_in_range} canceled`, value: fmt(rev.new_subscriptions_in_range), icon: Wallet, accent: rev.canceled_in_range > 0 ? st.yellow : st.green },
        ]} />
      </Panel>

      <Panel>
        <SectionTitle eyebrow="One-time revenue" title="One-time payments" caption="Foundation, coaching and Ad Board listings." />
        <Stats cells={[
          { key: 'a', label: 'Foundation', sub: `${fmt(one.foundation_payments_count)} payments`, value: fmtEuro(one.foundation_revenue_cents), icon: GraduationCap },
          { key: 'b', label: 'Coaching', sub: `${fmt(one.coach_payments_count)} payments`, value: fmtEuro(one.coach_revenue_cents), icon: UserCheck },
          { key: 'c', label: 'Board listings', sub: `${fmt(one.board_listing_payments_count)} payments`, value: fmtEuro(one.board_listing_revenue_cents), icon: Megaphone },
          { key: 'd', label: 'Total one-time', value: fmtEuro(one.total_one_time_revenue_cents), icon: Receipt },
        ]} />
      </Panel>

      <Panel>
        <SectionTitle eyebrow="Cohorts" title="Revenue by signup month" caption="Revenue from members, grouped by the month they signed up." />
        <Trend accent={ACCENT} data={cohort.map(r => ({ x: new Date(r.signup_month).toLocaleDateString('en-IE', { month: 'short', year: '2-digit' }), y: Number(r.revenue_cents) / 100 }))} />
      </Panel>

      <Panel>
        <SectionTitle eyebrow="Margin" title="UBP take-home margin" caption="What UBP keeps after coach payouts." />
        <Stats columns={3} cells={[
          { key: 'a', label: 'Gross collected', value: fmtEuro(margin.gross_collected_cents), icon: Landmark },
          { key: 'b', label: 'Paid to coaches', value: fmtEuro(margin.paid_to_coaches_cents), icon: Wallet },
          { key: 'c', label: 'UBP margin', sub: margin.margin_pct != null ? `${Number(margin.margin_pct).toFixed(1)}% of gross` : 'No gross yet', value: fmtEuro(margin.ubp_margin_cents), icon: PiggyBank, accent: st.green },
        ]} />
      </Panel>

      <Panel>
        <SectionTitle eyebrow="Handlers" title="Commission declarations" caption="What Campus Handlers have declared for delivered work." />
        <MoneyRow label="Pending" count={comm.pending_count} cents={comm.pending_amount_cents} tone={st.yellow} />
        <MoneyRow label="Paid" count={comm.paid_count} cents={comm.paid_amount_cents} tone={st.green} />
        <MoneyRow label="Declared this period" count={comm.declared_in_range_count} cents={comm.declared_in_range_amount_cents} />
      </Panel>

      <Panel>
        <SectionTitle eyebrow="Lifestyle Partners" title="Partner payouts" caption="Owed and paid to Lifestyle partners for referral or placement agreements." />
        <MoneyRow label="Pending" count={pay.pending_count} cents={pay.pending_amount_cents} tone={st.yellow} />
        <MoneyRow label="Paid" count={pay.paid_count} cents={pay.paid_amount_cents} tone={st.green} />
        {pay.pending_count === 0 && pay.paid_count === 0 && <Note icon={Handshake}>No partner payouts recorded yet.</Note>}
      </Panel>

      <Panel>
        <SectionTitle eyebrow="Coaches" title="Coach payouts (Stripe Connect)" caption="Transfers to coaches through Stripe." />
        <MoneyRow label="Pending" count={coach.pending_count} cents={coach.pending_amount_cents} tone={st.yellow} />
        <MoneyRow label="Transferred" count={coach.transferred_count} cents={coach.transferred_amount_cents} tone={st.green} />
        {coach.failed_count > 0 && <View style={{ marginTop: 10 }}><Callout status="red">{`${fmt(coach.failed_count)} transfer attempt${coach.failed_count === 1 ? '' : 's'} failed at Stripe. See the queue below.`}</Callout></View>}
        {pending.length > 0 && (
          <View style={{ gap: 8, marginTop: 12 }}>
            {pending.map(row => (
              <Card key={row.id}>
                <View style={{ flexDirection: 'row', justifyContent: 'space-between', gap: 10 }}>
                  <Text style={{ flex: 1, fontFamily: 'DMSans_600SemiBold', fontSize: 13, color: colors.textPrimary }}>{row.coach_slug}</Text>
                  <Text style={{ fontFamily: 'DMSans_700Bold', fontSize: 13, color: colors.textPrimary }}>{fmtEuro(row.gross_amount_cents)}</Text>
                </View>
                <Text style={{ fontFamily: 'DMSans_400Regular', fontSize: 11.5, color: colors.textSecondary }}>{PENDING_REASON[row.pending_reason] || row.pending_reason}</Text>
              </Card>
            ))}
          </View>
        )}
        {!loading && coach.pending_count === 0 && coach.transferred_count === 0 && <Note icon={CreditCard}>No coach Stripe Connect transfers recorded yet.</Note>}
      </Panel>

      <Panel>
        <SectionTitle eyebrow="Coaches" title="Payout failure queue" caption="Stripe-rejected transfer attempts. Nothing here retries automatically." />
        {failures.length === 0 ? <Callout status="green">No failed transfers. All clear.</Callout> : (
          <View style={{ gap: 8 }}>
            {failures.map(f => (
              <Card key={f.id}>
                <View style={{ flexDirection: 'row', justifyContent: 'space-between', gap: 10 }}>
                  <Text style={{ flex: 1, fontFamily: 'DMSans_600SemiBold', fontSize: 13, color: colors.textPrimary }}>{f.coach_slug}</Text>
                  <Text style={{ fontFamily: 'DMSans_700Bold', fontSize: 13, color: st.red }}>{fmtEuro(f.gross_amount_cents)}</Text>
                </View>
                <Text style={{ fontFamily: 'DMSans_400Regular', fontSize: 12, color: colors.textSecondary, lineHeight: 17 }}>{f.error_message}</Text>
                <Text style={{ fontFamily: 'DMSans_400Regular', fontSize: 11.5, color: colors.textSecondary }}>{fmtDate(f.attempted_at)}</Text>
              </Card>
            ))}
          </View>
        )}
      </Panel>

      <Comparison entityLabel={cmp.any ? 'Top real-revenue coach this window' : 'No real coach revenue yet this window'} value={cmp.value} topValue={cmp.top} lowestValue={cmp.low}
        lastPeriodValue={cmp.last} unit="EUR" window={win} onWindowChange={setWin} accent={ACCENT}
        emptyNote={!cmp.any ? 'Every coach shows zero real revenue this window. This fills in once real bookings are paid.' : (cmp.rising ? `Rising this window: a real ${cmp.rising.changePct}% week-over-week increase among coaches with revenue. The coach is not named.` : null)} />

      <FinanceToolkit clients={clients} setClients={setClients} isLead={block.isLead} onError={setError} />

      <Panel>
        <SectionTitle eyebrow="Requests" title="Money requests from other teams" caption="Approve or deny a team's request for spend." />
        {moneyReq.length === 0 ? <Note icon={Wallet}>No money requests yet.</Note> : (
          <View style={{ gap: 8 }}>
            {moneyReq.map(r => (
              <Card key={r.id}>
                <View style={{ flexDirection: 'row', justifyContent: 'space-between', gap: 10 }}>
                  <Text style={{ flex: 1, fontFamily: 'DMSans_600SemiBold', fontSize: 13, color: colors.textPrimary, textTransform: 'capitalize' }}>{String(r.requesting_role || '').replace('_', ' ')}</Text>
                  <Text style={{ fontFamily: 'DMSans_700Bold', fontSize: 14, color: colors.textPrimary }}>{fmtEuro(r.amount_cents)}</Text>
                </View>
                <Text style={{ fontFamily: 'DMSans_400Regular', fontSize: 12.5, color: colors.textSecondary, lineHeight: 18 }}>{r.reason}</Text>
                <Text style={{ fontFamily: 'DMSans_400Regular', fontSize: 11.5, color: colors.textSecondary }}>{`${fmtDate(r.requested_at)} \u00B7 ${r.status}`}</Text>
                {r.status === 'pending' && (
                  <View style={{ flexDirection: 'row', gap: 8, marginTop: 6 }}>
                    <TouchableOpacity onPress={() => decide(r.id, 'approved')} activeOpacity={0.8} style={{ flexDirection: 'row', alignItems: 'center', gap: 6, borderWidth: 1, borderColor: colors.border, borderRadius: 8, paddingHorizontal: 12, paddingVertical: 8 }}>
                      <CheckCircle2 size={14} color={st.green} /><Text style={{ fontFamily: 'DMSans_600SemiBold', fontSize: 12.5, color: colors.textPrimary }}>Approve</Text>
                    </TouchableOpacity>
                    <TouchableOpacity onPress={() => decide(r.id, 'denied')} activeOpacity={0.8} style={{ flexDirection: 'row', alignItems: 'center', gap: 6, borderWidth: 1, borderColor: colors.border, borderRadius: 8, paddingHorizontal: 12, paddingVertical: 8 }}>
                      <XCircle size={14} color={st.red} /><Text style={{ fontFamily: 'DMSans_600SemiBold', fontSize: 12.5, color: colors.textPrimary }}>Deny</Text>
                    </TouchableOpacity>
                  </View>
                )}
              </Card>
            ))}
          </View>
        )}
      </Panel>

      <TeamSections team={TEAM} accent={ACCENT} block={block} hubLabel="Finance" taskTitle="Task Board" taskCaption="Targets and delegated work for the team." />
    </HubScreen>
  )
}
