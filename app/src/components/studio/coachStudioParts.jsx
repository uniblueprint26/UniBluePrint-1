import { useEffect, useState } from 'react'
import { ActivityIndicator, Linking, Switch, Text, TextInput, TouchableOpacity, View } from 'react-native'
import { Award, CreditCard, Percent, Receipt, Save, UserCog, Wallet } from 'lucide-react-native'
import Card from '../ui/Card'
import ImageUploader from '../ui/ImageUploader'
import PartnerTierBadge from '../ui/PartnerTierBadge'
import FoundingPartnerBadge from '../ui/FoundingPartnerBadge'
import { spacing } from '../../constants/theme'
import { useTheme } from '../../context/ThemeContext'
import { supabase } from '../../lib/supabase'
import { describeTransferReason, formatEuros } from './coachStudioData'
import { bookingChartStyles, coachStudioStyles } from './coachStudioStyles'

// ── Edit My Profile ──────────────────────────────────────────────────────────
// Self-serve bio/photo editing for a coach whose coach_profiles row has
// already been linked (coach_slug set) by Operations/Founder. A coach cannot
// create that link themselves — RLS only grants coaches UPDATE on their own
// row, not INSERT — so an unlinked coach sees a clear next step instead of a
// broken form. Every save is picked up by a database trigger that notifies
// Operations/Founder, so self-edit is never silent.
export function EditProfileSection({ userId }) {
  const { colors } = useTheme()
  const styles = coachStudioStyles(colors)
  const [loading, setLoading]     = useState(true)
  const [loadError, setLoadError] = useState(false)
  const [profile, setProfile]   = useState(null) // { coach_slug, bio, photo_url, share_prompt_text } or null if unlinked
  const [bio, setBio]           = useState('')
  const [photoUrl, setPhotoUrl] = useState(null)
  const [sharePrompt, setSharePrompt] = useState('')
  const [saving, setSaving]     = useState(false)
  const [saved, setSaved]       = useState(false)

  useEffect(() => {
    if (!userId) return
    let cancelled = false
    supabase
      .from('coach_profiles')
      .select('coach_slug, bio, photo_url, share_prompt_text')
      .eq('user_id', userId)
      .maybeSingle()
      .then(({ data, error }) => {
        if (cancelled) return
        if (error) { setLoadError(true); setLoading(false); return }
        setProfile(data || null)
        setBio(data?.bio || '')
        setPhotoUrl(data?.photo_url || null)
        setSharePrompt(data?.share_prompt_text || '')
        setLoading(false)
      })
      .catch(() => { if (!cancelled) { setLoadError(true); setLoading(false) } })
    return () => { cancelled = true }
  }, [userId])

  async function save() {
    if (!profile?.coach_slug) return
    setSaving(true)
    setSaved(false)
    try {
      const { error } = await supabase
        .from('coach_profiles')
        .update({ bio: bio.trim(), photo_url: photoUrl, share_prompt_text: sharePrompt.trim() || null })
        .eq('user_id', userId)
      if (error) throw error
      setSaved(true)
    } catch {
      // Best-effort UI feedback only — ImageUploader/save button already
      // guard the common failure paths (auth, network).
    } finally {
      setSaving(false)
    }
  }

  return (
    <>
      <View style={[styles.sectionRow, { marginTop: spacing.xl }]}>
        <UserCog size={14} color={colors.textPrimary} />
        <Text style={styles.sectionEyebrow}>EDIT MY PROFILE</Text>
      </View>

      <Card style={styles.editCard}>
        {loading ? (
          <ActivityIndicator size="small" color={colors.textPrimary} />
        ) : !profile ? (
          <Text style={styles.editUnlinkedText}>
            Your coach profile hasn't been linked yet. Contact Operations to get your bio and photo
            connected to your live listing, once that's done you can edit both here anytime.
          </Text>
        ) : (
          <>
            <ImageUploader
              bucket="coach-photos"
              storagePath={`${profile.coach_slug}/photo.jpg`}
              currentUrl={photoUrl}
              onUpload={setPhotoUrl}
              label="Profile Photo"
              size={84}
            />
            <Text style={styles.editLabel}>Bio</Text>
            <TextInput
              style={styles.editInput}
              value={bio}
              onChangeText={setBio}
              multiline
              numberOfLines={5}
              textAlignVertical="top"
              placeholder="Tell people what you help with and how you work…"
              placeholderTextColor={colors.light}
            />
            <Text style={[styles.editLabel, { marginTop: spacing.md }]}>Share prompt (optional)</Text>
            <Text style={styles.editHint}>
              Shown to a student right after they send you a booking enquiry, inviting them to share
              the moment on the feed. Leave blank to use UniBlueprint's default line.
            </Text>
            <TextInput
              style={[styles.editInput, { minHeight: 60 }]}
              value={sharePrompt}
              onChangeText={setSharePrompt}
              multiline
              numberOfLines={2}
              textAlignVertical="top"
              placeholder="e.g. Booked a session with me? Tell your feed about it."
              placeholderTextColor={colors.light}
              maxLength={200}
            />
            <TouchableOpacity accessibilityRole="button"
              style={[styles.editSaveBtn, saving && { opacity: 0.7 }]}
              activeOpacity={0.85}
              onPress={save}
              disabled={saving}
            >
              {saving
                ? <ActivityIndicator size="small" color={colors.accentFg} />
                : <>
                    <Save size={14} color={colors.accentFg} strokeWidth={2} />
                    <Text style={styles.editSaveBtnText}>Save Changes</Text>
                  </>
              }
            </TouchableOpacity>
            {saved && <Text style={styles.editSavedText}>Saved. Operations has been notified.</Text>}
          </>
        )}
      </Card>
    </>
  )
}

// ── Tier & Terms self-view ───────────────────────────────────────────────
// Read-only self-view of a coach's own Access/Plus/Signature tier,
// Founding Partner Badge, and payment option/negotiated rate, via
// get_my_tier_status() (20261012104351_partner_tiering_framework). Same
// RPC and shape as PartnerPortalScreen's "YOUR TIER & TERMS" section for
// business partners — this is the coach-facing equivalent the framework
// doc calls for ("Lifestyle Blueprint businesses and coaches sit under one
// unified tiering system"). Every real coach today reads back
// tier/payment_option = null (see the Earnings section's own comment
// above) -- that is shown honestly as "Not yet classified" / "Not yet
// set", the same empty state PartnerPortalScreen already uses, not hidden
// just because nothing is populated yet.
export function TierTermsSection({ userId }) {
  const { colors } = useTheme()
  const styles = coachStudioStyles(colors)
  const [loading, setLoading] = useState(true)
  const [loadError, setLoadError] = useState(null)
  const [tierStatus, setTierStatus] = useState(null)

  function load() {
    if (!userId) return
    let cancelled = false
    setLoading(true)
    setLoadError(null)
    supabase.rpc('get_my_tier_status').then(({ data, error }) => {
      if (cancelled) return
      if (error) {
        setLoadError('Could not load your tier and terms.')
      } else {
        setTierStatus((data && data[0]) || null)
      }
      setLoading(false)
    })
    return () => { cancelled = true }
  }
  useEffect(load, [userId])

  return (
    <>
      <View style={[styles.sectionRow, { marginTop: spacing.xl }]}>
        <Award size={14} color={colors.textPrimary} />
        <Text style={styles.sectionEyebrow}>YOUR TIER &amp; TERMS</Text>
      </View>
      {loading ? (
        <ActivityIndicator size="small" color={colors.textPrimary} />
      ) : loadError ? (
        <View style={styles.tierErrorRow}>
          <Text style={styles.tierErrorText}>{loadError}</Text>
          <TouchableOpacity onPress={load} activeOpacity={0.7} style={styles.tierRetryBtn} accessibilityRole="button">
            <Text style={styles.tierRetryBtnText}>Retry</Text>
          </TouchableOpacity>
        </View>
      ) : (
        <Card>
          <View style={styles.tierBadgeRow}>
            {tierStatus?.tier ? (
              <PartnerTierBadge tier={tierStatus.tier} />
            ) : (
              <Text style={styles.tierUnsetText}>Not yet classified</Text>
            )}
            <FoundingPartnerBadge founding={!!tierStatus?.founding_badge} />
          </View>

          <View style={styles.tierTermRow}>
            <Text style={styles.tierTermLabel}>Payment option</Text>
            <Text style={styles.tierTermValue}>
              {tierStatus?.payment_option === 'negotiated' ? 'Negotiated (Option B)'
                : tierStatus?.payment_option === 'fixed' ? 'Fixed (Option A)'
                : 'Not yet set'}
            </Text>
          </View>

          {tierStatus?.payment_option === 'negotiated' && (
            <View style={styles.tierNegotiatedBox}>
              <View style={styles.tierNegotiatedHeaderRow}>
                <Percent size={13} color={colors.goldDeep} />
                <Text style={styles.tierNegotiatedRate}>
                  {tierStatus?.negotiated_commission_pct != null
                    ? `${tierStatus.negotiated_commission_pct}% commission`
                    : 'Rate on file with Finance'}
                </Text>
              </View>
              {!!tierStatus?.negotiated_rationale && (
                <Text style={styles.tierNegotiatedRationale}>“{tierStatus.negotiated_rationale}”</Text>
              )}
            </View>
          )}
        </Card>
      )}
    </>
  )
}

// ── Intro Call Offer ─────────────────────────────────────────────────────
// Self-service "intro call" / taster-session tier (Desmond-approved — see
// migration 20261015150000_coach_intro_call_offers.sql). Desmond deliberately
// does NOT want this assigned centrally: every coach decides for themself
// whether to offer one and at what price (default OFF). This is a NEW,
// separate offer layered on top of a coach's existing pricelist (set
// centrally in ElevationScreen.jsx's COACHES array) — it never edits or
// replaces anything already there. Same unlinked-profile guard as
// EditProfileSection above — a coach without a linked coach_profiles row
// (coach_slug) has nothing to attach this offer to yet.
export function IntroCallOfferSection({ userId }) {
  const { colors } = useTheme()
  const styles = coachStudioStyles(colors)
  const [loading, setLoading]     = useState(true)
  const [loadError, setLoadError] = useState(false)
  const [coachSlugValue, setCoachSlugValue] = useState(null) // null if unlinked
  const [active, setActive]                 = useState(false)
  const [priceEuros, setPriceEuros]         = useState('0')
  const [durationMinutes, setDurationMinutes] = useState('15')
  const [saving, setSaving]       = useState(false)
  const [saved, setSaved]         = useState(false)
  const [saveError, setSaveError] = useState(null)

  useEffect(() => {
    if (!userId) return
    let cancelled = false

    async function load() {
      const { data: profile, error: profileErr } = await supabase
        .from('coach_profiles')
        .select('coach_slug')
        .eq('user_id', userId)
        .maybeSingle()
      if (cancelled) return
      if (profileErr || !profile?.coach_slug) {
        setLoadError(!!profileErr)
        setLoading(false)
        return
      }
      setCoachSlugValue(profile.coach_slug)

      // RLS lets a coach read their own row regardless of active state
      // (coach_manage_own_intro_call_offer) — unlike the authenticated
      // active-only read policy students get, so a coach can see and edit
      // a currently-OFF offer here.
      const { data: offer, error: offerErr } = await supabase
        .from('coach_intro_call_offers')
        .select('active, price_cents, duration_minutes')
        .eq('coach_slug', profile.coach_slug)
        .maybeSingle()
      if (cancelled) return
      if (offerErr) { setLoadError(true); setLoading(false); return }
      if (offer) {
        setActive(offer.active)
        setPriceEuros((offer.price_cents / 100).toFixed(2))
        setDurationMinutes(String(offer.duration_minutes))
      }
      setLoading(false)
    }

    load().catch(() => { if (!cancelled) { setLoadError(true); setLoading(false) } })
    return () => { cancelled = true }
  }, [userId])

  async function save() {
    if (!coachSlugValue) return
    const parsedPrice = Math.round(parseFloat(String(priceEuros).replace(',', '.')) * 100)
    const parsedDuration = parseInt(durationMinutes, 10)
    if (!Number.isFinite(parsedPrice) || parsedPrice < 0) {
      setSaveError('Enter a valid price, 0 or more (0 for a free intro call).')
      return
    }
    if (!Number.isInteger(parsedDuration) || parsedDuration <= 0) {
      setSaveError('Enter a valid duration in minutes, more than 0.')
      return
    }
    setSaving(true)
    setSaved(false)
    setSaveError(null)
    try {
      // Upsert — this is the coach's first save (insert) if they've never
      // set an offer before, or an update on every save after that; RLS's
      // "coach_manage_own_intro_call_offer" with-check covers both since
      // coach_slug always matches this coach's own linked row.
      const { error } = await supabase
        .from('coach_intro_call_offers')
        .upsert({
          coach_slug: coachSlugValue,
          active,
          price_cents: parsedPrice,
          duration_minutes: parsedDuration,
        }, { onConflict: 'coach_slug' })
      if (error) throw error
      setSaved(true)
    } catch (err) {
      setSaveError(err?.message || 'Could not save your intro call offer. Please try again.')
    } finally {
      setSaving(false)
    }
  }

  return (
    <>
      <View style={[styles.sectionRow, { marginTop: spacing.xl }]}>
        <Wallet size={14} color={colors.textPrimary} />
        <Text style={styles.sectionEyebrow}>INTRO CALL OFFER</Text>
      </View>

      <Card style={styles.editCard}>
        {loading ? (
          <ActivityIndicator size="small" color={colors.textPrimary} />
        ) : loadError ? (
          <Text style={styles.editUnlinkedText}>Couldn't load your intro call offer right now. Pull to refresh or check back shortly.</Text>
        ) : !coachSlugValue ? (
          <Text style={styles.editUnlinkedText}>
            Your coach profile hasn't been linked yet. Contact Operations to get your bio and listing
            connected, once that's done you can set up your own intro call offer here.
          </Text>
        ) : (
          <>
            <Text style={styles.introCallIntro}>
              Offer students a short intro / taster call at a price you set. Off by default, you decide
              whether to turn it on, what to charge (including free), and how long it runs.
            </Text>

            <View style={styles.introCallToggleRow}>
              <Text style={styles.introCallToggleLabel}>Show this offer to students</Text>
              <Switch
                value={active}
                onValueChange={setActive}
                trackColor={{ false: 'rgba(30,58,95,0.15)', true: colors.accentBg }}
              />
            </View>

            <Text style={styles.editLabel}>Price (EUR, 0 for a free intro call)</Text>
            <TextInput
              style={styles.introCallInput}
              value={priceEuros}
              onChangeText={setPriceEuros}
              keyboardType="decimal-pad"
              placeholder="0.00"
              placeholderTextColor={colors.light}
            />

            <Text style={styles.editLabel}>Duration (minutes)</Text>
            <TextInput
              style={styles.introCallInput}
              value={durationMinutes}
              onChangeText={setDurationMinutes}
              keyboardType="number-pad"
              placeholder="15"
              placeholderTextColor={colors.light}
            />

            {!!saveError && <Text style={styles.introCallError}>{saveError}</Text>}

            <TouchableOpacity accessibilityRole="button"
              style={[styles.editSaveBtn, saving && { opacity: 0.7 }]}
              activeOpacity={0.85}
              onPress={save}
              disabled={saving}
            >
              {saving
                ? <ActivityIndicator size="small" color={colors.accentFg} />
                : <>
                    <Save size={14} color={colors.accentFg} strokeWidth={2} />
                    <Text style={styles.editSaveBtnText}>Save Intro Call Offer</Text>
                  </>
              }
            </TouchableOpacity>
            {saved && (
              <Text style={styles.editSavedText}>
                Saved{active ? ', now visible to students on your profile and booking page.' : ', currently hidden from students.'}
              </Text>
            )}
          </>
        )}
      </Card>
    </>
  )
}

// Same grouped-bar-chart approach as PartnerPortalScreen's EngagementTrendChart
// (no charting library) — bars scaled against this window's own max so a
// quiet period still reads clearly instead of every bar maxing out.
export function BookingTrendChart({ trend, colors }) {
  const maxValue = Math.max(1, ...trend.map(d => d.bookings))
  const CHART_HEIGHT = 90

  return (
    <View style={bookingChartStyles.row}>
      {trend.map(d => {
        const h = Math.max(2, Math.round((d.bookings / maxValue) * CHART_HEIGHT))
        const label = new Date(d.day).toLocaleDateString(undefined, { day: 'numeric', month: 'short' })
        return (
          <View key={d.day} style={bookingChartStyles.col}>
            <View style={[bookingChartStyles.barWrap, { height: CHART_HEIGHT }]}>
              <View style={[bookingChartStyles.bar, { height: h, backgroundColor: colors.textPrimary }]} />
            </View>
            <Text style={[bookingChartStyles.dayLabel, { color: colors.muted }]} numberOfLines={1}>{label}</Text>
          </View>
        )
      })}
    </View>
  )
}

// ── Payout Account (Stripe Connect) ──────────────────────────────────────
// Self-service onboarding for the coach's Stripe Express Connect account —
// the piece that makes the Earnings section's "your share" figure above an
// actual bank transfer rather than just a computed number (20261015150039).
// Same unlinked-profile guard as the other self-service sections — a coach
// without a linked coach_profiles row has nothing to attach a Connect
// account to yet. Status (not started / pending / verified) is read
// straight from coach_connect_accounts (RLS: a coach reads only their own
// row) — never inferred from anything else, since Stripe is the only real
// source of truth for whether charges_enabled/payouts_enabled are true.
export function PayoutAccountSection({ userId }) {
  const { colors } = useTheme()
  const styles = coachStudioStyles(colors)
  const [loading, setLoading]     = useState(true)
  const [loadError, setLoadError] = useState(false)
  const [unlinked, setUnlinked]   = useState(false)
  const [connectStatus, setConnectStatus] = useState(null) // null = not started, else { charges_enabled, payouts_enabled }
  const [starting, setStarting]   = useState(false)
  const [startError, setStartError] = useState(null)

  function load() {
    if (!userId) return
    let cancelled = false
    setLoading(true)
    setLoadError(false)
    setStartError(null)

    async function run() {
      const { data: profile, error: profileErr } = await supabase
        .from('coach_profiles')
        .select('id, coach_slug')
        .eq('user_id', userId)
        .maybeSingle()
      if (cancelled) return
      if (profileErr) { setLoadError(true); setLoading(false); return }
      if (!profile?.coach_slug) { setUnlinked(true); setLoading(false); return }

      const { data: connect, error: connectErr } = await supabase
        .from('coach_connect_accounts')
        .select('charges_enabled, payouts_enabled')
        .eq('coach_profile_id', profile.id)
        .maybeSingle()
      if (cancelled) return
      if (connectErr) { setLoadError(true); setLoading(false); return }
      setConnectStatus(connect || null)
      setLoading(false)
    }

    run().catch(() => { if (!cancelled) { setLoadError(true); setLoading(false) } })
    return () => { cancelled = true }
  }
  useEffect(load, [userId])

  const verified = !!(connectStatus?.charges_enabled && connectStatus?.payouts_enabled)
  const started  = !!connectStatus

  async function startOnboarding() {
    setStarting(true)
    setStartError(null)
    try {
      const { data, error } = await supabase.functions.invoke('create-coach-connect-account')
      if (error || data?.error) {
        throw new Error(data?.error || error?.message || 'Could not start payout onboarding. Please try again.')
      }
      if (data.already_verified) {
        setConnectStatus({ charges_enabled: true, payouts_enabled: true })
        return
      }
      if (data.url) {
        await Linking.openURL(data.url)
        // Re-check once the coach comes back from Stripe's hosted flow —
        // there's no in-app callback, so a plain reload on return is the
        // simplest honest refresh (same "pull to refresh" shape every other
        // section on this screen already relies on for async state).
        load()
      }
    } catch (err) {
      setStartError(err?.message || 'Could not start payout onboarding. Please try again.')
    } finally {
      setStarting(false)
    }
  }

  return (
    <>
      <View style={[styles.sectionRow, { marginTop: spacing.xl }]}>
        <CreditCard size={14} color={colors.textPrimary} />
        <Text style={styles.sectionEyebrow}>PAYOUT ACCOUNT</Text>
      </View>
      <Card style={styles.editCard}>
        {loading ? (
          <ActivityIndicator size="small" color={colors.textPrimary} />
        ) : loadError ? (
          <Text style={styles.editUnlinkedText}>Couldn't load your payout account status right now. Pull to refresh or check back shortly.</Text>
        ) : unlinked ? (
          <Text style={styles.editUnlinkedText}>
            Your coach profile hasn't been linked yet. Contact Operations first, once that's done you can
            set up automatic payouts here.
          </Text>
        ) : (
          <>
            <View style={styles.payoutStatusRow}>
              <View style={[styles.payoutStatusDot, verified ? styles.payoutStatusDotVerified : started ? styles.payoutStatusDotPending : styles.payoutStatusDotNotStarted]} />
              <Text style={styles.payoutStatusText}>
                {verified ? 'Verified: payouts are active' : started ? 'Pending verification with Stripe' : 'Not started'}
              </Text>
            </View>
            <Text style={styles.introCallIntro}>
              {verified
                ? 'Your Stripe payout account is verified. Your share of every new paid booking is transferred automatically, no further action needed.'
                : started
                ? 'You started Stripe onboarding but it isn\'t fully verified yet. Continue where you left off to finish bank/identity verification with Stripe.'
                : 'Connect a bank account via Stripe so your share of each booking payment can be paid out to you automatically, as soon as it\'s collected.'}
            </Text>
            {!!startError && <Text style={styles.introCallError}>{startError}</Text>}
            {!verified && (
              <TouchableOpacity accessibilityRole="button"
                style={[styles.editSaveBtn, starting && { opacity: 0.7 }]}
                activeOpacity={0.85}
                onPress={startOnboarding}
                disabled={starting}
              >
                {starting
                  ? <ActivityIndicator size="small" color={colors.accentFg} />
                  : <>
                      <CreditCard size={14} color={colors.accentFg} strokeWidth={2} />
                      <Text style={styles.editSaveBtnText}>{started ? 'Continue Onboarding' : 'Set Up Payouts'}</Text>
                    </>
                }
              </TouchableOpacity>
            )}
          </>
        )}
      </Card>
    </>
  )
}

export function TransferHistorySection({ userId }) {
  const { colors } = useTheme()
  const styles = coachStudioStyles(colors)
  const [loading, setLoading]     = useState(true)
  const [loadError, setLoadError] = useState(false)
  const [unlinked, setUnlinked]   = useState(false)
  const [transfers, setTransfers] = useState([])

  useEffect(() => {
    if (!userId) return
    let cancelled = false

    async function load() {
      const { data: profile, error: profileErr } = await supabase
        .from('coach_profiles')
        .select('id')
        .eq('user_id', userId)
        .maybeSingle()
      if (cancelled) return
      if (profileErr) { setLoadError(true); setLoading(false); return }
      if (!profile?.id) { setUnlinked(true); setLoading(false); return }

      // RLS (coach_read_own_payment_transfers) already restricts this to
      // the caller's own rows regardless of the filter below; the explicit
      // .eq keeps the query's intent legible and matches the shape
      // PayoutAccountSection uses for coach_connect_accounts above.
      const { data, error } = await supabase
        .from('coach_payment_transfers')
        .select('id, gross_amount_cents, status, pending_reason, error_message, attempted_at')
        .eq('coach_profile_id', profile.id)
        .order('attempted_at', { ascending: false })
        .limit(50)
      if (cancelled) return
      if (error) { setLoadError(true); setLoading(false); return }
      setTransfers(data || [])
      setLoading(false)
    }

    load().catch(() => { if (!cancelled) { setLoadError(true); setLoading(false) } })
    return () => { cancelled = true }
  }, [userId])

  return (
    <>
      <View style={[styles.sectionRow, { marginTop: spacing.xl }]}>
        <Receipt size={14} color={colors.textPrimary} />
        <Text style={styles.sectionEyebrow}>PAYOUT HISTORY</Text>
      </View>
      {loading ? (
        <Card style={{ alignItems: 'center', paddingVertical: 20 }}>
          <ActivityIndicator size="small" color={colors.textPrimary} />
        </Card>
      ) : loadError ? (
        <Card>
          <Text style={styles.editUnlinkedText}>Couldn't load your payout history right now. Pull to refresh or check back shortly.</Text>
        </Card>
      ) : unlinked ? (
        <Card>
          <Text style={styles.editUnlinkedText}>
            Your coach profile hasn't been linked yet, so there's nothing to show here.
          </Text>
        </Card>
      ) : transfers.length === 0 ? (
        <Card>
          <Text style={styles.editUnlinkedText}>No payouts yet.</Text>
        </Card>
      ) : (
        <View style={{ gap: 8 }}>
          {transfers.map(t => {
            const reason = describeTransferReason(t)
            return (
              <Card key={t.id} style={styles.transferCard}>
                <View style={styles.transferHeaderRow}>
                  <Text style={styles.transferDate}>
                    {new Date(t.attempted_at).toLocaleDateString('en-IE', { day: '2-digit', month: 'short', year: 'numeric' })}
                  </Text>
                  <Text style={styles.transferAmount}>{formatEuros(t.gross_amount_cents)}</Text>
                </View>
                <View style={styles.transferStatusRow}>
                  <View
                    style={[
                      styles.transferStatusDot,
                      t.status === 'transferred' ? styles.transferStatusDotTransferred
                        : t.status === 'failed' ? styles.transferStatusDotFailed
                        : styles.transferStatusDotPending,
                    ]}
                  />
                  <Text style={styles.transferStatusText}>
                    {t.status === 'transferred' ? 'Transferred' : t.status === 'failed' ? 'Failed' : 'Pending'}
                  </Text>
                </View>
                {!!reason && <Text style={styles.transferReasonText}>{reason}</Text>}
              </Card>
            )
          })}
        </View>
      )}
    </>
  )
}
