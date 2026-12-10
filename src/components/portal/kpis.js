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
import { kindDef, phaseOf, KINDS } from './teamConfig'

// Each team shows only its own numbers. Money appears in Finance and nowhere else.
// Numbers come from two places: real records (partners, tickets, contracts) and the team's tasks.
// Tasks are counted live, so adding a task or moving it to its next phase changes the numbers.
const n = v => (v == null || Number.isNaN(Number(v)) ? 0 : Number(v))
const num = v => n(v).toLocaleString('en-IE')
const euro = cents => `€${(n(cents) / 100).toLocaleString('en-IE', { minimumFractionDigits: 0, maximumFractionDigits: 2 })}`
const count = (rows, key, val) => (rows || []).filter(r => r[key] === val).length
const val = r => (r && r.value !== undefined ? r.value : null)
// A failed fetch must not blank the screen: it becomes an empty value.
const safe = async fn => { try { return val(await fn()) } catch { return null } }
const series = (rows, labelKey, valueKey, div = 1) => (rows || []).map(r => ({ label: String(r[labelKey] || '').slice(0, 3), value: n(r[valueKey]) / div }))

const dayKey = d => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`
const todayKey = () => dayKey(new Date())
const DAY = 86400000

// Counts per week for the last 8 weeks, oldest first.
function weekCounts(rows, dateKeyName) {
  const now = new Date(); const day = (now.getDay() + 6) % 7
  const start = new Date(now.getFullYear(), now.getMonth(), now.getDate() - day)
  const out = Array.from({ length: 8 }, (_, i) => ({ label: `W${i + 1}`, value: 0, from: new Date(start.getFullYear(), start.getMonth(), start.getDate() - (7 - i) * 7 + 7) }))
  ;(rows || []).forEach(r => {
    const t = r[dateKeyName] ? new Date(r[dateKeyName]) : null
    if (!t) return
    for (let i = out.length - 1; i >= 0; i--) { if (t >= out[i].from) { out[i].value += 1; break } }
  })
  return out.map(({ label, value }) => ({ label, value }))
}

// Task helpers for one team.
function taskStats(hub, tasks) {
  const list = tasks || []
  const week = Date.now() - 7 * DAY
  const monthStart = new Date(); monthStart.setDate(1); monthStart.setHours(0, 0, 0, 0)
  const tk = todayKey()
  const forKind = key => {
    const def = kindDef(hub, key)
    const all = list.filter(t => (t.kind || 'general') === key)
    const withPhase = all.map(t => ({ t, i: def.phases.indexOf(phaseOf(def, t)) }))
    const open = all.filter(t => t.status !== 'done')
    const done = all.filter(t => t.status === 'done')
    return {
      all: all.length, open: open.length, done: done.length,
      doneWeek: done.filter(t => new Date(t.updated_at).getTime() >= week).length,
      doneMonth: done.filter(t => new Date(t.updated_at) >= monthStart).length,
      overdue: open.filter(t => t.target_date && t.target_date < tk).length,
      dueSoon: open.filter(t => t.target_date && t.target_date <= dayKey(new Date(Date.now() + 7 * DAY))).length,
      dueNow: open.filter(t => t.target_date && t.target_date <= tk).length,
      inPhase: name => all.filter(t => phaseOf(def, t) === name).length,
      reached: i => withPhase.filter(x => x.i >= i).length,
      phases: def.phases.map(p => ({ label: p, value: all.filter(t => phaseOf(def, t) === p).length })),
    }
  }
  return { forKind, list }
}

function doneByWeek(tasks) {
  const done = (tasks || []).filter(t => t.status === 'done')
  return weekCounts(done, 'updated_at')
}

const line = (title, points, money) => ({ kind: 'line', title, points, money })
const barsC = (title, rows, opts = {}) => ({ kind: 'bars', title, rows, ...opts })
const donut = (title, parts, centre, sub) => ({ kind: 'donut', title, parts, centre, sub })
const rowsC = (title, rows) => ({ kind: 'rows', title, rows })
const listC = (title, items, empty) => ({ kind: 'list', title, items, empty })

const tasksChart = tasks => line('Tasks done each week', doneByWeek(tasks))

// Every task in the team, with its type, for the Reports tab.
function taskTypeBars(hub, tasks) {
  const keys = [...(KINDS[hub] || []).map(x => x.key), 'general']
  const rows = keys.map(key => ({ label: kindDef(hub, key).label, value: (tasks || []).filter(t => (t.kind || 'general') === key && t.status !== 'done').length })).filter(r => r.value > 0)
  return barsC('Open tasks by type', rows)
}

// ───────── Raw data per team (fetched) ─────────
const FETCH = {
  async outreach() {
    const [partners, contacts, pipeline, growth, cmp] = await Promise.all([
      safe(getOutreachPartnerSnapshot), safe(getOutreachContacts), safe(getOutreachInboundPipeline),
      safe(getOutreachPartnerGrowthByMonth), safe(() => getOutreachContactsSignedComparison('week')),
    ])
    return { partners, contacts, pipeline, growth, cmp }
  },
  async marketing() {
    const [funnel, signups, featured, byMonth, byPartner, cmp] = await Promise.all([
      safe(getMarketingEngagementFunnel), safe(getMarketingEarlyAccessSignups), safe(getMarketingFeaturedContent),
      safe(getMarketingEarlyAccessSignupsByMonth), safe(getMarketingEngagementByPartner), safe(() => getMarketingDealClaimsComparison('week')),
    ])
    return { funnel, signups, featured, byMonth, byPartner, cmp }
  },
  async finance() {
    const [rev, margin, oneTime, tiers, cohort, money, payout] = await Promise.all([
      safe(() => getFinanceRevenueSnapshot('month')), safe(() => getFinanceMarginSummary('month')), safe(() => getFinanceOneTimePayments('month')),
      safe(() => getFinanceRevenueByTier('month')), safe(getFinanceRevenueByCohort), safe(getMoneyRequests), safe(getFinanceCoachPayoutSummary),
    ])
    return { rev, margin, oneTime, tiers, cohort, money, payout }
  },
  async tech() {
    const [advisor, fns, ideas, trend] = await Promise.all([
      safe(getTechAdvisorSnapshot), safe(getTechEdgeFunctionSnapshot), safe(getTechIdeas), safe(() => getTechIdeasTriagedTrend(8)),
    ])
    return { advisor, fns, ideas, trend }
  },
  async legal() {
    const [contracts, gdpr, ack, trend] = await Promise.all([
      safe(getLegalContracts), safe(getLegalGdprRequests), safe(getLegalAcknowledgementCoverage), safe(() => getLegalContractsResolvedTrend(8)),
    ])
    return { contracts, gdpr, ack, trend }
  },
  async tickets() {
    const [snap, weeks, cmp] = await Promise.all([safe(getHandlerQueueSnapshot), safe(getHandlerTicketsByWeek), safe(() => getHandlerTicketsResolvedComparison('week'))])
    return { snap, weeks, cmp }
  },
}

// ───────── Builders (pure: raw data + live tasks) ─────────
const BUILD = {
  outreach(r, tasks) {
    const s = taskStats('outreach', tasks)
    const partner = s.forKind('partner'), creator = s.forKind('creator'), camp = s.forKind('campaign_idea'), idea = s.forKind('idea'), follow = s.forKind('follow_up')
    const rows = r.contacts || []
    const signed = count(rows, 'status', 'signed'), responded = count(rows, 'status', 'responded'), declined = count(rows, 'status', 'declined'), contacted = count(rows, 'status', 'contacted')
    const replyRate = rows.length ? Math.round(((responded + signed) / rows.length) * 100) : 0
    const newThisMonth = (r.growth || []).slice(-1)[0]?.new_partners
    const status = barsC('Outreach log by status', [{ label: 'Contacted', value: contacted }, { label: 'Responded', value: responded }, { label: 'Signed', value: signed }, { label: 'Declined', value: declined }])
    const perWeek = line('Contacts logged, last 8 weeks', weekCounts(rows, 'contacted_at'))
    return {
      home: [
        { label: 'Partners contacted', value: num(rows.length), sub: `${num(contacted)} awaiting reply` },
        { label: 'Partners signed', value: num(signed), sub: r.cmp ? `${n(r.cmp.signed_this_period)} this week` : '' },
        { label: 'Follow-ups due', value: num(follow.dueNow), sub: `${num(follow.open)} open in total` },
        { label: 'Reply rate', value: `${replyRate}%`, sub: 'of partners contacted' },
        { label: 'Ideas', value: num(idea.open), sub: `${num(idea.done)} done` },
        { label: 'Creators reached out to', value: num(creator.reached(1)), sub: `${num(creator.inPhase('Confirmed'))} confirmed` },
        { label: 'Campaign ideas', value: num(camp.all), sub: `${num(camp.reached(2))} approved` },
        { label: 'Active partners', value: num(r.partners?.active_partners), sub: `${num(newThisMonth)} new this month` },
      ],
      charts: [perWeek, status, tasksChart(tasks)],
      reports: [perWeek, status, tasksChart(tasks),
        barsC('Partner outreach phases', partner.phases), barsC('Creator outreach phases', creator.phases), barsC('Campaign ideas by phase', camp.phases),
        line('New partners by month', series(r.growth, 'month_label', 'new_partners')),
        barsC('Inbound pipeline', (r.pipeline || []).map(p => ({ label: p.display_label, value: n(p.pipeline_count) }))),
        taskTypeBars('outreach', tasks)],
    }
  },
  marketing(r, tasks) {
    const s = taskStats('marketing', tasks)
    const shoot = s.forKind('shoot'), mood = s.forKind('moodboard'), camp = s.forKind('campaign'), cast = s.forKind('cast'), model = s.forKind('model_contact'), dir = s.forKind('creative_direction'), content = s.forKind('content')
    const active = (r.featured || []).filter(f => f.active).length
    const views = n(r.funnel?.real_views), claims = n(r.funnel?.real_claims)
    const sig = line('Early access signups by month', series(r.byMonth, 'month_label', 'signup_count'))
    const partners = barsC('Deal views by partner', (r.byPartner || []).slice(0, 6).map(p => ({ label: p.partner_name, value: n(p.real_views) })))
    const creative = barsC('Creative pipeline', [
      { label: 'Shoots planned', value: shoot.inPhase('Planned') }, { label: 'Moodboards', value: mood.all }, { label: 'Cast decided', value: cast.inPhase('Confirmed') },
      { label: 'Models contacted', value: model.reached(1) }, { label: 'Campaigns live', value: camp.inPhase('Live') }])
    return {
      home: [
        { label: 'Shoots planned', value: num(shoot.inPhase('Planned')), sub: `${num(shoot.reached(2))} shot so far` },
        { label: 'Moodboards created', value: num(mood.all), sub: `${num(mood.reached(2))} approved` },
        { label: 'Campaigns in progress', value: num(camp.open), sub: `${num(camp.inPhase('Live'))} live now` },
        { label: 'Cast decided', value: num(cast.inPhase('Confirmed')), sub: `${num(cast.open)} still deciding` },
        { label: 'Models contacted', value: num(model.reached(1)), sub: `${num(model.inPhase('Booked'))} booked` },
        { label: 'Creative directions', value: num(dir.open), sub: `${num(dir.reached(2))} approved` },
        { label: 'Featured pins', value: num(active), sub: `${num(claims)} deal claims, ${num(views)} views` },
        { label: 'Early access leads', value: num((r.signups || []).length), sub: content.all ? `${num(content.inPhase('Posted'))} posts made` : 'signups so far' },
      ],
      charts: [creative, sig, tasksChart(tasks)],
      reports: [creative, sig, partners, tasksChart(tasks),
        barsC('Shoots by phase', shoot.phases), barsC('Moodboards by phase', mood.phases), barsC('Models by phase', model.phases), barsC('Campaigns by phase', camp.phases),
        rowsC('Featured content', (r.featured || []).slice(0, 8).map(f => [f.caption || f.content_type, f.active ? 'Live' : 'Off'])),
        taskTypeBars('marketing', tasks)],
    }
  },
  finance(r, tasks) {
    const s = taskStats('finance', tasks)
    const inv = s.forKind('invoice'), rec = s.forKind('receipt'), rep = s.forKind('report'), idea = s.forKind('pricing_idea')
    const subs = n(r.rev?.active_pro_monthly) + n(r.rev?.active_pro_annual)
    const openMoney = (r.money || []).filter(m => m.status === 'pending').length
    const cohortLine = line('Revenue by signup month', series(r.cohort, 'signup_month', 'revenue_cents', 100), true)
    const tierBars = barsC('Revenue by tier this month', (r.tiers || []).map(t => ({ label: t.tier, value: n(t.revenue_cents) / 100 })), { money: true })
    return {
      home: [
        { label: 'Estimated MRR', value: euro(r.rev?.estimated_mrr_cents), gold: true, sub: `${euro(r.rev?.estimated_arr_cents)} a year` },
        { label: 'Pro subscribers', value: num(subs), sub: `${n(r.rev?.new_subscriptions_in_range)} new, ${n(r.rev?.canceled_in_range)} left` },
        { label: 'UBP margin', value: euro(r.margin?.ubp_margin_cents), gold: true, sub: `${euro(r.margin?.gross_collected_cents)} collected` },
        { label: 'Money requests waiting', value: num(openMoney), sub: 'waiting on a decision' },
        { label: 'Invoices and receipts to log', value: num(inv.open + rec.open), sub: `${num(rec.doneMonth)} receipts logged this month` },
        { label: 'Reports due', value: num(rep.open), sub: `${num(rep.overdue)} overdue` },
        { label: 'Offer and pricing ideas', value: num(idea.all), sub: `${num(idea.reached(2))} approved` },
        { label: 'Finance tasks due this week', value: num(s.list.filter(t => t.status !== 'done' && t.target_date && t.target_date <= dayKey(new Date(Date.now() + 7 * DAY))).length), sub: 'across the team' },
      ],
      charts: [cohortLine, tierBars, tasksChart(tasks)],
      reports: [cohortLine, tierBars, tasksChart(tasks),
        barsC('One-time revenue this month', [{ label: 'Foundation', value: n(r.oneTime?.foundation_revenue_cents) / 100 }, { label: 'Coaching', value: n(r.oneTime?.coach_revenue_cents) / 100 }, { label: 'Board listings', value: n(r.oneTime?.board_listing_revenue_cents) / 100 }], { money: true }),
        rowsC('Payouts', [['Pending', `${num(r.payout?.pending_count)} (${euro(r.payout?.pending_amount_cents)})`], ['Transferred', `${num(r.payout?.transferred_count)} (${euro(r.payout?.transferred_amount_cents)})`], ['Failed', num(r.payout?.failed_count)]]),
        barsC('Invoices by phase', inv.phases), barsC('Ideas by phase', idea.phases), taskTypeBars('finance', tasks)],
    }
  },
  tech(r, tasks) {
    const s = taskStats('tech', tasks)
    const bug = s.forKind('bug'), rel = s.forKind('release'), ops = s.forKind('ops_request')
    const findings = r.advisor || []
    const errors = findings.filter(f => f.level === 'ERROR').reduce((x, f) => x + n(f.finding_count), 0)
    const total = findings.reduce((x, f) => x + n(f.finding_count), 0)
    const ideasOpen = (r.ideas || []).filter(i => i.status === 'new' || i.status === 'under_review').length
    const byCat = {}
    findings.forEach(f => { byCat[f.category || 'Other'] = (byCat[f.category || 'Other'] || 0) + n(f.finding_count) })
    const cats = Object.entries(byCat).sort((a, b) => b[1] - a[1]).slice(0, 3).map(([label, value]) => ({ label, value }))
    const triaged = line('Ideas triaged by week', series(r.trend, 'week_label', 'triaged_count').map((p, i) => ({ ...p, label: `W${i + 1}` })))
    const adv = donut('Advisor findings', cats, num(total), 'findings')
    const bugs = donut('Bugs', [{ label: 'Open', value: bug.open }, { label: 'Fixed', value: bug.done }], num(bug.open), 'open')
    return {
      home: [
        { label: 'Bugs open', value: num(bug.open), sub: `${num(bug.overdue)} overdue` },
        { label: 'Bugs fixed', value: num(bug.done), sub: `${num(bug.doneWeek)} this week` },
        { label: 'Ideas to triage', value: num(ideasOpen), sub: `${num((r.ideas || []).length)} in the inbox` },
        { label: 'Functions deployed', value: num((r.fns || []).length), sub: `${num((r.fns || []).filter(f => f.status === 'ACTIVE').length)} active` },
        { label: 'Advisor errors', value: num(errors), sub: `${num(total)} findings` },
        { label: 'Releases in progress', value: num(rel.open), sub: `${num(rel.inPhase('Live'))} live` },
        { label: 'With the stores', value: num(rel.inPhase('Submitted') + rel.inPhase('In review')), sub: 'submitted or in review' },
        { label: 'From Operations', value: num(ops.open), sub: `${num(ops.done)} fixed` },
      ],
      charts: [bugs, adv, triaged],
      reports: [bugs, adv, triaged, tasksChart(tasks), barsC('Releases by phase', rel.phases), taskTypeBars('tech', tasks),
        rowsC('Edge functions', (r.fns || []).slice(0, 8).map(f => [f.display_name || f.slug, `v${f.version}`]))],
    }
  },
  legal(r, tasks) {
    const s = taskStats('legal', tasks)
    const comp = s.forKind('compliance'), pol = s.forKind('policy')
    const rows = r.contracts || []
    const open = (r.gdpr || []).filter(g => g.status !== 'completed' && g.status !== 'rejected')
    const overdue = open.filter(g => g.is_overdue).length
    const avg = (r.ack || []).length ? Math.round(r.ack.reduce((x, a) => x + n(a.coverage_pct), 0) / r.ack.length) : 0
    const resolved = line('Contracts resolved by week', series(r.trend, 'week_label', 'resolved_count').map((p, i) => ({ ...p, label: `W${i + 1}` })))
    const status = donut('Contracts by status', ['signed', 'sent', 'not_sent'].map(x => ({ label: x.replace('_', ' '), value: count(rows, 'status', x) })), num(rows.length), 'tracked')
    return {
      home: [
        { label: 'Contracts signed', value: num(count(rows, 'status', 'signed')), sub: `of ${num(rows.length)} tracked` },
        { label: 'Contracts waiting', value: num(count(rows, 'status', 'sent')), sub: 'sent, not signed yet' },
        { label: 'Not sent yet', value: num(count(rows, 'status', 'not_sent')), sub: 'still to send' },
        { label: 'GDPR requests open', value: num(open.length), sub: `${num((r.gdpr || []).length)} in total` },
        { label: 'GDPR overdue', value: num(overdue), sub: overdue ? 'needs action today' : 'nothing overdue' },
        { label: 'Terms acknowledged', value: `${avg}%`, sub: 'average coverage' },
        { label: 'Compliance checks due', value: num(comp.dueSoon), sub: `${num(comp.overdue)} overdue` },
        { label: 'Policies in review', value: num(pol.inPhase('Review')), sub: `${num(pol.inPhase('Published'))} published` },
      ],
      charts: [status, resolved, tasksChart(tasks)],
      reports: [status, resolved, tasksChart(tasks),
        barsC('Acknowledgement coverage', (r.ack || []).map(a => ({ label: a.document_type, value: n(a.coverage_pct) })), { pct: true }),
        barsC('Compliance checks by phase', comp.phases), taskTypeBars('legal', tasks)],
    }
  },
  tickets(r, tasks, hub = 'operations') {
    const s = taskStats(hub, tasks)
    const ann = s.forKind('announcement'), ev = s.forKind('event'), shift = s.forKind('shift'), tr = s.forKind('tech_request'), esc = s.forKind('escalation')
    const resolved = line('Tickets resolved by week', (r.weeks || []).map((w, i) => ({ label: `W${i + 1}`, value: n(w.resolved_count) })))
    const queue = barsC('Queue right now', [{ label: 'Premium open', value: n(r.snap?.premium_open) }, { label: 'Standard open', value: n(r.snap?.standard_open) }, { label: 'Escalated', value: n(r.snap?.escalated_open) }, { label: 'Overdue', value: n(r.snap?.overdue_open) }])
    const base = [
      { label: 'Open tickets', value: num(r.snap?.open_tickets), sub: `${num(r.snap?.unclaimed_tickets)} not claimed yet` },
      { label: 'Escalations', value: num(n(r.snap?.escalated_open) + esc.open), sub: `${num(r.snap?.overdue_open)} overdue` },
      { label: 'Resolved this week', value: num(r.snap?.delivered_this_week), sub: r.cmp ? `${n(r.cmp.resolved_last_period)} last week` : '' },
      { label: 'Average resolution', value: `${n(r.snap?.avg_resolution_hours_this_week).toFixed(1)}h`, sub: 'this week' },
    ]
    const ops = hub === 'operations' ? [
      { label: 'Announcements planned', value: num(ann.open), sub: `${num(ann.inPhase('Sent'))} sent` },
      { label: 'Events planned', value: num(ev.open), sub: `${num(ev.inPhase('Confirmed'))} confirmed` },
      { label: 'Shifts to cover', value: num(shift.inPhase('Needs cover')), sub: `${num(shift.inPhase('Covered'))} covered` },
      { label: 'Sent to Tech', value: num(tr.open), sub: `${num(tr.done)} fixed` },
    ] : []
    return {
      home: [...base, ...ops],
      charts: [resolved, queue, tasksChart(tasks)],
      reports: [resolved, queue, tasksChart(tasks), barsC('Events by phase', ev.phases), barsC('Announcements by phase', ann.phases), taskTypeBars(hub, tasks)],
    }
  },
}

// ───────── Founder and Co-Director: the company at a glance. No money; that lives in Finance. ─────────
const OVERVIEW_TEAMS = ['outreach', 'marketing', 'finance', 'tech', 'legal', 'operations', 'handler']
const TASK_TEAMS = [...OVERVIEW_TEAMS, 'founder', 'co_director']
const TEAM_LABEL = { outreach: 'Outreach', marketing: 'Marketing', finance: 'Finance', tech: 'Tech', legal: 'Legal', operations: 'Operations', handler: 'Handlers', founder: 'Founder', co_director: 'Co-Director' }
const CATEGORY = { team_task_overdue: 'Overdue task' }
const humanise = c => CATEGORY[c] || (String(c || '').replace(/_/g, ' ').replace(/^./, m => m.toUpperCase()) || 'Review')
const LAUNCH = new Date(2026, 11, 26)
const pick = (b, label) => (b.home || []).find(h => h.label === label)

function buildOverview(hub, raw, byTeam) {
  const all = Object.entries(byTeam).flatMap(([team, list]) => (list || []).map(t => ({ ...t, team })))
  const tk = todayKey()
  const open = all.filter(t => t.status !== 'done')
  const overdue = open.filter(t => t.target_date && t.target_date < tk)
  const weekAgo = Date.now() - 7 * DAY
  const doneWeek = all.filter(t => t.status === 'done' && new Date(t.updated_at).getTime() >= weekAgo).length
  const built = {
    outreach: BUILD.outreach(raw.outreach, byTeam.outreach), marketing: BUILD.marketing(raw.marketing, byTeam.marketing),
    finance: BUILD.finance(raw.finance, byTeam.finance), tech: BUILD.tech(raw.tech, byTeam.tech), legal: BUILD.legal(raw.legal, byTeam.legal),
    operations: BUILD.tickets(raw.tickets, byTeam.operations, 'operations'),
  }
  const days = Math.max(0, Math.ceil((LAUNCH - new Date(new Date().getFullYear(), new Date().getMonth(), new Date().getDate())) / DAY))
  const launchTasks = all.filter(t => t.kind === 'launch')
  const launchDone = launchTasks.filter(t => t.status === 'done').length
  const decisions = raw.decisions || []

  const perTeam = OVERVIEW_TEAMS.map(team => ({ team, open: open.filter(t => t.team === team).length, over: overdue.filter(t => t.team === team).length })).filter(x => x.open || x.over)
  const overdueBars = barsC('Overdue tasks by team', perTeam.map(x => ({ label: TEAM_LABEL[x.team], value: x.over })))
  const openBars = barsC('Open tasks by team', perTeam.map(x => ({ label: TEAM_LABEL[x.team], value: x.open })))

  const launchCard = {
    kind: 'launch', title: 'Launch on 26 December', days, total: launchTasks.length, done: launchDone,
    items: launchTasks.filter(t => t.status !== 'done').slice(0, 6).map(t => ({ t: t.title, s: t.target_date ? `Due ${t.target_date}` : '', pill: t.phase || 'Open' })),
  }
  const events = all.filter(t => t.kind === 'event' && t.status !== 'done').sort((a, b) => String(a.target_date || '9').localeCompare(String(b.target_date || '9')))
  const eventsCard = listC('Priority events', events.slice(0, 6).map(t => ({ t: t.title, s: `${TEAM_LABEL[t.team] || t.team}${t.target_date ? ` · ${t.target_date}` : ''}${t.assignee_name && t.assignee_name !== 'Unassigned' ? ` · ${t.assignee_name}` : ''}`, pill: t.phase || 'Planning' })), 'No priority events yet. Add one from Tasks with the type Priority event.')
  const decisionsCard = listC('Needs a decision', decisions.slice(0, 6).map(d => ({ t: d.label, s: '', pill: humanise(d.category) })), 'Nothing waiting on you.')
  const teamCard = rowsC('Team health', OVERVIEW_TEAMS.map(team => { const o = open.filter(t => t.team === team).length; const v = overdue.filter(t => t.team === team).length; return [TEAM_LABEL[team], `${o} open${v ? `, ${v} overdue` : ''}`] }))

  const common = { decisions: decisionsCard, launch: launchCard }
  if (hub === 'founder') {
    return {
      ...common,
      home: [
        { label: 'Partners signed', value: pick(built.outreach, 'Partners signed')?.value, sub: 'Outreach' },
        { label: 'Campaigns in progress', value: pick(built.marketing, 'Campaigns in progress')?.value, sub: 'Marketing' },
        { label: 'Money requests waiting', value: pick(built.finance, 'Money requests waiting')?.value, sub: 'Finance' },
        { label: 'Bugs open', value: pick(built.tech, 'Bugs open')?.value, sub: 'Tech' },
        { label: 'GDPR requests open', value: pick(built.legal, 'GDPR requests open')?.value, sub: 'Legal' },
        { label: 'Open tickets', value: pick(built.operations, 'Open tickets')?.value, sub: 'Operations' },
        { label: 'Days to launch', value: num(days), sub: launchTasks.length ? `${launchDone} of ${launchTasks.length} ready` : '26 December' },
        { label: 'Overdue tasks', value: num(overdue.length), sub: `${num(open.length)} open across teams` },
      ],
      switcher: [
        { label: 'Early access', title: 'Early access signups by month', points: series(raw.marketing?.byMonth, 'month_label', 'signup_count') },
        { label: 'New partners', title: 'New partners by month', points: series(raw.outreach?.growth, 'month_label', 'new_partners') },
        { label: 'Tickets', title: 'Tickets resolved by week', points: (raw.tickets?.weeks || []).map((w, i) => ({ label: `W${i + 1}`, value: n(w.resolved_count) })) },
        { label: 'Tasks done', title: 'Tasks done each week, all teams', points: doneByWeek(all.filter(t => t.status === 'done')) },
      ],
      charts: [],
      cards: [decisionsCard, launchCard, overdueBars, teamCard],
      reports: [overdueBars, openBars, ...OVERVIEW_TEAMS.filter(t => built[t]).map(t => rowsC(TEAM_LABEL[t], built[t].home.map(h => [h.label, h.value]))), tasksChart(all.filter(t => t.status === 'done'))],
    }
  }
  const shoots = all.filter(t => t.team === 'marketing' && t.kind === 'shoot' && t.status !== 'done')
  return {
    ...common,
    home: [
      { label: 'Priority events', value: num(events.length), sub: events[0]?.target_date ? `Next ${events[0].target_date}` : 'none planned yet' },
      { label: 'Shoots planned', value: pick(built.marketing, 'Shoots planned')?.value, sub: 'Marketing' },
      { label: 'Campaigns in progress', value: pick(built.marketing, 'Campaigns in progress')?.value, sub: 'Marketing' },
      { label: 'Models contacted', value: pick(built.marketing, 'Models contacted')?.value, sub: 'Marketing' },
      { label: 'Needs sign-off', value: num(decisions.length), sub: 'waiting on leadership' },
      { label: 'Overdue tasks', value: num(overdue.length), sub: `${num(open.length)} open across teams` },
      { label: 'Done this week', value: num(doneWeek), sub: 'across all teams' },
      { label: 'Days to launch', value: num(days), sub: '26 December' },
    ],
    switcher: [
      { label: 'Tasks done', title: 'Tasks done each week, all teams', points: doneByWeek(all.filter(t => t.status === 'done')) },
      { label: 'Early access', title: 'Early access signups by month', points: series(raw.marketing?.byMonth, 'month_label', 'signup_count') },
      { label: 'Tickets', title: 'Tickets resolved by week', points: (raw.tickets?.weeks || []).map((w, i) => ({ label: `W${i + 1}`, value: n(w.resolved_count) })) },
    ],
    charts: [],
    cards: [eventsCard, decisionsCard, listC('Marketing view', shoots.slice(0, 5).map(t => ({ t: t.title, s: t.assignee_name || 'Unassigned', pill: t.phase || 'Planned' })), 'No shoots planned yet.'), teamCard, openBars],
    reports: [overdueBars, openBars, ...['marketing', 'outreach', 'operations', 'legal'].map(t => rowsC(TEAM_LABEL[t], built[t].home.map(h => [h.label, h.value]))), tasksChart(all.filter(t => t.status === 'done'))],
  }
}

// ───────── Public API ─────────
// Fetch whatever each hub needs beyond tasks. Slow-moving, so it is not refetched on every task change.
export async function loadHubRaw(hub) {
  try {
    if (hub === 'operations' || hub === 'handler') return await FETCH.tickets()
    if (hub === 'founder' || hub === 'co_director') {
      const [outreach, marketing, finance, tech, legal, tickets, decisions, ...lists] = await Promise.all([
        FETCH.outreach(), FETCH.marketing(), FETCH.finance(), FETCH.tech(), FETCH.legal(), FETCH.tickets(), safe(getCoDirectorPendingDecisions),
        ...TASK_TEAMS.map(t => safe(() => getTeamTasks(t))),
      ])
      return { outreach, marketing, finance, tech, legal, tickets, decisions, byTeam: Object.fromEntries(TASK_TEAMS.map((t, i) => [t, lists[i] || []])) }
    }
    return FETCH[hub] ? await FETCH[hub]() : {}
  } catch { return { failed: true } }
}

// Build the screens from the raw data and the team's live tasks. Cheap, so it runs on every task change.
export function buildHubKpis(hub, raw, tasks, overviewTasks) {
  if (!raw) return null
  try {
    let out
    if (hub === 'founder' || hub === 'co_director') {
      const byTeam = { ...(raw.byTeam || {}), ...(overviewTasks || {}) }
      out = buildOverview(hub, raw, byTeam)
    } else if (hub === 'operations' || hub === 'handler') out = BUILD.tickets(raw, tasks, hub)
    else if (BUILD[hub]) out = BUILD[hub](raw, tasks)
    else out = { home: [], charts: [], reports: [] }
    return { ...out, failed: !!raw.failed }
  } catch { return { home: [], charts: [], reports: [], failed: true } }
}

export const OVERVIEW_TASK_TEAMS = OVERVIEW_TEAMS
