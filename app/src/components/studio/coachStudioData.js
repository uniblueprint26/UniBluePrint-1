import { useEffect, useState } from 'react'
import { supabase } from '../../lib/supabase'

// Upcoming Sessions and the header stats now read live coach_bookings rows
// (20260907120000) via the coach's own matching_coach_reads_own_coach_bookings
// policy — no more fabricated names/counts shown to a real coach.
//
// Client Activity and Earnings were re-investigated once payments went live
// (#95/#56) to see whether either stub could honestly show a real number
// now.
//
//  - Client Activity: chat_rooms/chat_participants/direct_messages
//    (20260805000000, 20261011224102) support generic 1:1 messaging, but no
//    chat room is ever created from a coach_bookings row and there is no
//    goals/milestone table anywhere — a coach-student conversation existing
//    in the DB would be indistinguishable from any other direct message, so
//    there is no "client activity for this coach" feed to query. Still an
//    honest "not built yet" state rather than a fabricated one.
//
//  - Earnings: real now. The platform collects the student's payment
//    directly for Elevation coach bookings (CoachBookingScreen.jsx,
//    create-coach-checkout-session, coach_payments — 20261015014215), so
//    coach_bookings/coach_payments carry a real amount_cents/paid. What a
//    coach is actually OWED from that is read via get_my_coach_earnings()
//    (20261015144526) — gross collected, plus the coach's computed share
//    IF their Partner Tiering tier + payment option (and, for Option B, a
//    logged negotiated rate) are assigned; otherwise the section shows the
//    gross figure only and says plainly that the split is pending tier
//    assignment, rather than guessing one. See useCoachEarnings() below.
//
//  - Payout account: as of 20261015150039, a resolvable share is also
//    AUTOMATICALLY transferred via Stripe Connect once the coach's Express
//    account is verified — see PayoutAccountSection below, the self-service
//    onboarding surface for that Connect account. TransferHistorySection
//    below now reads coach_payment_transfers directly — RLS already scopes
//    it to the coach's own rows, same shape PayoutAccountSection already
//    relies on for coach_connect_accounts, so no new RPC was needed.
//
// Specialisms are read from the coach's own coach_profiles.specialisation —
// the only specialism field the schema has today (a single free-text value,
// same column homeActivityFeed.js reads for the "New X coach available"
// feed item). A coach sometimes lists more than one, comma- or slash-
// separated, so that's split into individual pills rather than shown as one
// run-on string.
export function parseSpecialisms(raw) {
  if (!raw) return []
  return raw
    .split(/[,/]/)
    .map(s => s.trim())
    .filter(Boolean)
}

// Live upcoming-session rows for this coach, plus the two header stats
// derived from the same query — active client count (distinct students with
// a confirmed booking) and this calendar month's confirmed booking count.
export function useCoachBookings(userId) {
  const [loading, setLoading] = useState(true)
  const [loadError, setLoadError] = useState(false)
  const [bookings, setBookings] = useState([])
  const [specialisation, setSpecialisation] = useState(null)

  useEffect(() => {
    if (!userId) return
    let cancelled = false

    async function load() {
      const { data: profile, error: profileError } = await supabase
        .from('coach_profiles')
        .select('coach_slug, specialisation')
        .eq('user_id', userId)
        .maybeSingle()

      if (cancelled) return
      setSpecialisation(profile?.specialisation || null)
      if (profileError || !profile?.coach_slug) {
        setLoadError(!!profileError)
        setBookings([])
        setLoading(false)
        return
      }

      const { data, error } = await supabase
        .from('coach_bookings')
        .select('id, user_id, slot_date, slot_label, status')
        .eq('coach_slug', profile.coach_slug)
        .eq('status', 'confirmed')
        .order('slot_date', { ascending: true })

      if (cancelled) return
      if (error) { setLoadError(true); setBookings([]); setLoading(false); return }
      setBookings(data || [])
      setLoading(false)
    }

    load().catch(() => { if (!cancelled) { setLoadError(true); setLoading(false) } })
    return () => { cancelled = true }
  }, [userId])

  const today = new Date(); today.setHours(0, 0, 0, 0)
  const upcoming = bookings.filter(b => new Date(b.slot_date) >= today)
  const activeClientCount = new Set(bookings.map(b => b.user_id)).size
  const monthlyBookings = bookings.filter(b => {
    const d = new Date(b.slot_date)
    return d.getMonth() === today.getMonth() && d.getFullYear() === today.getFullYear()
  }).length

  return { loading, loadError, upcoming, activeClientCount, monthlyBookings, specialisation }
}

// Earnings — reads get_my_coach_earnings() (20261015144526): what students
// have actually paid the platform for this coach (coach_payments, real
// Stripe charges), and the coach's computed share if a tier/payment_option
// is assigned. Resolves strictly to the caller's own linked coach_profiles
// row server-side (SECURITY DEFINER, user_id = auth.uid()) — this screen
// never passes a coach identifier itself.
export function useCoachEarnings(userId) {
  const [loading, setLoading] = useState(true)
  const [loadError, setLoadError] = useState(false)
  const [earnings, setEarnings] = useState(null) // single row, or null (unlinked/no data)

  useEffect(() => {
    if (!userId) return
    let cancelled = false

    supabase
      .rpc('get_my_coach_earnings')
      .then(({ data, error }) => {
        if (cancelled) return
        if (error) { setLoadError(true); setLoading(false); return }
        setEarnings((data && data[0]) || null)
        setLoading(false)
      })
      .catch(() => { if (!cancelled) { setLoadError(true); setLoading(false) } })

    return () => { cancelled = true }
  }, [userId])

  return { loading, loadError, earnings }
}

export function formatEuros(cents) {
  return `€${(cents / 100).toFixed(2)}`
}

// Per-session-type breakdown — see the migration's own comment for why this
// (unlike partner-side views/claims) is genuinely derivable from existing
// data: coach_payments.item_label is already the session/package label on
// every real Stripe charge.
export function useCoachBookingBreakdown(userId) {
  const [loading, setLoading] = useState(true)
  const [loadError, setLoadError] = useState(false)
  const [breakdown, setBreakdown] = useState([])

  useEffect(() => {
    if (!userId) return
    let cancelled = false
    supabase.rpc('get_my_coach_booking_breakdown').then(({ data, error }) => {
      if (cancelled) return
      if (error) { setLoadError(true); setLoading(false); return }
      setBreakdown(data || [])
      setLoading(false)
    }).catch(() => { if (!cancelled) { setLoadError(true); setLoading(false) } })
    return () => { cancelled = true }
  }, [userId])

  return { loading, loadError, breakdown }
}

export const TREND_DAYS = 14

export function useCoachBookingTrend(userId) {
  const [loading, setLoading] = useState(true)
  const [loadError, setLoadError] = useState(false)
  const [trend, setTrend] = useState([])

  useEffect(() => {
    if (!userId) return
    let cancelled = false
    supabase.rpc('get_my_coach_booking_trend', { days_back: TREND_DAYS }).then(({ data, error }) => {
      if (cancelled) return
      if (error) { setLoadError(true); setLoading(false); return }
      setTrend(data || [])
      setLoading(false)
    }).catch(() => { if (!cancelled) { setLoadError(true); setLoading(false) } })
    return () => { cancelled = true }
  }, [userId])

  return { loading, loadError, trend }
}

// ── Payout History (Stripe Connect transfer attempts) ────────────────────
// Reads coach_payment_transfers (20261015150039) directly via the Supabase
// JS client — confirmed live that coach_read_own_payment_transfers already
// scopes every row to this coach's own coach_profile_id the exact same way
// coach_connect_accounts' own RLS does (via coach_profiles.user_id =
// auth.uid()), the shape PayoutAccountSection above already relies on for a
// plain .from() select — so a new SECURITY DEFINER RPC would only add
// surface area for no extra safety here. Every real coach today has zero
// rows (no coach yet has both a resolvable commission split AND a verified
// Connect account, per 20261015150039's own migration header), shown as a
// plain "No payouts yet" empty state rather than an error. pending_reason/
// error_message are translated to plain language — never the raw enum/
// Stripe text — via describeTransferReason() below.
export function describeTransferReason(row) {
  if (row.status === 'pending') {
    switch (row.pending_reason) {
      case 'pending_tier_assignment':
        return 'Pending: your Partner Tier / payment option hasn\'t been assigned yet.'
      case 'no_connect_account':
        return 'Pending: you haven\'t set up your payout account yet.'
      case 'connect_account_not_verified':
        return 'Pending: your payout account isn\'t fully verified with Stripe yet.'
      default:
        return 'Pending: this payout hasn\'t been resolved yet.'
    }
  }
  if (row.status === 'failed') {
    return row.error_message
      ? `Failed: ${row.error_message}`
      : 'Failed: Stripe could not complete this transfer.'
  }
  return null
}
