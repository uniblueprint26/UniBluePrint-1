import { useState } from 'react'
import { ActivityIndicator, ScrollView, Text, TouchableOpacity, View } from 'react-native'
import { useSafeAreaInsets } from 'react-native-safe-area-context'
import { BarChart3, Calendar, ChevronDown, ChevronUp, Clock, Ticket, TrendingUp } from 'lucide-react-native'
import Card from '../../components/ui/Card'
import ScreenHeader from '../../components/ui/ScreenHeader'
import { spacing } from '../../constants/theme'
import { useTheme } from '../../context/ThemeContext'
import { useAuth } from '../../context/AuthContext'
import { TREND_DAYS, formatEuros, useCoachBookingBreakdown, useCoachBookingTrend, useCoachBookings, useCoachEarnings } from '../../components/studio/coachStudioData'
import { BookingTrendChart, EditProfileSection, IntroCallOfferSection, PayoutAccountSection, TierTermsSection, TransferHistorySection } from '../../components/studio/coachStudioParts'
import { coachStudioStyles } from '../../components/studio/coachStudioStyles'

export default function CoachStudioScreen({ navigation, embedded }) {
  const { colors } = useTheme()
  const styles = coachStudioStyles(colors)
  const insets = useSafeAreaInsets()
  const { setPortalMode, user } = useAuth()
  const { loading: bookingsLoading, loadError: bookingsError, upcoming, activeClientCount, monthlyBookings } = useCoachBookings(user?.id)
  const { loading: earningsLoading, loadError: earningsError, earnings } = useCoachEarnings(user?.id)
  const { loading: trendLoading, loadError: trendError, trend } = useCoachBookingTrend(user?.id)
  const { loading: breakdownLoading, loadError: breakdownError, breakdown } = useCoachBookingBreakdown(user?.id)
  const [showMoney, setShowMoney] = useState(false)

  function backToMyBlueprint() {
    setPortalMode('personal')
    // React Navigation v7's navigate() pushes rather than pops, which would
    // grow the stack on every switch; popTo returns to the existing HomeMain.
    navigation.popTo('HomeMain')
  }

  return (
    <View style={styles.screen}>
      <ScreenHeader
        variant="navy"
        eyebrow="ELEVATION STUDIO"
        {...(embedded
          ? { exitTo: { label: 'My account', onPress: () => navigation.navigate('ProfileAccount') } }
          : { onBack: backToMyBlueprint, backLabel: 'My Blueprint' })}
        title="Your profile"
        style={styles.header}
        titleStyle={styles.headerTitle}
      >
        <View style={styles.headerStatsRow}>
          <View style={styles.headerStat}>
            <Text style={styles.headerStatValue}>{activeClientCount}</Text>
            <Text style={styles.headerStatLabel}>Active Clients</Text>
          </View>
          <View style={[styles.headerStat, styles.headerStatBorder]}>
            <Text style={styles.headerStatValue}>{monthlyBookings}</Text>
            <Text style={styles.headerStatLabel}>Bookings This Month</Text>
          </View>
        </View>
      </ScreenHeader>

      <ScrollView
        automaticallyAdjustKeyboardInsets
        keyboardShouldPersistTaps="handled"
        style={styles.scrollView}
        contentContainerStyle={[styles.scroll, { paddingBottom: insets.bottom + 40 }]}
        showsVerticalScrollIndicator={false}
      >

        {/* Your Elevation profile: what students see, editable */}
        <EditProfileSection userId={user?.id} />

        {/* Coach tools: bookings, hours, clients, check-ins, packages, exercises */}
        <Card style={{ marginTop: spacing.xl, marginBottom: spacing.sm }}>
          <Text style={styles.sectionEyebrow}>COACH TOOLS</Text>
          <Text style={[styles.editUnlinkedText, { marginTop: 6, marginBottom: 12 }]}>Bookings, your hours, clients, check-ins, packages and exercises.</Text>
          <TouchableOpacity accessibilityRole="button" activeOpacity={0.8} onPress={() => navigation.navigate('CoachTools')}>
            <Text style={[styles.editUnlinkedText, { fontWeight: '700' }]}>Open coach tools</Text>
          </TouchableOpacity>
        </Card>

        {/* Upcoming sessions */}
        <View style={styles.sectionRow}>
          <Calendar size={14} color={colors.textPrimary} />
          <Text style={styles.sectionEyebrow}>UPCOMING SESSIONS</Text>
        </View>
        {bookingsLoading ? (
          <Card style={{ alignItems: 'center', paddingVertical: 20 }}>
            <ActivityIndicator size="small" color={colors.textPrimary} />
          </Card>
        ) : bookingsError ? (
          <Card>
            <Text style={styles.editUnlinkedText}>Couldn't load your sessions right now. Pull to refresh or check back shortly.</Text>
          </Card>
        ) : upcoming.length === 0 ? (
          <Card>
            <Text style={styles.editUnlinkedText}>No confirmed sessions yet. Booking requests will show here once you confirm them.</Text>
          </Card>
        ) : (
          <View style={{ gap: 8 }}>
            {upcoming.map(sess => (
              <Card key={sess.id} style={styles.sessionCard}>
                <View style={{ flex: 1 }}>
                  <Text style={styles.sessionType}>Confirmed session</Text>
                </View>
                <View style={styles.sessionTimeWrap}>
                  <Text style={styles.sessionDate}>{new Date(sess.slot_date).toLocaleDateString('en-IE', { weekday: 'short', day: '2-digit', month: 'short' })}</Text>
                  <View style={styles.sessionTimeRow}>
                    <Clock size={11} color={colors.muted} />
                    <Text style={styles.sessionTime}>{sess.slot_label}</Text>
                  </View>
                </View>
              </Card>
            ))}
          </View>
        )}

        {/* Money and numbers sit behind one tap */}
        <TouchableOpacity accessibilityRole="button" activeOpacity={0.8} onPress={() => setShowMoney(v => !v)} style={[styles.sectionRow, { marginTop: spacing.xl, justifyContent: 'space-between' }]}>
          <Text style={styles.sectionEyebrow}>EARNINGS, PAYOUTS AND TERMS</Text>
          {showMoney ? <ChevronUp size={16} color={colors.textPrimary} /> : <ChevronDown size={16} color={colors.textPrimary} />}
        </TouchableOpacity>
        {showMoney && (
          <>
        {/* Earnings — real money now. Gross collected and paid-booking count
            come straight from coach_payments (actual confirmed Stripe
            charges). The coach's share is only ever shown when a tier +
            payment option (and, for Option B, a logged negotiated rate) is
            actually assigned — get_my_coach_earnings() returns null/pending
            otherwise, and this never computes a guessed split. Nothing here
            claims a payout has been made; that is explicitly out of scope
            (no payout-transfer tracking exists in the schema yet) and the
            note below says so. */}
        <View style={[styles.sectionRow, { marginTop: spacing.xl }]}>
          <TrendingUp size={14} color={colors.textPrimary} />
          <Text style={styles.sectionEyebrow}>EARNINGS</Text>
        </View>
        <Card style={styles.earningsCard}>
          {earningsLoading ? (
            <ActivityIndicator size="small" color={colors.textPrimary} />
          ) : earningsError ? (
            <Text style={styles.editUnlinkedText}>Couldn't load your earnings right now. Pull to refresh or check back shortly.</Text>
          ) : !earnings ? (
            <Text style={styles.editUnlinkedText}>
              Your coach profile hasn't been linked yet, so there's nothing to show here. Once Operations
              connects your account, any payments students make for your sessions will appear here.
            </Text>
          ) : (
            <>
              <View style={styles.earningsRow}>
                <View style={styles.earningsTile}>
                  <Text style={styles.earningsTileLabel}>Paid Bookings</Text>
                  <Text style={styles.earningsTileValue}>{earnings.paid_bookings_count}</Text>
                </View>
                <View style={[styles.earningsTile, styles.earningsTileBorder]}>
                  <Text style={styles.earningsTileLabel}>Total Collected</Text>
                  <Text style={[styles.earningsTileValue, { fontSize: 20 }]}>{formatEuros(earnings.total_collected_cents)}</Text>
                </View>
              </View>

              {earnings.pending_tier_assignment ? (
                <Text style={styles.earningsNote}>
                  This is the gross amount students have paid for your sessions, collected by UBP via Stripe.
                  Your share isn't shown yet because your Partner Tier / payment option hasn't been assigned.
                  We'll show your exact split here as soon as that's set.
                </Text>
              ) : (
                <>
                  <View style={styles.earningsShareRow}>
                    <Text style={styles.earningsShareLabel}>
                      Your share{earnings.commission_source === 'negotiated' ? ' (negotiated rate)' : ` (${earnings.tier} tier, Option A)`}
                      {', '}{(100 - Number(earnings.commission_pct)).toFixed(0)}%
                    </Text>
                    <Text style={styles.earningsShareValue}>{formatEuros(earnings.coach_share_cents)}</Text>
                  </View>
                  <Text style={styles.earningsNote}>
                    Once your Payout Account below is verified, your share of each new payment is sent to you
                    automatically via Stripe: this figure reflects every payment students have made for your
                    sessions through UBP, at your current {Number(earnings.commission_pct).toFixed(0)}% platform commission.
                  </Text>
                </>
              )}
            </>
          )}
        </Card>

        {/* Booking trend — daily paid-booking count over the last 14 days,
            same coach_payments rows the Earnings card sums, just bucketed
            by day. */}
        <View style={[styles.sectionRow, { marginTop: spacing.xl }]}>
          <BarChart3 size={14} color={colors.textPrimary} />
          <Text style={styles.sectionEyebrow}>BOOKING TREND: LAST {TREND_DAYS} DAYS</Text>
        </View>
        {trendLoading ? (
          <Card style={{ alignItems: 'center', paddingVertical: 20 }}>
            <ActivityIndicator size="small" color={colors.textPrimary} />
          </Card>
        ) : trendError ? (
          <Card>
            <Text style={styles.editUnlinkedText}>Couldn't load your booking trend right now. Pull to refresh or check back shortly.</Text>
          </Card>
        ) : trend.every(d => d.bookings === 0) ? (
          <Card>
            <Text style={styles.editUnlinkedText}>No bookings yet in this window.</Text>
          </Card>
        ) : (
          <Card style={styles.trendCard}>
            <BookingTrendChart trend={trend} colors={colors} />
          </Card>
        )}

        {/* Per-session-type breakdown — see useCoachBookingBreakdown's own
            comment for why this, unlike a partner's views/claims, can
            honestly be broken down by type with existing data. */}
        <View style={[styles.sectionRow, { marginTop: spacing.xl }]}>
          <Ticket size={14} color={colors.textPrimary} />
          <Text style={styles.sectionEyebrow}>BOOKINGS BY SESSION TYPE</Text>
        </View>
        {breakdownLoading ? (
          <Card style={{ alignItems: 'center', paddingVertical: 20 }}>
            <ActivityIndicator size="small" color={colors.textPrimary} />
          </Card>
        ) : breakdownError ? (
          <Card>
            <Text style={styles.editUnlinkedText}>Couldn't load your booking breakdown right now. Pull to refresh or check back shortly.</Text>
          </Card>
        ) : breakdown.length === 0 ? (
          <Card>
            <Text style={styles.editUnlinkedText}>No paid bookings yet.</Text>
          </Card>
        ) : (
          <Card style={styles.breakdownCard}>
            {breakdown.map((row, i) => (
              <View
                key={row.item_label}
                style={[styles.breakdownRow, i < breakdown.length - 1 && styles.breakdownRowBorder]}
              >
                <Text style={styles.breakdownLabel} numberOfLines={1}>{row.item_label}</Text>
                <Text style={styles.breakdownCount}>{row.bookings_count} booking{row.bookings_count === 1 ? '' : 's'}</Text>
                <Text style={styles.breakdownTotal}>{formatEuros(row.total_cents)}</Text>
              </View>
            ))}
          </Card>
        )}

        {/* Tier & Terms — read-only self-view */}
        <TierTermsSection userId={user?.id} />

        {/* Payout Account — Stripe Connect onboarding (automated transfers) */}
        <PayoutAccountSection userId={user?.id} />

        {/* Payout History — past coach_payment_transfers attempts */}
        <TransferHistorySection userId={user?.id} />

          </>
        )}

        {/* Intro Call Offer — self-serve toggle + price + duration */}
        <IntroCallOfferSection userId={user?.id} />

      </ScrollView>
    </View>
  )
}

