import { useCallback, useEffect, useState } from 'react'
import { ScrollView, Share, StyleSheet, Text, TouchableOpacity, View } from 'react-native'
import { useSafeAreaInsets } from 'react-native-safe-area-context'
import { useFocusEffect } from '@react-navigation/native'
import { CalendarClock, ChevronRight, Heart, Lock, MessageCircle, Share2, Star, UserRound, Wallet } from 'lucide-react-native'
import { openInHomeStack } from '../navigation/helpers'
import { fonts } from '../constants/theme'
import { useTheme } from '../context/ThemeContext'
import { SITE_URL } from '../constants/site'
import { supabase } from '../lib/supabase'
import { useAuth } from '../context/AuthContext'
import { coachSlug } from './ElevationScreen'
import AppHeader from '../components/ui/AppHeader'
import BrandProfile, { Chip, Editable, ProfileButton, ProfileSection } from '../components/profile/BrandProfile'
import CoachInlineEdit from '../components/coachProfile/CoachInlineEdit'
import { coachDisplayName } from '../lib/coachDisplay'
import AvailabilityBadge from '../components/elevation/AvailabilityBadge'
import { cleanCopy } from '../lib/plainCopy'
import { pillarTint } from '../constants/pillarTints'
import { useBrandFollow } from '../hooks/useBrandFollow'
import ReportLink from '../components/safety/ReportLink'
import ProUpgradeGate from '../components/ui/ProUpgradeGate'
import { NATIVE_NEUTRAL_BILLING, isRealWorldCoach } from '../constants/platformPolicy'
import { useProAccess } from '../hooks/useProAccess'
import { useComingSoonEnabled } from '../constants/comingSoon'
import { useSafeGoBack } from '../hooks/useSafeGoBack'
import { fetchActiveIntroCallOffer, introCallLabel } from '../lib/introCallOffers'
import { formatEuro } from '../lib/coachPricing'
import { openLink } from '../components/coachProfile/coachProfileData'
import { EnquiryModal, RateCoachModal } from '../components/coachProfile/coachProfileParts'
import { coachProfileStyles, pb } from '../components/coachProfile/coachProfileStyles'

// ── Phase 14 investigation: "View Profile shows nothing" ──────────────────
// Re-verified end to end (Playwright against Expo web, every entry point
// that navigates here — ElevationScreen's card, Budgeting's Investment tab,
// Lifestyle's coach cross-link, the Weekly Blueprint coach spotlight, the
// Home Spotlight carousel — all pass the same full COACHES record from
// ElevationScreen.jsx, never a stripped-down one). Screenshotted six
// coaches spanning the full range of how much data they have, from the
// sparsest (Jayden Reynolds: bio + services + contact, no tagline/quote/
// pricelist) to the richest (Milan Piroska: 7-photo gallery, pricelist,
// package, quote). Every one rendered a complete profile — header, price,
// category, bio, services, contact, and both CTAs — nothing here reproduced
// as empty or broken. Kept as-is rather than rebuilt; see ElevationScreen's
// COACHES for the underlying data every field below reads from.
export default function CoachProfileScreen({ route, navigation }) {
  const { colors, isDark } = useTheme()
  const styles = coachProfileStyles(colors)
  const insets = useSafeAreaInsets()
  const { user } = useAuth()
  const safeGoBack = useSafeGoBack(navigation)
  // route.params can legitimately be missing entirely — e.g. navigation
  // restoring a persisted stack after a cold start, or any future caller
  // that navigates here without a coach (every current call site passes
  // one, but nothing enforces that) — so this falls back to undefined
  // rather than crashing on destructuring, matching the || {} guard every
  // other params-driven screen in this app already uses (OutputDetailScreen,
  // StudentProfileScreen, TicketDetailScreen, etc.). The `if (!baseCoach)`
  // guard below renders a plain "not found" state instead.
  const { coach: baseCoach, owner } = route.params || {}
  // Elevation is a Pro-only surface (see ElevationScreen.jsx's own comment
  // and docs/business/subscription-pricing-model.md) — gated again here,
  // not just on the ElevationScreen directory, because this screen is also
  // reachable directly (Home Spotlight carousel, the Weekly Blueprint
  // coach spotlight page),
  // bypassing that directory entirely.
  const { canAccess: hasProAccess, loading: proLoading } = useProAccess()
  const comingSoonOn = useComingSoonEnabled()

  // Live self-edited bio/photo, if this coach has a linked coach_profiles
  // row with a coach_slug matching this listing. Falls back to the static
  // listing data when no override exists yet.
  const [override, setOverride] = useState(null)
  const [editField, setEditField] = useState(null)
  const [tick, setTick] = useState(0)
  // The coach's own self-set intro call offer (Desmond-approved, migration
  // 20261015150000_coach_intro_call_offers.sql), if they've turned one on —
  // null until fetched, and stays null for coaches with none active (the
  // default for every coach). Shown alongside their existing pricelist, not
  // instead of it — see the Pricing section below.
  const [introOffer, setIntroOffer] = useState(null)
  const [enquiryOpen, setEnquiryOpen] = useState(false)
  const [rateOpen, setRateOpen] = useState(false)
  const [myRating, setMyRating] = useState(null)
  // null while unknown, then true/false. Gates "Rate this coach" on the
  // user having an actual booking or enquiry with this coach — never seeded,
  // never assumed. Re-checked on focus so returning from the new booking
  // flow (or after sending a quick enquiry) unlocks it without a reload.
  const [hasEngaged, setHasEngaged] = useState(null)
  const follow = useBrandFollow('coach', coachSlug(baseCoach?.id ?? 0))

  useFocusEffect(useCallback(() => {
    if (!baseCoach) return undefined
    let cancelled = false
    supabase
      .from('coach_profiles')
      .select('bio, photo_url, verified, display_name, category, title, tagline, location, from_price, quote, pricing_note, services, package, pricelist, hero_url, gallery_urls')
      .eq('coach_slug', coachSlug(baseCoach.id))
      .maybeSingle()
      .then(({ data }) => { if (!cancelled && data) setOverride(data) })
    return () => { cancelled = true }
  }, [baseCoach?.id, tick]))

  useEffect(() => {
    if (!baseCoach) return
    let cancelled = false
    fetchActiveIntroCallOffer(coachSlug(baseCoach.id)).then(offer => {
      if (!cancelled) setIntroOffer(offer)
    })
    return () => { cancelled = true }
  }, [baseCoach?.id])

  // Has this user already rated this coach? One rating per user per coach
  // (coach_ratings has a unique constraint on coach_slug + user_id).
  useEffect(() => {
    if (!user?.id || !baseCoach) return
    let cancelled = false
    supabase
      .from('coach_ratings')
      .select('rating')
      .eq('coach_slug', coachSlug(baseCoach.id))
      .eq('user_id', user.id)
      .maybeSingle()
      .then(({ data }) => { if (!cancelled && data) setMyRating(data.rating) })
    return () => { cancelled = true }
  }, [baseCoach?.id, user?.id])

  // Has this user ever booked or enquired with this coach? Checked against
  // both real mechanisms already in the schema — coach_bookings (the new
  // dedicated booking flow) and coach_enquiries (the existing quick-message
  // path) — either one counts as "an actual booking/connection".
  const checkEngagement = useCallback(() => {
    if (!user?.id || !baseCoach) { setHasEngaged(null); return }
    const slug = coachSlug(baseCoach.id)
    Promise.all([
      supabase.from('coach_bookings').select('id').eq('coach_slug', slug).eq('user_id', user.id).limit(1),
      supabase.from('coach_enquiries').select('id').eq('coach_slug', slug).eq('user_id', user.id).limit(1),
    ]).then(([bookings, enquiries]) => {
      const engaged = (bookings.data?.length > 0) || (enquiries.data?.length > 0)
      setHasEngaged(engaged)
    }).catch(() => setHasEngaged(false))
  }, [baseCoach?.id, user?.id])

  useFocusEffect(useCallback(() => { checkEngagement() }, [checkEngagement]))

  // Photo precedence: a founder/self-uploaded coach_profiles.photo_url wins
  // when present, otherwise fall back to the coach's bundled heroImage
  // (e.g. Milan Piroska, Tadgh Darcy's studio shots) — same precedence as
  // the Home Spotlight carousel (see lib/featuredContent.js coach()), so a
  // coach's photo is consistent everywhere it appears. null-safe throughout
  // — baseCoach can be missing (see the `if (!baseCoach)` render guard
  // below); `coach` just resolves to null in that case rather than crashing.
  const resolvedPhoto = override?.photo_url || baseCoach?.heroImage || null
  // Verified is never assumed — only a real coach_profiles.verified = true
  // row earns the badge (see VerifiedBadge's own default of false).
  const coach = !baseCoach ? null : override
    ? {
        ...baseCoach,
        bio: override.bio || baseCoach.bio,
        name: override.display_name || baseCoach.name,
        category: override.category || baseCoach.category,
        title: override.title || baseCoach.title,
        tagline: override.tagline || baseCoach.tagline,
        location: override.location || baseCoach.location,
        from: override.from_price || baseCoach.from,
        quote: override.quote || baseCoach.quote,
        pricingNote: override.pricing_note || baseCoach.pricingNote,
        services: override.services?.length ? override.services : baseCoach.services,
        package: override.package?.length ? override.package : baseCoach.package,
        pricelist: override.pricelist?.length ? override.pricelist : baseCoach.pricelist,
        photoUrl: resolvedPhoto,
        heroImage: override.hero_url ? { uri: override.hero_url } : baseCoach.heroImage,
        gallery: override.gallery_urls?.length ? override.gallery_urls.map(u => ({ uri: u })) : baseCoach.gallery,
        verified: baseCoach.verified || !!override.verified,
      }
    : { ...baseCoach, photoUrl: resolvedPhoto, verified: !!baseCoach.verified }

  // Pricing section data: the coach's existing static pricelist (untouched)
  // plus, when active, their own self-set intro call offer as one more row
  // — never replacing anything already there. A coach with no pricelist at
  // all but an active intro call still gets a (single-row) Pricing section.
  // Neutral billing on iOS and Android: prices and the booking link are only
  // shown for coaches that are clearly delivered in person.
  // Euro amounts show on the website only (founder decision). In person
  // coaches keep the booking link, which opens uniblueprint.ie.
  const showPricing = !NATIVE_NEUTRAL_BILLING
  const showBooking = !NATIVE_NEUTRAL_BILLING || isRealWorldCoach(coach)
  const introRow = introOffer
    ? { label: introCallLabel(introOffer), price: introOffer.price_cents > 0 ? formatEuro(introOffer.price_cents) : 'Free' }
    : null
  const displayPricelist = introRow
    ? [...(coach?.pricelist || []), introRow]
    : coach?.pricelist

  function handleEnquire() {
    if (!coach.contact) return
    if (coach.contact.email)     return openLink('email',     coach.contact.email)
    if (coach.contact.phone)     return openLink('phone',     coach.contact.phone)
    if (coach.contact.instagram) return openLink('instagram', coach.contact.instagram)
    if (coach.contact.linktree)  return openLink('linktree',  coach.contact.linktree)
  }

  // No coach in route.params at all — see the header comment on baseCoach
  // above for how this can happen. Checked before the Pro gate below since
  // that branch itself reads coach.name/coach.category.
  if (!coach) {
    return (
      <View style={styles.screen}>
        <AppHeader navigation={navigation} showBack />
        <Text style={[styles.headerName, { color: colors.textPrimary, textAlign: 'left', padding: 20 }]}>Coach not found</Text>
      </View>
    )
  }

  if (proLoading) return null

  if (!hasProAccess && !owner) {
    return (
      <View style={styles.screen}>
        <AppHeader navigation={navigation} showBack />
        <Text style={[styles.headerName, { color: colors.textPrimary, textAlign: 'left', paddingHorizontal: 20, paddingTop: 20 }]}>{coach.name}</Text>
        <Text style={{ fontFamily: fonts.sans, fontSize: 14, color: colors.textSecondary, paddingHorizontal: 20, marginBottom: 8 }}>{coach.category}</Text>
        <ProUpgradeGate
          variant="screen"
          title="Elevation is a Pro feature"
          message={`Pro unlocks full access to Elevation coaching, including ${coach.name}'s profile, pricing, and booking requests.`}
        />
      </View>
    )
  }

  const accent = pillarTint('elevation', isDark)
  const pricelistRows = displayPricelist && displayPricelist.length > 0 && showPricing ? displayPricelist : null
  const services = coach.services || []
  const isMoney = v => /€/.test(String(v))
  const name = coachDisplayName(coach)
  const heroOrFirst = coach.heroImage || (coach.gallery && coach.gallery[0]) || null
  const bannerImage = heroOrFirst
  const avatarSrc = override?.photo_url ? { uri: override.photo_url } : (coach.avatar || coach.heroImage || null)
  const subtitle = [cleanCopy(coach.cardTag || coach.category), coach.location].filter(Boolean).join(', ')
  const sections = (coach.sections || [])

  function onBook() {
    navigation.navigate('CoachBooking', { coach })
  }

  function onShare() {
    Share.share({
      message: `Take a look at ${name} on UniBlueprint. ${SITE_URL}`,
    }).catch(() => {})
  }

  return (
    <View style={styles.screen}>
      <AppHeader navigation={navigation} showBack={!owner} />
      <ScrollView
        testID="profile-scroll"
        style={styles.scrollView}
        contentContainerStyle={{ paddingBottom: insets.bottom + 40 }}
        showsVerticalScrollIndicator={false}
      >
        {owner && (
          <View style={{ paddingHorizontal: 16, paddingVertical: 10, backgroundColor: colors.accentBg }}>
            <Text style={{ fontFamily: fonts.sansSemiBold, fontSize: 13, color: colors.accentFg, textAlign: 'center' }}>This is your page. Tap any part to change it.</Text>
          </View>
        )}
        <BrandProfile
          banner={{ image: bannerImage, color: coach.bannerBg || accent, fit: coach.bannerFit }}
          avatar={avatarSrc ? { image: avatarSrc } : { initials: name.slice(0, 1), bg: accent, fg: '#FFFFFF' }}
          name={name}
          verified={coach.verified !== false}
          subtitle={subtitle}
          chips={[
            <Chip key="c" label="Coach" accent={accent} strong />,
            coach.location ? <Chip key="l" label={coach.location} accent={accent} /> : null,
            coach.badge ? <Chip key="b" label={cleanCopy(coach.badge)} accent={accent} /> : null,
            coach.availability ? <AvailabilityBadge key="a" coach={coach} variant="profile" style={{ paddingVertical: 4.5 }} /> : null,
          ].filter(Boolean)}
          actions={owner ? (
            <>
              <ProfileButton label="Bookings and hours" Icon={CalendarClock} onPress={() => openInHomeStack(navigation, 'CoachTools')} style={{ flexBasis: '100%' }} />
              <ProfileButton label="Earnings" Icon={Wallet} variant="secondary" onPress={() => openInHomeStack(navigation, 'CoachStudio')} />
              <ProfileButton label="My account" Icon={UserRound} variant="secondary" onPress={() => navigation.navigate('ProfileAccount')} style={{ flexBasis: '100%' }} />
            </>
          ) : !coach.shell ? (
            <>
              {showBooking && (
                <ProfileButton
                  label="Book a session"
                  Icon={CalendarClock}
                  onPress={onBook}
                  style={{ flexBasis: '100%' }}
                />
              )}
              {follow.enabled && (
                <ProfileButton
                  label={follow.following ? 'Following' : 'Follow'}
                  Icon={Heart}
                  variant="secondary"
                  onPress={follow.toggle}
                  accessibilityLabel={follow.following ? `Unfollow ${name}` : `Follow ${name}`}
                />
              )}
              <ProfileButton
                label="Get in touch"
                Icon={MessageCircle}
                variant={showBooking ? 'secondary' : 'primary'}
                onPress={() => setEnquiryOpen(true)}
                accessibilityLabel={`Get in touch with ${name}`}
              />
              <ProfileButton label="Share" Icon={Share2} variant="secondary" onPress={onShare} accessibilityLabel={`Share ${name}`} />
            </>
          ) : null}
          tagline={coach.tagline ? cleanCopy(coach.tagline) : null}
          bio={cleanCopy(coach.bio)}
          gallery={coach.gallery}
          edit={owner ? {
            banner: () => setEditField('cover'),
            avatar: () => setEditField('avatar'),
            name: () => setEditField('name'),
            tagline: () => setEditField('tagline'),
            bio: () => setEditField('bio'),
            gallery: () => setEditField('gallery'),
          } : undefined}
        >
          {coach.shell && coach.shellMessage && (
            <ProfileSection>
              <Text style={styles.shellText}>{coach.shellMessage}</Text>
            </ProfileSection>
          )}

          {(services.length > 0 || owner) && (
            <ProfileSection title="Services">
              <Editable onPress={owner ? () => setEditField('services') : undefined} label="Edit specialities and services" empty={services.length === 0 ? 'Add what you offer' : null}>
                <View style={styles.chipWrap}>{services.map(sv => <Chip key={sv} label={cleanCopy(sv)} accent={accent} />)}</View>
              </Editable>
            </ProfileSection>
          )}

          {!!coach.quote && (
            <ProfileSection>
              <View style={[styles.quote, { borderColor: colors.border, backgroundColor: colors.surface }]}>
                <Text style={[styles.quoteText, { color: colors.textPrimary }]}>{'“'}{cleanCopy(coach.quote)}{'”'}</Text>
              </View>
            </ProfileSection>
          )}

          {sections.map(sec => (
            <ProfileSection key={sec.title} title={cleanCopy(sec.title)}>
              <Text style={[styles.body, { color: colors.textPrimary }]}>{cleanCopy(sec.body)}</Text>
            </ProfileSection>
          ))}

          {coach.package && coach.package.length > 0 && (
            <ProfileSection title="What's included">
              <View style={[pb.card, { backgroundColor: colors.surface, borderColor: colors.border }]}>
                {coach.package.map((item, i) => (
                  <View key={i} style={[pb.row, i < coach.package.length - 1 && { borderBottomWidth: StyleSheet.hairlineWidth, borderBottomColor: colors.border }]}>
                    <View style={[pb.dot, { backgroundColor: accent }]} />
                    <Text style={[pb.rowText, { color: colors.textPrimary }]}>{cleanCopy(item)}</Text>
                  </View>
                ))}
              </View>
            </ProfileSection>
          )}

          {/* Prices show on the website build only. */}
          {pricelistRows && (
            <ProfileSection title="Prices">
              <View style={[pb.card, { backgroundColor: colors.surface, borderColor: colors.border }]}>
                {pricelistRows.map((pl, i) => (
                  <View key={pl.label} style={[pb.row, i < pricelistRows.length - 1 && { borderBottomWidth: StyleSheet.hairlineWidth, borderBottomColor: colors.border }]}>
                    <Text style={[pb.rowText, { color: colors.textPrimary }]}>{pl.label}</Text>
                    <Text style={[pb.price, { color: isMoney(pl.price) ? colors.goldText : colors.textPrimary }]}>{pl.price}</Text>
                  </View>
                ))}
              </View>
              {showPricing && !!coach.pricingNote && <Text style={[styles.body, { color: colors.textSecondary, marginTop: 10 }]}>{coach.pricingNote}</Text>}
            </ProfileSection>
          )}

          {!!coach.bookingNote && (comingSoonOn || !/coming soon/i.test(coach.bookingNote)) && (
            <ProfileSection>
              <Text style={[styles.body, { color: colors.textSecondary }]}>{cleanCopy(coach.bookingNote)}</Text>
            </ProfileSection>
          )}

          {coach.crossLink && (
            <ProfileSection>
              <TouchableOpacity
                style={[styles.crossLink, { borderColor: colors.border, backgroundColor: colors.surface }]}
                activeOpacity={0.7}
                onPress={() => navigation.navigate(coach.crossLink.screen, coach.crossLink.params)}
                accessibilityRole="button"
                accessibilityLabel={cleanCopy(coach.crossLink.label)}
              >
                <Text style={{ flex: 1, fontFamily: fonts.sansMedium, fontSize: 14.5, lineHeight: 20, color: colors.textPrimary }}>{cleanCopy(coach.crossLink.label)}</Text>
                <ChevronRight size={16} color={accent} strokeWidth={2} />
              </TouchableOpacity>
            </ProfileSection>
          )}

          {!coach.shell && !owner && (
            <ProfileSection>
              {user?.id && myRating ? (
                <View style={[pb.rateRow, { backgroundColor: colors.surface, borderColor: colors.border, marginTop: 0 }]}>
                  <View style={[pb.rateIcon, { backgroundColor: accent + '22' }]}><Star size={18} color={accent} fill={accent} /></View>
                  <View style={{ flex: 1 }}><Text style={[pb.rateTitle, { color: colors.textPrimary }]}>You rated this coach {myRating} out of 5</Text></View>
                </View>
              ) : user?.id && hasEngaged === true ? (
                <TouchableOpacity style={[pb.rateRow, { backgroundColor: colors.surface, borderColor: colors.border, marginTop: 0 }]} activeOpacity={0.8} onPress={() => setRateOpen(true)} accessibilityRole="button" accessibilityLabel="Rate this coach">
                  <View style={[pb.rateIcon, { backgroundColor: accent + '22' }]}><Star size={18} color={accent} /></View>
                  <View style={{ flex: 1 }}>
                    <Text style={[pb.rateTitle, { color: colors.textPrimary }]}>Rate this coach</Text>
                    <Text style={[pb.rateSub, { color: colors.textSecondary }]}>Tell others how it went.</Text>
                  </View>
                  <ChevronRight size={18} color={colors.light} />
                </TouchableOpacity>
              ) : user?.id && hasEngaged === false ? (
                <View style={styles.rateLockedRow}>
                  <Lock size={12} color={colors.light} strokeWidth={2} />
                  <Text style={styles.rateLockedText}>You can rate {name} once you have booked or enquired with them.</Text>
                </View>
              ) : null}
            </ProfileSection>
          )}
        </BrandProfile>
        <ReportLink target={{ contentType: 'coach_profile', contentId: coachSlug(baseCoach?.id ?? 0), noun: 'coach profile' }} />
      </ScrollView>

      <EnquiryModal
        visible={enquiryOpen}
        onClose={() => setEnquiryOpen(false)}
        coach={coach}
        userId={user?.id}
        onSent={() => setHasEngaged(true)}
        navigation={navigation}
      />
      {owner && (
        <CoachInlineEdit
          field={editField}
          userId={user?.id}
          slug={coachSlug(baseCoach.id)}
          current={{
            name: override?.display_name || baseCoach.name,
            category: override?.category || baseCoach.category,
            location: override?.location || baseCoach.location,
            from: override?.from_price || baseCoach.from,
            tagline: override?.tagline || baseCoach.tagline,
            bio: override?.bio || baseCoach.bio,
            services: override?.services?.length ? override.services : (baseCoach.services || []),
            photoUrl: override?.photo_url || null,
            coverUrl: override?.hero_url || null,
            galleryUrls: override?.gallery_urls || [],
          }}
          onClose={() => setEditField(null)}
          onSaved={() => setTick(t => t + 1)}
        />
      )}
      <RateCoachModal
        visible={rateOpen}
        onClose={() => setRateOpen(false)}
        coach={coach}
        userId={user?.id}
        onRated={rating => setMyRating(rating)}
      />
    </View>
  )
}

