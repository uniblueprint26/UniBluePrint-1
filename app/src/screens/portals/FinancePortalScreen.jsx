import { useState, useEffect } from 'react'
import { View, Text, StyleSheet, ScrollView, TouchableOpacity, ActivityIndicator } from 'react-native'
import { useSafeAreaInsets } from 'react-native-safe-area-context'
import {
  TrendingUp, Percent, HandCoins, RotateCcw, Sparkles, Receipt,
  GraduationCap, UserCheck, Megaphone, CreditCard, AlertTriangle,
} from 'lucide-react-native'

import Card from '../../components/ui/Card'
import ScreenHeader from '../../components/ui/ScreenHeader'
import StatTile, { StatTileRow } from '../../components/ui/StatTile'
import PartnerTieringAdmin from '../../components/portals/PartnerTieringAdmin'
import { fonts, spacing, radius } from '../../constants/theme'
import { useTheme } from '../../context/ThemeContext'
import { formatNumber } from '../../utils/formatNumber'
import { useAuth } from '../../context/AuthContext'
import { supabase } from '../../lib/supabase'

// Cents -> "€1,234.56". Hand-rolled on top of formatNumber (same reasoning
// as formatNumber itself: no toLocaleString/Intl dependency, so it behaves
// identically on Hermes without full ICU data).
function formatCents(cents) {
  if (cents == null) return 'n/a'
  return `€${formatNumber(Math.abs(cents) / 100, { decimals: 2 })}`
}

// Human labels for coach_payment_transfers.pending_reason — see
// 20261015150039_coach_stripe_connect.sql's own column comment for what
// each value means.
const PENDING_REASON_LABELS = {
  pending_tier_assignment: 'Awaiting Partner Tier assignment',
  no_connect_account: 'Coach hasn\'t started Stripe onboarding',
  connect_account_not_verified: 'Stripe onboarding not yet verified',
}

export default function FinancePortalScreen({ navigation }) {
  const { colors } = useTheme()
  const styles = __gs_styles(colors)
  const insets = useSafeAreaInsets()
  const { setPortalMode } = useAuth()

  const [loading, setLoading] = useState(true)
  const [loadError, setLoadError] = useState(null)
  const [revenue, setRevenue] = useState(null)
  const [oneTimeRevenue, setOneTimeRevenue] = useState(null)
  const [commissions, setCommissions] = useState(null)
  const [payouts, setPayouts] = useState(null)
  const [coachPayouts, setCoachPayouts] = useState(null)
  const [pendingCoachPayouts, setPendingCoachPayouts] = useState([])

  function backToMyBlueprint() {
    setPortalMode('personal')
    // React Navigation v7's navigate() pushes rather than pops, which would
    // grow the stack on every switch; popTo returns to the existing HomeMain.
    navigation.popTo('HomeMain')
  }

  async function loadDashboard() {
    setLoading(true)
    setLoadError(null)
    try {
      const [
        { data: revenueRows, error: revenueErr },
        { data: oneTimeRows, error: oneTimeErr },
        { data: commissionRows, error: commissionErr },
        { data: payoutRows, error: payoutErr },
        { data: coachPayoutRows, error: coachPayoutErr },
        { data: pendingCoachPayoutRows, error: pendingCoachPayoutErr },
      ] = await Promise.all([
        // All RPCs are security definer and re-check finance/founder
        // server-side (migration 20260829140000) — this screen only ever
        // reaches a finance (or finance+founder) account to begin with, but
        // the gate is enforced there regardless of who calls it.
        supabase.rpc('get_finance_revenue_snapshot'),
        // Real, actually-collected one-time Stripe revenue (foundation,
        // coaching, board listings) — a separate RPC (20261015150614) from
        // the subscription-based snapshot above, not blended into its
        // modelled MRR/ARR. Same default 'month' range as the call above.
        supabase.rpc('get_finance_one_time_payments_summary'),
        supabase.rpc('get_finance_commission_summary'),
        supabase.rpc('get_finance_partner_payout_summary'),
        // Coach Stripe Connect automated payouts (20261015150039) — separate
        // from the Lifestyle Blueprint PARTNER PAYOUTS above (that table is
        // partners-only; coach_payment_transfers is a new, coach-only table).
        supabase.rpc('get_finance_coach_payout_summary'),
        supabase.rpc('get_finance_pending_coach_payouts'),
      ])
      if (revenueErr || oneTimeErr || commissionErr || payoutErr || coachPayoutErr || pendingCoachPayoutErr) {
        throw revenueErr || oneTimeErr || commissionErr || payoutErr || coachPayoutErr || pendingCoachPayoutErr
      }
      setRevenue(revenueRows?.[0] || null)
      setOneTimeRevenue(oneTimeRows?.[0] || null)
      setCommissions(commissionRows?.[0] || null)
      setPayouts(payoutRows?.[0] || null)
      setCoachPayouts(coachPayoutRows?.[0] || null)
      setPendingCoachPayouts(pendingCoachPayoutRows || [])
    } catch {
      // Without this, a failed load here left every tile showing "—" with
      // no indication anything had actually gone wrong.
      setLoadError('Could not load finance stats.')
    } finally {
      setLoading(false)
    }
  }
  useEffect(() => { loadDashboard() }, [])

  return (
    <View style={styles.screen}>
      <ScreenHeader
        variant="navy"
        eyebrow="FINANCE DASHBOARD"
        exitTo={{ label: 'My Blueprint', onPress: backToMyBlueprint }}
        title="Revenue & Payouts"
        style={styles.header}
        titleStyle={styles.headerTitle}
      />

      <ScrollView
        automaticallyAdjustKeyboardInsets
        keyboardShouldPersistTaps="handled"
        style={styles.scrollView}
        contentContainerStyle={[styles.scroll, { paddingBottom: insets.bottom + 40 }]}
        showsVerticalScrollIndicator={false}
      >
        {loading ? (
          <ActivityIndicator size="small" color={colors.textPrimary} style={{ marginTop: 40 }} />
        ) : (
        <>
        {!!loadError && (
          <View style={styles.errorBox}>
            <Text style={styles.errorText}>{loadError}</Text>
            <TouchableOpacity onPress={loadDashboard} activeOpacity={0.7} style={styles.retryBtn} accessibilityRole="button">
              <RotateCcw size={13} color={colors.destructive} strokeWidth={2} />
              <Text style={styles.retryBtnText}>Retry</Text>
            </TouchableOpacity>
          </View>
        )}

        {/* Revenue — modelled off list price, not a reconciled Stripe figure;
            see migration 20260829140000 for why. */}
        <View style={styles.sectionRow}>
          <TrendingUp size={14} color={colors.textPrimary} />
          <Text style={styles.sectionEyebrow}>SUBSCRIPTION REVENUE</Text>
        </View>
        <Text style={styles.sectionCaption}>
          Estimated from list price (pro_monthly / pro_annual). There is no
          per-subscription amount stored from Stripe yet, so this is a
          modelled figure, not a reconciled Stripe total.
        </Text>
        <StatTileRow>
          <StatTile
            icon={Sparkles} iconBg="#FEF9C3" iconColor={colors.goldDeep}
            value={revenue ? formatCents(revenue.estimated_mrr_cents) : 'n/a'} label="Est. MRR" border
          />
          <StatTile
            icon={TrendingUp} iconBg={colors.successBg} iconColor={colors.success}
            value={revenue ? formatCents(revenue.estimated_arr_cents) : 'n/a'} label="Est. ARR"
          />
        </StatTileRow>
        <View style={styles.pillWrap}>
          <View style={styles.statPill}>
            <Text style={styles.statPillText}>{formatNumber(revenue?.active_pro_monthly ?? 0)} active monthly</Text>
          </View>
          <View style={styles.statPill}>
            <Text style={styles.statPillText}>{formatNumber(revenue?.active_pro_annual ?? 0)} active annual</Text>
          </View>
          <View style={styles.statPill}>
            <Text style={styles.statPillText}>{formatNumber(revenue?.new_subscriptions_in_range ?? 0)} new this month</Text>
          </View>
          <View style={styles.statPill}>
            <Text style={styles.statPillText}>{formatNumber(revenue?.canceled_in_range ?? 0)} canceled this month</Text>
          </View>
        </View>

        {/* One-time payments — real Stripe revenue actually collected
            (foundation_payments / coach_payments / board_listing_payments,
            migration 20261015170000). Deliberately a separate section from
            SUBSCRIPTION REVENUE above: these are one-off charges, not
            subscriptions, so they're never blended into the modelled
            MRR/ARR figures. */}
        <View style={[styles.sectionRow, { marginTop: spacing.xl }]}>
          <Receipt size={14} color={colors.textPrimary} />
          <Text style={styles.sectionEyebrow}>ONE-TIME REVENUE</Text>
        </View>
        <Text style={styles.sectionCaption}>
          Real Stripe payments actually collected this month: Foundation
          services, coaching bookings, and board listings. Kept separate
          from the subscription MRR/ARR above.
        </Text>
        <StatTileRow>
          <StatTile
            icon={GraduationCap} iconBg={colors.infoTint} iconColor="#2563EB"
            value={oneTimeRevenue ? formatCents(oneTimeRevenue.foundation_revenue_cents) : 'n/a'}
            label={`Foundation (${formatNumber(oneTimeRevenue?.foundation_payments_count ?? 0)})`} border
          />
          <StatTile
            icon={UserCheck} iconBg="#FDF4FF" iconColor="#A21CAF"
            value={oneTimeRevenue ? formatCents(oneTimeRevenue.coach_revenue_cents) : 'n/a'}
            label={`Coaching (${formatNumber(oneTimeRevenue?.coach_payments_count ?? 0)})`}
          />
        </StatTileRow>
        <StatTileRow style={{ marginTop: 10 }}>
          <StatTile
            icon={Megaphone} iconBg={colors.successBg} iconColor={colors.success}
            value={oneTimeRevenue ? formatCents(oneTimeRevenue.board_listing_revenue_cents) : 'n/a'}
            label={`Board listings (${formatNumber(oneTimeRevenue?.board_listing_payments_count ?? 0)})`} border
          />
          <StatTile
            icon={Receipt} iconBg="#FEF9C3" iconColor={colors.goldDeep}
            value={oneTimeRevenue ? formatCents(oneTimeRevenue.total_one_time_revenue_cents) : 'n/a'}
            label="Total one-time"
          />
        </StatTileRow>

        {/* Handler commissions */}
        <View style={[styles.sectionRow, { marginTop: spacing.xl }]}>
          <HandCoins size={14} color={colors.textPrimary} />
          <Text style={styles.sectionEyebrow}>HANDLER COMMISSIONS</Text>
        </View>
        <Card style={styles.summaryCard}>
          <View style={styles.summaryRow}>
            <StatTile
              icon={HandCoins} iconBg="#FEF9C3" iconColor={colors.goldDeep}
              value={commissions ? formatCents(commissions.pending_amount_cents) : 'n/a'}
              label={`Pending (${formatNumber(commissions?.pending_count ?? 0)})`} border
            />
            <StatTile
              icon={Receipt} iconBg={colors.successBg} iconColor={colors.success}
              value={commissions ? formatCents(commissions.paid_amount_cents) : 'n/a'}
              label={`Paid (${formatNumber(commissions?.paid_count ?? 0)})`}
            />
          </View>
          <View style={styles.footerRow}>
            <Text style={styles.footerText}>
              {formatNumber(commissions?.declared_in_range_count ?? 0)} declared this month
              {' · '}{commissions ? formatCents(commissions.declared_in_range_amount_cents) : 'n/a'}
            </Text>
          </View>
        </Card>

        {/* Lifestyle partner payouts */}
        <View style={[styles.sectionRow, { marginTop: spacing.xl }]}>
          <Percent size={14} color={colors.textPrimary} />
          <Text style={styles.sectionEyebrow}>PARTNER PAYOUTS</Text>
        </View>
        <Card style={styles.summaryCard}>
          <View style={styles.summaryRow}>
            <StatTile
              icon={Percent} iconBg="#FEF9C3" iconColor={colors.goldDeep}
              value={payouts ? formatCents(payouts.pending_amount_cents) : 'n/a'}
              label={`Pending (${formatNumber(payouts?.pending_count ?? 0)})`} border
            />
            <StatTile
              icon={Receipt} iconBg={colors.successBg} iconColor={colors.success}
              value={payouts ? formatCents(payouts.paid_amount_cents) : 'n/a'}
              label={`Paid (${formatNumber(payouts?.paid_count ?? 0)})`}
            />
          </View>
        </Card>

        {/* Coach Stripe Connect payouts — automated transfers to coaches
            (20261015150039), separate from the Lifestyle Blueprint partner
            payouts above (different table, different entity). "Pending"
            here means an actual payment Stripe already collected from a
            student but that could NOT yet be transferred to the coach —
            the list below is what Finance/Founder resolve manually (assign
            a Partner Tier, or prompt the coach to finish Stripe
            onboarding). Nothing here is guessed or retried automatically. */}
        <View style={[styles.sectionRow, { marginTop: spacing.xl }]}>
          <CreditCard size={14} color={colors.textPrimary} />
          <Text style={styles.sectionEyebrow}>COACH PAYOUTS (STRIPE CONNECT)</Text>
        </View>
        <Card style={styles.summaryCard}>
          <View style={styles.summaryRow}>
            <StatTile
              icon={AlertTriangle} iconBg="#FEF9C3" iconColor={colors.goldDeep}
              value={coachPayouts ? formatCents(coachPayouts.pending_amount_cents) : 'n/a'}
              label={`Pending (${formatNumber(coachPayouts?.pending_count ?? 0)})`} border
            />
            <StatTile
              icon={Receipt} iconBg={colors.successBg} iconColor={colors.success}
              value={coachPayouts ? formatCents(coachPayouts.transferred_amount_cents) : 'n/a'}
              label={`Transferred (${formatNumber(coachPayouts?.transferred_count ?? 0)})`}
            />
          </View>
          {!!coachPayouts?.failed_count && (
            <View style={styles.footerRow}>
              <Text style={[styles.footerText, { color: colors.destructive }]}>
                {formatNumber(coachPayouts.failed_count)} transfer attempt{coachPayouts.failed_count === 1 ? '' : 's'} failed at Stripe: check function logs.
              </Text>
            </View>
          )}
        </Card>
        {pendingCoachPayouts.length > 0 && (
          <View style={styles.pendingPayoutList}>
            {pendingCoachPayouts.map(row => (
              <View key={row.id} style={styles.pendingPayoutRow}>
                <View style={{ flex: 1 }}>
                  <Text style={styles.pendingPayoutCoach}>{row.coach_slug}</Text>
                  <Text style={styles.pendingPayoutReason}>
                    {PENDING_REASON_LABELS[row.pending_reason] || row.pending_reason}
                  </Text>
                </View>
                <Text style={styles.pendingPayoutAmount}>{formatCents(row.gross_amount_cents)}</Text>
              </View>
            ))}
          </View>
        )}
        </>
        )}

        <View style={{ marginTop: spacing.xl }}>
          <PartnerTieringAdmin />
        </View>
      </ScrollView>
    </View>
  )
}

function __gs_styles(colors) {
  return StyleSheet.create({
  screen: { flex: 1, backgroundColor: colors.background },
  scrollView: { flex: 1 },
  header: { backgroundColor: colors.chromeBg, paddingHorizontal: spacing.md, paddingBottom: spacing.md },
  headerTitle: { fontFamily: fonts.serif, fontSize: 28, color: colors.chromeFg },

  scroll: { paddingHorizontal: spacing.md, paddingTop: spacing.lg },
  sectionRow: { flexDirection: 'row', alignItems: 'center', gap: 7, marginBottom: 10 },
  sectionEyebrow: { fontFamily: fonts.sansSemiBold, fontSize: 11, color: colors.muted, letterSpacing: 0.8, textTransform: 'uppercase' },
  sectionCaption: { fontFamily: fonts.sans, fontSize: 12, color: colors.muted, marginTop: -4, marginBottom: 10, lineHeight: 17 },

  pillWrap: { flexDirection: 'row', flexWrap: 'wrap', gap: 8, marginTop: 10 },
  statPill: { backgroundColor: colors.surface, borderRadius: radius.pill, paddingHorizontal: 12, paddingVertical: 7, borderWidth: 1, borderColor: 'rgba(30,58,95,0.1)' },
  statPillText: { fontFamily: fonts.sansMedium, fontSize: 12, color: colors.textPrimary },

  summaryCard: {},
  summaryRow: { flexDirection: 'row', marginBottom: 2 },
  footerRow: { paddingTop: 12, borderTopWidth: 1, borderTopColor: 'rgba(30,58,95,0.08)', marginTop: 12 },
  footerText: { fontFamily: fonts.sans, fontSize: 12, color: colors.muted },

  errorBox: {
    marginBottom: spacing.md, backgroundColor: 'rgba(220,38,38,0.08)', borderRadius: radius.button,
    padding: 14, flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: 12,
  },
  errorText: { flex: 1, fontFamily: fonts.sans, fontSize: 13, color: colors.destructive, lineHeight: 18 },
  retryBtn: {
    flexDirection: 'row', alignItems: 'center', gap: 5, flexShrink: 0,
    paddingHorizontal: 12, paddingVertical: 6, borderRadius: radius.pill, backgroundColor: 'rgba(220,38,38,0.1)',
  },
  retryBtnText: { fontFamily: fonts.sansSemiBold, fontSize: 12, color: colors.destructive },

  pendingPayoutList: { marginTop: 10, gap: 8 },
  pendingPayoutRow: {
    flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: 10,
    backgroundColor: colors.surface, borderRadius: radius.button, borderWidth: 1, borderColor: 'rgba(30,58,95,0.08)',
    paddingVertical: 10, paddingHorizontal: 13,
  },
  pendingPayoutCoach: { fontFamily: fonts.sansSemiBold, fontSize: 12.5, color: colors.textPrimary },
  pendingPayoutReason: { fontFamily: fonts.sans, fontSize: 11.5, color: colors.muted, marginTop: 2 },
  pendingPayoutAmount: { fontFamily: fonts.sansSemiBold, fontSize: 13, color: colors.textPrimary, flexShrink: 0 },
  })
}
