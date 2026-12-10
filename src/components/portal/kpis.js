import {
  getOutreachPartnerSnapshot, getOutreachContacts, getOutreachInboundPipeline, getOutreachPartnerGrowthByMonth,
  getOutreachContactsSignedComparison,
  getMarketingEngagementFunnel, getMarketingEarlyAccessSignups, getMarketingFeaturedContent,
  getMarketingEarlyAccessSignupsByMonth, getMarketingEngagementByPartner, getMarketingDealClaimsComparison,
  getFinanceRevenueSnapshot, getFinanceMarginSummary, getFinanceOneTimePayments, getFinanceRevenueByTier, getFinanceRevenueByCohort,
  getMoneyRequests, getFinanceCoachPayoutSummary,
  getTechAdvisorSnapshot, getTechEdgeFunctionSnapshot, getTechIdeas, getTechIdeasTriagedTrend,
  getLegalContracts, getLegalGdprRequests, getLegalAcknowledgementCoverage, getLegalContractsResolvedTrend,
  getHandlerQueueSnapshot, getHandlerTicketsByWeek, getHandlerTicketsResolvedComparison, getCoDirectorPendingDecisions,
  getTeamTasks,
} from '../../lib/studioMetrics'

// Each team shows only its own agreed numbers. Money appears in Finance and nowhere else.
const n = v => (v == null || Number.isNaN(Number(v)) ? 0 : Number(v))
const num = v => n(v).toLocaleString('en-IE')
const euro = cents => `€${(n(cents) / 100).toLocaleString('en-IE', { minimumFractionDigits: 0, maximumFractionDigits: 2 })}`
const count = (rows, key, val) => (rows || []).filter(r => r[key] === val).length
const val = r => (r && r.value !== undefined ? r.value : null)
// A failed fetch must not blank the screen: it becomes an empty value.
const safe = async fn => { try { return val(await fn()) } catch { return null } }
const series = (rows, labelKey, valueKey, div = 1) => (rows || []).map(r => ({ label: String(r[labelKey] || '').slice(0, 3), value: n(r[valueKey]) / div }))

// Counts per week for the last 8 weeks, oldest first.
function weekCounts(rows, dateKey) {
  const now = new Date(); const day = (now.getDay() + 6) % 7
  const start = new Date(now.getFullYear(), now.getMonth(), now.getDate() - day)
  const out = Array.from({ length: 8 }, (_, i) => ({ label: `W${i + 1}`, value: 0, from: new Date(start.getFullYear(), start.getMonth(), start.getDate() - (7 - i) * 7) }))
  ;(rows || []).forEach(r => {
    const t = r[dateKey] ? new Date(r[dateKey]) : null
    if (!t) return
    for (let i = out.length - 1; i >= 0; i--) { if (t >= out[i].from) { out[i].value += 1; break } }
  })
  return out.map(({ label, value }) => ({ label, value }))
}

const line = (title, points, money) => ({ kind: 'line', title, points, money })
const barsC = (title, rows, opts = {}) => ({ kind: 'bars', title, rows, ...opts })
const donut = (title, parts, centre, sub) => ({ kind: 'donut', title, parts, centre, sub })
const rowsC = (title, rows) => ({ kind: 'rows', title, rows })

const LOADERS = {
  async outreach() {
    const [partners, contacts, pipeline, growth, cmp] = await Promise.all([
      safe(getOutreachPartnerSnapshot), safe(getOutreachContacts), safe(getOutreachInboundPipeline),
      safe(getOutreachPartnerGrowthByMonth), safe(() => getOutreachContactsSignedComparison('week')),
    ])
    const rows = contacts || []
    const signed = count(rows, 'status', 'signed'), responded = count(rows, 'status', 'responded'), declined = count(rows, 'status', 'declined'), contacted = count(rows, 'status', 'contacted')
    const newThisMonth = (growth || []).slice(-1)[0]?.new_partners
    const status = barsC('Outreach log by status', [{ label: 'Contacted', value: contacted }, { label: 'Responded', value: responded }, { label: 'Signed', value: signed }, { label: 'Declined', value: declined }])
    const perWeek = line('Contacts logged, last 8 weeks', weekCounts(rows, 'contacted_at'))
    return {
      home: [
        { icon: 'users', label: 'Active partners', value: num(partners?.active_partners), sub: `${num(newThisMonth)} new this month` },
        { icon: 'send', label: 'Contacted', value: num(rows.length), sub: `${num(contacted)} awaiting reply` },
        { icon: 'check', label: 'Contacts signed', value: num(signed), sub: cmp ? `${n(cmp.signed_this_period)} this week` : '' },
        { icon: 'flag', label: 'Declined', value: num(declined), sub: '' },
      ],
      charts: [perWeek, status],
      reports: [perWeek, status, line('New partners by month', series(growth, 'month_label', 'new_partners')),
        barsC('Inbound pipeline', (pipeline || []).map(p => ({ label: p.display_label, value: n(p.pipeline_count) }))),
        rowsC('Early access', [['Early access signups', num(partners?.early_access_signups)], ['Verified partners', num(partners?.verified_partners)], ['Referrals', num(partners?.referrals_count)]])],
    }
  },
  async marketing() {
    const [funnel, signups, featured, byMonth, byPartner, cmp] = await Promise.all([
      safe(getMarketingEngagementFunnel), safe(getMarketingEarlyAccessSignups), safe(getMarketingFeaturedContent),
      safe(getMarketingEarlyAccessSignupsByMonth), safe(getMarketingEngagementByPartner), safe(() => getMarketingDealClaimsComparison('week')),
    ])
    const active = (featured || []).filter(f => f.active).length
    const views = n(funnel?.real_views), claims = n(funnel?.real_claims)
    const sig = line('Early access signups by month', series(byMonth, 'month_label', 'signup_count'))
    const partners = barsC('Deal views by partner', (byPartner || []).slice(0, 6).map(p => ({ label: p.partner_name, value: n(p.real_views) })))
    return {
      home: [
        { icon: 'star', label: 'Featured pins', value: num(active), sub: `of ${num((featured || []).length)} total` },
        { icon: 'eye', label: 'Deal views', value: num(views), sub: `${num(claims)} claimed` },
        { icon: 'trend', label: 'Deal claims', value: num(claims), sub: cmp ? `${n(cmp.claims_this_period)} this week` : (views ? `${Math.round((claims / views) * 100)}% of views` : '') },
        { icon: 'mail', label: 'Early access leads', value: num((signups || []).length), sub: 'signups so far' },
      ],
      charts: [sig, partners],
      reports: [sig, partners, rowsC('Featured content', (featured || []).slice(0, 8).map(f => [f.caption || f.content_type, f.active ? 'Live' : 'Off']))],
    }
  },
  async finance() {
    const [rev, margin, oneTime, tiers, cohort, money, payout] = await Promise.all([
      safe(() => getFinanceRevenueSnapshot('month')), safe(() => getFinanceMarginSummary('month')), safe(() => getFinanceOneTimePayments('month')),
      safe(() => getFinanceRevenueByTier('month')), safe(getFinanceRevenueByCohort), safe(getMoneyRequests), safe(getFinanceCoachPayoutSummary),
    ])
    const subs = n(rev?.active_pro_monthly) + n(rev?.active_pro_annual)
    const openMoney = (money || []).filter(m => m.status === 'pending').length
    const cohortLine = line('Revenue by signup month', series(cohort, 'signup_month', 'revenue_cents', 100).map(p => ({ ...p, label: p.label })), true)
    const tierBars = barsC('Revenue by tier this month', (tiers || []).map(t => ({ label: t.tier, value: n(t.revenue_cents) / 100 })), { money: true })
    return {
      home: [
        { icon: 'euro', label: 'Estimated MRR', value: euro(rev?.estimated_mrr_cents), gold: true, sub: `${euro(rev?.estimated_arr_cents)} a year` },
        { icon: 'users', label: 'Pro subscribers', value: num(subs), sub: `${n(rev?.new_subscriptions_in_range)} new, ${n(rev?.canceled_in_range)} left` },
        { icon: 'trend', label: 'UBP margin', value: euro(margin?.ubp_margin_cents), gold: true, sub: `${euro(margin?.gross_collected_cents)} collected` },
        { icon: 'file', label: 'Money requests', value: num(openMoney), sub: 'waiting on a decision' },
      ],
      charts: [cohortLine, tierBars],
      reports: [cohortLine, tierBars,
        barsC('One-time revenue this month', [{ label: 'Foundation', value: n(oneTime?.foundation_revenue_cents) / 100 }, { label: 'Coaching', value: n(oneTime?.coach_revenue_cents) / 100 }, { label: 'Board listings', value: n(oneTime?.board_listing_revenue_cents) / 100 }], { money: true }),
        rowsC('Payouts', [['Pending', `${num(payout?.pending_count)} (${euro(payout?.pending_amount_cents)})`], ['Transferred', `${num(payout?.transferred_count)} (${euro(payout?.transferred_amount_cents)})`], ['Failed', num(payout?.failed_count)]])],
    }
  },
  async tech() {
    const [advisor, fns, ideas, trend, tasks] = await Promise.all([
      safe(getTechAdvisorSnapshot), safe(getTechEdgeFunctionSnapshot), safe(getTechIdeas), safe(() => getTechIdeasTriagedTrend(8)), safe(() => getTeamTasks('tech')),
    ])
    const findings = advisor || []
    const errors = findings.filter(f => f.level === 'ERROR').reduce((s, f) => s + n(f.finding_count), 0)
    const total = findings.reduce((s, f) => s + n(f.finding_count), 0)
    const open = (ideas || []).filter(i => i.status === 'new' || i.status === 'under_review').length
    const qaOpen = (tasks || []).filter(t => t.status !== 'done').length
    const byCat = {}
    findings.forEach(f => { byCat[f.category || 'Other'] = (byCat[f.category || 'Other'] || 0) + n(f.finding_count) })
    const cats = Object.entries(byCat).sort((a, b) => b[1] - a[1]).slice(0, 3).map(([label, value]) => ({ label, value }))
    const triaged = line('Ideas triaged by week', series(trend, 'week_label', 'triaged_count').map((p, i) => ({ ...p, label: `W${i + 1}` })))
    const adv = donut('Advisor findings', cats, num(total), 'findings')
    return {
      home: [
        { icon: 'bolt', label: 'Functions deployed', value: num((fns || []).length), sub: `${num((fns || []).filter(f => f.status === 'ACTIVE').length)} active` },
        { icon: 'alert', label: 'Advisor errors', value: num(errors), sub: `${num(total)} findings` },
        { icon: 'bulb', label: 'Ideas to triage', value: num(open), sub: `${num((ideas || []).length)} in the inbox` },
        { icon: 'tasks', label: 'QA board open', value: num(qaOpen), sub: `${num((tasks || []).filter(t => t.status === 'done').length)} done` },
      ],
      charts: [triaged, adv],
      reports: [triaged, adv, rowsC('Edge functions', (fns || []).slice(0, 8).map(f => [f.display_name || f.slug, `v${f.version}`]))],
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
    const resolved = line('Contracts resolved by week', series(trend, 'week_label', 'resolved_count').map((p, i) => ({ ...p, label: `W${i + 1}` })))
    const status = donut('Contracts by status', ['signed', 'sent', 'not_sent'].map(s => ({ label: s.replace('_', ' '), value: count(rows, 'status', s) })), num(rows.length), 'tracked')
    return {
      home: [
        { icon: 'file', label: 'Contracts signed', value: num(count(rows, 'status', 'signed')), sub: `of ${num(rows.length)} tracked` },
        { icon: 'shield', label: 'GDPR requests open', value: num(open.length), sub: `${num((gdpr || []).length)} in total` },
        { icon: 'alert', label: 'Overdue', value: num(overdue), sub: overdue ? 'needs action today' : 'nothing overdue' },
        { icon: 'check', label: 'Terms acknowledged', value: `${avg}%`, sub: 'average coverage' },
      ],
      charts: [resolved, status],
      reports: [resolved, status, barsC('Acknowledgement coverage', (ack || []).map(a => ({ label: a.document_type, value: n(a.coverage_pct) })), { pct: true })],
    }
  },
}

async function ticketKpis() {
  const [snap, weeks, cmp] = await Promise.all([safe(getHandlerQueueSnapshot), safe(getHandlerTicketsByWeek), safe(() => getHandlerTicketsResolvedComparison('week'))])
  const resolved = line('Tickets resolved by week', (weeks || []).map((w, i) => ({ label: `W${i + 1}`, value: n(w.resolved_count) })))
  const queue = barsC('Queue right now', [{ label: 'Premium open', value: n(snap?.premium_open) }, { label: 'Standard open', value: n(snap?.standard_open) }, { label: 'Escalated', value: n(snap?.escalated_open) }, { label: 'Overdue', value: n(snap?.overdue_open) }])
  return {
    home: [
      { icon: 'ticket', label: 'Open tickets', value: num(snap?.open_tickets), sub: `${num(snap?.unclaimed_tickets)} not claimed yet` },
      { icon: 'alert', label: 'Escalations', value: num(snap?.escalated_open), sub: `${num(snap?.overdue_open)} overdue` },
      { icon: 'check', label: 'Resolved this week', value: num(snap?.delivered_this_week), sub: cmp ? `${n(cmp.resolved_last_period)} last week` : '' },
      { icon: 'trend', label: 'Avg. resolution', value: `${n(snap?.avg_resolution_hours_this_week).toFixed(1)}h`, sub: 'this week' },
    ],
    charts: [resolved, queue],
    reports: [resolved, queue],
  }
}
LOADERS.operations = ticketKpis
LOADERS.handler = ticketKpis

// Founder and Co-Director: the company at a glance. No money here, that lives in Finance.
async function overviewKpis() {
  const [out, mkt, leg, tix, decisions] = await Promise.all([LOADERS.outreach(), LOADERS.marketing(), LOADERS.legal(), ticketKpis(), safe(getCoDirectorPendingDecisions)])
  const find = (r, label) => (r.home || []).find(h => h.label === label)
  const sig = (mkt.charts || [])[0]
  const part = (out.reports || []).find(c => c.title === 'New partners by month')
  const tk = (tix.charts || [])[0]
  return {
    home: [find(out, 'Active partners'), find(mkt, 'Early access leads'), find(tix, 'Open tickets'), find(leg, 'GDPR requests open')].filter(Boolean),
    decisions: decisions || [],
    switcher: [
      { label: 'Early access', title: 'Early access signups by month', points: sig?.points || [] },
      { label: 'New partners', title: 'New partners by month', points: part?.points || [] },
      { label: 'Tickets', title: 'Tickets resolved by week', points: tk?.points || [] },
    ],
    charts: [],
    reports: [
      rowsC('Outreach', (out.home || []).map(h => [h.label, h.value])), rowsC('Marketing', (mkt.home || []).map(h => [h.label, h.value])),
      rowsC('Legal', (leg.home || []).map(h => [h.label, h.value])), rowsC('Support tickets', (tix.home || []).map(h => [h.label, h.value])),
    ],
  }
}
LOADERS.founder = overviewKpis
LOADERS.co_director = overviewKpis

export async function loadHubKpis(hub) {
  const fn = LOADERS[hub]
  if (!fn) return { home: [], charts: [], reports: [] }
  try { return await fn() } catch { return { home: [], charts: [], reports: [], failed: true } }
}
