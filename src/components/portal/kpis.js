import {
  getOutreachPartnerSnapshot, getOutreachContacts, getOutreachInboundPipeline, getOutreachPartnerGrowthByMonth,
  getOutreachCoachRecruitmentSnapshot, getOutreachContactsSignedComparison,
  getMarketingEngagementFunnel, getMarketingEarlyAccessSignups, getMarketingFeaturedContent,
  getMarketingEarlyAccessSignupsByMonth, getMarketingEngagementByPartner, getMarketingDealClaimsComparison,
  getFinanceRevenueSnapshot, getFinanceMarginSummary, getFinanceOneTimePayments, getFinanceRevenueByTier,
  getFinancePendingCoachPayouts, getMoneyRequests, getFinanceCoachPayoutSummary,
  getTechAdvisorSnapshot, getTechEdgeFunctionSnapshot, getTechIdeas, getTechIdeasTriagedTrend,
  getLegalContracts, getLegalGdprRequests, getLegalAcknowledgementCoverage, getLegalContractsResolvedTrend,
  getHandlerQueueSnapshot, getHandlerTicketsByWeek, getHandlerTicketsResolvedComparison, getCoDirectorPendingDecisions,
} from '../../lib/studioMetrics'

const n = v => (v == null || Number.isNaN(Number(v)) ? 0 : Number(v))
const num = v => n(v).toLocaleString('en-IE')
const euro = cents => `€${(n(cents) / 100).toLocaleString('en-IE', { minimumFractionDigits: 0, maximumFractionDigits: 2 })}`
const pct = (a, b) => (b > 0 ? `${Math.round((a / b) * 100)}%` : '0%')
const count = (rows, key, val) => (rows || []).filter(r => r[key] === val).length
const val = r => (r && r.value !== undefined ? r.value : null)
// A failed fetch must not blank the whole screen: it becomes an empty value and the screen says so.
const safe = async fn => { try { return val(await fn()) } catch { return null } }

function series(rows, labelKey, valueKey) {
  return (rows || []).map(r => ({ label: String(r[labelKey] || '').slice(0, 3), value: n(r[valueKey]) }))
}

const LOADERS = {
  async outreach() {
    const [partners, contacts, pipeline, growth, coaches, cmp] = await Promise.all([
      safe(getOutreachPartnerSnapshot), safe(getOutreachContacts), safe(getOutreachInboundPipeline),
      safe(getOutreachPartnerGrowthByMonth), safe(getOutreachCoachRecruitmentSnapshot), safe(() => getOutreachContactsSignedComparison('week')),
    ])
    const rows = contacts || []
    const signed = count(rows, 'status', 'signed'), responded = count(rows, 'status', 'responded'), declined = count(rows, 'status', 'declined')
    const contacted = rows.length
    return {
      home: [
        { label: 'Active partners', value: num(partners?.active_partners), sub: `${num(partners?.real_partners)} real partners` },
        { label: 'Contacts logged', value: num(contacted), sub: `${num(count(rows, 'status', 'contacted'))} awaiting reply` },
        { label: 'Contacts signed', value: num(signed), sub: cmp ? `${n(cmp.signed_this_period)} this week` : '' },
        { label: 'Reply rate', value: pct(responded + signed, contacted), sub: `${num(declined)} declined` },
      ],
      reports: [
        { title: 'Outreach log by status', bars: [
          { label: 'Contacted', value: count(rows, 'status', 'contacted') }, { label: 'Responded', value: responded },
          { label: 'Signed', value: signed }, { label: 'Declined', value: declined },
        ] },
        { title: 'New partners by month', series: series(growth, 'month_label', 'new_partners') },
        { title: 'Inbound pipeline', bars: (pipeline || []).map(p => ({ label: p.display_label, value: n(p.pipeline_count) })) },
        { title: 'Partner and coach snapshot', rows: [
          ['Verified partners', num(partners?.verified_partners)], ['Early access signups', num(partners?.early_access_signups)],
          ['Referrals', num(partners?.referrals_count)], ['Live coaches', num(coaches?.real_live_coaches)],
        ] },
      ],
    }
  },
  async marketing() {
    const [funnel, signups, featured, byMonth, byPartner, cmp] = await Promise.all([
      safe(getMarketingEngagementFunnel), safe(getMarketingEarlyAccessSignups), safe(getMarketingFeaturedContent),
      safe(getMarketingEarlyAccessSignupsByMonth), safe(getMarketingEngagementByPartner), safe(() => getMarketingDealClaimsComparison('week')),
    ])
    const activePins = (featured || []).filter(f => f.active).length
    return {
      home: [
        { label: 'Real deal views', value: num(funnel?.real_views), sub: `${num(funnel?.real_claims)} claimed` },
        { label: 'Deal claims', value: num(funnel?.real_claims), sub: cmp ? `${n(cmp.claims_this_period)} this week` : '' },
        { label: 'Early access leads', value: num((signups || []).length), sub: 'signups so far' },
        { label: 'Featured pins', value: num(activePins), sub: `of ${num((featured || []).length)} total` },
      ],
      reports: [
        { title: 'Early access signups by month', series: series(byMonth, 'month_label', 'signup_count') },
        { title: 'Deal views by partner', bars: (byPartner || []).slice(0, 6).map(p => ({ label: p.partner_name, value: n(p.real_views) })) },
        { title: 'Featured content', rows: (featured || []).slice(0, 6).map(f => [f.caption || f.content_type, f.active ? 'Live' : 'Off']) },
      ],
    }
  },
  async finance() {
    const [rev, margin, oneTime, tiers, pending, money, payout] = await Promise.all([
      safe(() => getFinanceRevenueSnapshot('month')), safe(() => getFinanceMarginSummary('month')), safe(() => getFinanceOneTimePayments('month')),
      safe(() => getFinanceRevenueByTier('month')), safe(getFinancePendingCoachPayouts), safe(getMoneyRequests), safe(getFinanceCoachPayoutSummary),
    ])
    const subs = n(rev?.active_pro_monthly) + n(rev?.active_pro_annual)
    const openMoney = (money || []).filter(m => m.status === 'pending').length
    return {
      home: [
        { label: 'Estimated MRR', value: euro(rev?.estimated_mrr_cents), gold: true, sub: `${euro(rev?.estimated_arr_cents)} a year` },
        { label: 'Pro subscribers', value: num(subs), sub: `${n(rev?.new_subscriptions_in_range)} new, ${n(rev?.canceled_in_range)} left` },
        { label: 'UBP margin', value: euro(margin?.ubp_margin_cents), gold: true, sub: `${euro(margin?.gross_collected_cents)} collected` },
        { label: 'Money requests', value: num(openMoney), sub: 'waiting on a decision' },
      ],
      reports: [
        { title: 'One-time revenue this month', bars: [
          { label: 'Foundation', value: n(oneTime?.foundation_revenue_cents) / 100 }, { label: 'Coaching', value: n(oneTime?.coach_revenue_cents) / 100 },
          { label: 'Board listings', value: n(oneTime?.board_listing_revenue_cents) / 100 },
        ], money: true },
        { title: 'Revenue by tier', bars: (tiers || []).map(t => ({ label: t.tier, value: n(t.revenue_cents) / 100 })), money: true },
        { title: 'Coach payouts', rows: [
          ['Pending', `${num(payout?.pending_count)} (${euro(payout?.pending_amount_cents)})`],
          ['Transferred', `${num(payout?.transferred_count)} (${euro(payout?.transferred_amount_cents)})`],
          ['Failed', num(payout?.failed_count)], ['Waiting to release', num((pending || []).length)],
        ] },
      ],
    }
  },
  async tech() {
    const [advisor, fns, ideas, trend] = await Promise.all([
      safe(getTechAdvisorSnapshot), safe(getTechEdgeFunctionSnapshot), safe(getTechIdeas), safe(() => getTechIdeasTriagedTrend(8)),
    ])
    const findings = advisor || []
    const errors = findings.filter(f => f.level === 'ERROR').reduce((s, f) => s + n(f.finding_count), 0)
    const total = findings.reduce((s, f) => s + n(f.finding_count), 0)
    const open = (ideas || []).filter(i => i.status === 'new' || i.status === 'under_review').length
    return {
      home: [
        { label: 'Error findings', value: num(errors), sub: `${num(total)} advisor findings` },
        { label: 'Functions deployed', value: num((fns || []).length), sub: `${num((fns || []).filter(f => f.status === 'ACTIVE').length)} active` },
        { label: 'Ideas to triage', value: num(open), sub: `${num((ideas || []).length)} in the inbox` },
        { label: 'Triaged this week', value: num((trend || []).slice(-1)[0]?.triaged_count), sub: 'ideas' },
      ],
      reports: [
        { title: 'Ideas triaged by week', series: series(trend, 'week_label', 'triaged_count') },
        { title: 'Advisor findings', bars: findings.slice(0, 6).map(f => ({ label: f.title, value: n(f.finding_count) })) },
        { title: 'Edge functions', rows: (fns || []).slice(0, 8).map(f => [f.display_name || f.slug, `v${f.version}`]) },
      ],
    }
  },
  async legal() {
    const [contracts, gdpr, ack, trend] = await Promise.all([
      safe(getLegalContracts), safe(getLegalGdprRequests), safe(getLegalAcknowledgementCoverage), safe(() => getLegalContractsResolvedTrend(8)),
    ])
    const rows = contracts || []
    const open = (gdpr || []).filter(g => g.status !== 'completed' && g.status !== 'rejected')
    const overdue = open.filter(g => g.is_overdue).length
    const avg = (ack || []).length ? Math.round((ack || []).reduce((s, a) => s + n(a.coverage_pct), 0) / ack.length) : 0
    return {
      home: [
        { label: 'Contracts signed', value: num(count(rows, 'status', 'signed')), sub: `of ${num(rows.length)} tracked` },
        { label: 'GDPR requests open', value: num(open.length), sub: `${num((gdpr || []).length)} in total` },
        { label: 'Overdue', value: num(overdue), sub: overdue ? 'needs action today' : 'nothing overdue' },
        { label: 'Terms acknowledged', value: `${avg}%`, sub: 'average coverage' },
      ],
      reports: [
        { title: 'Contracts by status', bars: ['not_sent', 'sent', 'signed', 'expired'].map(s => ({ label: s.replace('_', ' '), value: count(rows, 'status', s) })) },
        { title: 'Contracts resolved by week', series: series(trend, 'week_label', 'resolved_count') },
        { title: 'Acknowledgement coverage', bars: (ack || []).map(a => ({ label: a.document_type, value: n(a.coverage_pct) })), pct: true },
      ],
    }
  },
}

async function ticketKpis() {
  const [snap, weeks, cmp] = await Promise.all([safe(getHandlerQueueSnapshot), safe(getHandlerTicketsByWeek), safe(() => getHandlerTicketsResolvedComparison('week'))])
  return {
    home: [
      { label: 'Open tickets', value: num(snap?.open_tickets), sub: `${num(snap?.unclaimed_tickets)} not claimed yet` },
      { label: 'Escalated', value: num(snap?.escalated_open), sub: `${num(snap?.overdue_open)} overdue` },
      { label: 'Resolved this week', value: num(snap?.delivered_this_week), sub: cmp ? `${n(cmp.resolved_last_period)} last week` : '' },
      { label: 'Avg. resolution', value: `${n(snap?.avg_resolution_hours_this_week).toFixed(1)}h`, sub: 'this week' },
    ],
    reports: [
      { title: 'Tickets opened and resolved', series: (weeks || []).map(w => ({ label: String(w.week_label || '').slice(0, 5), value: n(w.resolved_count) })) },
      { title: 'Queue right now', bars: [
        { label: 'Premium open', value: n(snap?.premium_open) }, { label: 'Standard open', value: n(snap?.standard_open) },
        { label: 'Escalated', value: n(snap?.escalated_open) }, { label: 'Overdue', value: n(snap?.overdue_open) },
      ] },
    ],
  }
}
LOADERS.operations = ticketKpis
LOADERS.handler = ticketKpis

// Founder and Co-Director: the company at a glance, built from each team's own numbers.
async function overviewKpis() {
  const [fin, out, mkt, tech, leg, tix, decisions] = await Promise.all([
    LOADERS.finance(), LOADERS.outreach(), LOADERS.marketing(), LOADERS.tech(), LOADERS.legal(), ticketKpis(), safe(getCoDirectorPendingDecisions),
  ])
  const pick = (r, label) => (r.home || []).find(h => h.label === label)
  return {
    home: [pick(fin, 'Estimated MRR'), pick(fin, 'Pro subscribers'), pick(out, 'Active partners'), pick(tix, 'Open tickets')].filter(Boolean),
    decisions: decisions || [],
    reports: [
      { title: 'Finance', rows: (fin.home || []).map(h => [h.label, h.value]) },
      { title: 'Outreach', rows: (out.home || []).map(h => [h.label, h.value]) },
      { title: 'Marketing', rows: (mkt.home || []).map(h => [h.label, h.value]) },
      { title: 'Tech', rows: (tech.home || []).map(h => [h.label, h.value]) },
      { title: 'Legal', rows: (leg.home || []).map(h => [h.label, h.value]) },
      { title: 'Support tickets', rows: (tix.home || []).map(h => [h.label, h.value]) },
    ],
  }
}
LOADERS.founder = overviewKpis
LOADERS.co_director = overviewKpis

export async function loadHubKpis(hub) {
  const fn = LOADERS[hub]
  if (!fn) return { home: [], reports: [] }
  try { return await fn() } catch { return { home: [], reports: [], failed: true } }
}
