/**
 * Shared partner-listing building blocks for the Lifestyle Blueprint —
 * used by both LifestyleScreen (the hub, showing a capped preview) and
 * LifestylePartnersScreen (the standalone "Explore more" browse screen),
 * so the grid, filters, and the detail sheet look and behave identically
 * wherever a partner card is tapped. Extracted out of LifestyleScreen so
 * the two screens don't duplicate this markup — same pattern the Ad Board
 * used for PostAdModal / data/adBoardAds.js when Blog and Marketplace were
 * split into their own screens.
 */
import DragSheet from '../ui/DragSheet'
import { useState, useEffect, useRef } from 'react'
import { PictureSwiper } from './PartnerPicture'
import {
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
  Linking,
  Modal,
  Pressable,
  ScrollView,
  Platform,
  useWindowDimensions,
} from 'react-native'
import Image from '../ui/Img'
import { getCardConfig } from '../../data/partnerCards'

// On iPhone and Android the offer is shown as the card label (a percentage or plain words),
// never the euro deal text. Web keeps the full deal text.
const dealLabel = p => (Platform.OS === 'web' ? p.deal : (getCardConfig(p).discountLabel || 'UBP Discount'))
import { useSafeAreaInsets } from 'react-native-safe-area-context'
import {
  ChevronRight, ChevronDown, Phone, Mail, AtSign, Link2, HelpCircle, X,
  Dumbbell, Sparkles, ShoppingBag, UtensilsCrossed, Wrench, Heart, Ticket,
} from 'lucide-react-native'
import VerifiedBadge from '../ui/VerifiedBadge'
import ProUpgradeGate from '../ui/ProUpgradeGate'
import { fonts, spacing, radius, shadows } from '../../constants/theme'
import { useTheme } from '../../context/ThemeContext'
import { COACHES } from '../../screens/ElevationScreen'
import { useAuth } from '../../context/AuthContext'
import { logPartnerEvent } from '../../lib/partnerEvents'
import { supabase } from '../../lib/supabase'
import { usePartnerContact } from '../../hooks/usePartnerContact'
import { usePartnerFollow } from '../../hooks/usePartnerFollow'

// Real verification, not a blanket claim — see VerifiedBadge's own header
// comment. partners.verified (migration 20260926091500_verified_field.sql,
// not yet applied) is the only source of truth; the static PARTNERS
// listing never sets a `verified` field itself. Fetched once as a
// partner_slug -> verified map (module-level cache, shared by every card
// instance instead of one query per card) and looked up per-partner below.
let verifiedPartnerSlugsPromise = null
function fetchVerifiedPartnerSlugs() {
  if (!verifiedPartnerSlugsPromise) {
    verifiedPartnerSlugsPromise = supabase.from('partners').select('partner_slug, verified')
      .then(({ data }) => {
        const map = {}
        ;(data || []).forEach(row => { if (row.partner_slug) map[row.partner_slug] = !!row.verified })
        return map
      })
      .catch(() => ({}))
  }
  return verifiedPartnerSlugsPromise
}

function useVerifiedPartner(partnerId) {
  const [verified, setVerified] = useState(false)
  useEffect(() => {
    let cancelled = false
    fetchVerifiedPartnerSlugs().then(map => { if (!cancelled) setVerified(!!map[partnerId]) })
    return () => { cancelled = true }
  }, [partnerId])
  return verified
}

// ─── Filter Pills ────────────────────────────────────────────────────────────
// Labels widened to actually cover everyone grouped under them: "Beauty"
// on its own reads as nail/lash/makeup only, but the group also holds every
// barber; "Services" was too vague for a group that's mostly photography,
// marketing, and design work with automotive/housing mixed in.
export const FILTERS = [
  { key: 'all',      label: 'All' },
  { key: 'fitness',  label: 'Health & Fitness' },
  { key: 'beauty',   label: 'Beauty & Grooming' },
  { key: 'fashion',  label: 'Fashion' },
  { key: 'food',     label: 'Food & Drink' },
  { key: 'services', label: 'Creative & Services' },
]

// Section grouping metadata for the "All" view — same categories as the
// filter pills, minus "All" itself, each with an icon and its own accent so
// scanning a long list reads as curated sections, not one flat pile.
export const CATEGORY_META = {
  fitness:  { label: 'Health & Fitness',   Icon: Dumbbell,        accent: '#15803D' },
  beauty:   { label: 'Beauty & Grooming',  Icon: Sparkles,        accent: '#BE185D' },
  fashion:  { label: 'Fashion',            Icon: ShoppingBag,     accent: '#1D4ED8' },
  food:     { label: 'Food & Drink',       Icon: UtensilsCrossed, accent: '#B45309' },
  services: { label: 'Creative & Services', Icon: Wrench,         accent: '#0369A1' },
}

// ─── Partner Logo / Initials Fallback ────────────────────────────────────────
// Renders the partner's logo when one is available, falling back to a coloured
// initials circle for every partner that doesn't have a logo yet.
//
// partner.logo can be:
//   null / undefined , render initials fallback (permanent for shell cards)
//   string (URL)     , remote image from Supabase Storage (partner-logos bucket)
//   number           , static require() result, if ever used for bundled assets
//
// New partners are added with logo: null and updated via the admin-only
// partner-logos Storage bucket. No logo assets should be committed to the repo.
export function PartnerLogo({ partner, size = 44 }) {
  const { colors } = useTheme()
  const styles = getPartnerStyles(colors)
  const bg       = partner.initBg
  const label    = partner.initials
  const fontSize = label.length > 2 ? 10 : 13

  if (partner.logo) {
    const source = typeof partner.logo === 'string'
      ? { uri: partner.logo }   // remote URL from Storage
      : partner.logo            // static require() (number), kept for future use
    return (
      <View style={[styles.logoCircle, { width: size, height: size, borderRadius: size / 2 }]}>
        <Image source={source} style={{ width: size, height: size }} resizeMode="contain" />
      </View>
    )
  }

  return (
    <View style={[styles.circle, { width: size, height: size, borderRadius: size / 2, backgroundColor: bg }]}>
      <Text style={[styles.circleText, { fontSize }]}>{label}</Text>
    </View>
  )
}

// ─── Partner Hero / Gallery Image ─────────────────────────────────────────────
// Aspect-ratio-aware image frame used for a partner's hero photo (grid card +
// detail sheet) and gallery thumbnails. Photos supplied by partners come in
// whatever ratio they were shot in — portrait product flat-lays, square
// lifestyle shots, landscape group photos — and must never be cropped or
// stretched to fit. Rather than force `resizeMode: 'cover'` (which crops),
// this renders a fixed-ratio box in the card's own cream surface colour and
// letterboxes the photo inside it with `resizeMode: 'contain'`, so the full
// frame — logo, face, product — is always fully visible.
//
// source follows the same shape as PartnerLogo's `partner.logo`: a string
// (remote Storage URL) or a number (static require() result).
export function PartnerHeroImage({ source, aspectRatio = 4 / 3, style, imageStyle }) {
  const { colors } = useTheme()
  const styles = getPartnerStyles(colors)
  if (!source) return null
  const resolved = typeof source === 'string' ? { uri: source } : source
  return (
    <View style={[styles.heroFrame, { aspectRatio }, style]}>
      <Image source={resolved} style={[styles.heroFrameImage, imageStyle]} resizeMode="contain" />
    </View>
  )
}

// ─── Contact Chip ─────────────────────────────────────────────────────────────
// Tapping any of these is the closest thing to a "claim this deal" action
// the app has (no in-app checkout — see PartnerDetailSheet/LifestyleFeaturedDealsScreen
// notes), so this is where a 'partner_deal_claimed' activity event is logged.
function ContactChip({ type, value, partner }) {
  const { colors } = useTheme()
  const styles = getPartnerStyles(colors)
  const { user } = useAuth()
  const handlers = {
    instagram: () => Linking.openURL(`https://instagram.com/${value}`),
    tiktok:    () => Linking.openURL(`https://www.tiktok.com/@${value}`),
    phone:     () => Linking.openURL(`tel:${value.replace(/\s/g, '')}`),
    email:     () => Linking.openURL(`mailto:${value}`),
    website:   () => Linking.openURL(value),
  }
  const labels  = { instagram: `@${value}`, tiktok: `@${value}`, phone: value, email: value, website: 'Portfolio' }
  const icons   = {
    instagram: <AtSign size={12} color={colors.accentFg} />,
    tiktok:    <AtSign size={12} color={colors.accentFg} />,
    phone:     <Phone  size={12} color={colors.accentFg} />,
    email:     <Mail   size={12} color={colors.accentFg} />,
    website:   <Link2  size={12} color={colors.accentFg} />,
  }
  if (!handlers[type]) return null
  function onPress() {
    if (partner?.id && user?.id) {
      logPartnerEvent({
        userId: user.id,
        partnerSlug: partner.id,
        type: 'partner_deal_claimed',
        title: `Claimed ${partner.brand}'s deal`,
      })
    }
    handlers[type]()
  }
  return (
    <TouchableOpacity accessibilityRole="button" style={styles.contactChip} onPress={onPress} activeOpacity={0.8}>
      {icons[type]}
      <Text style={styles.contactChipText}>{labels[type]}</Text>
    </TouchableOpacity>
  )
}

// ─── Follow Button — "Follow this partner" toggle (founder decision, Oct
// 2026 — see supabase/migrations/20261015140000_partner_follows.sql and
// 20261015140500_partner_follow_notifications.sql). Lives in
// PartnerDetailSheet only, not the grid/list cards: following is a
// deliberate action taken after actually reading the listing, not a quick
// reflex tap from a thumbnail. A user who follows a partner gets notified
// (NotificationsScreen, category 'partner_deal') the next time that
// partner's deal changes. ───────────────────────────────────────────────────
function FollowButton({ partnerId, style }) {
  const { colors } = useTheme()
  const styles = getPartnerStyles(colors)
  const { user } = useAuth()
  const { following, loading, toggle } = usePartnerFollow(partnerId, { enabled: !!partnerId })
  if (!user?.id) return null
  return (
    <TouchableOpacity
      style={[styles.followBtn, following && styles.followBtnActive, style]}
      onPress={toggle}
      disabled={loading}
      activeOpacity={0.8}
      accessibilityRole="button" accessibilityState={{ selected: !!following }}
      accessibilityLabel={following ? 'Unfollow partner' : 'Follow partner'}
    >
      <Heart
        size={13}
        color={following ? '#FFFFFF' : colors.textPrimary}
        fill={following ? '#FFFFFF' : 'transparent'}
      />
      <Text style={[styles.followBtnText, following && styles.followBtnTextActive]}>
        {following ? 'Following' : 'Follow'}
      </Text>
    </TouchableOpacity>
  )
}

// ─── Category Section Header ──────────────────────────────────────────────────
// Marks the start of a category group in the "All" view — an icon + accent
// colour matching that category's filter pill, so a long list of live
// partners reads as curated sections rather than one flat pile.
export function CategorySectionHeader({ filterKey }) {
  const { colors } = useTheme()
  const styles = getPartnerStyles(colors)
  const meta = CATEGORY_META[filterKey]
  if (!meta) return null
  return (
    <View style={styles.categoryHeader}>
      <View style={[styles.categoryHeaderIcon, { backgroundColor: `${meta.accent}1A` }]}>
        <meta.Icon size={14} color={meta.accent} strokeWidth={2} />
      </View>
      <Text style={styles.categoryHeaderText}>{meta.label}</Text>
    </View>
  )
}

// ─── Coming Soon grid card — black-and-white only (the one exception being
// the gold question-mark badge, matching the map's gold-for-live /
// grey-for-incoming language). These are confirmed partners whose full deal
// isn't published yet — now that the app has launched, the name mask that
// used to say "locked until launch" no longer makes sense, so the real
// brand name is shown; only the deal itself stays pending. Tapping still
// opens the same "Coming Soon" sheet as a map pin. ─────────────────────────
export function ComingSoonGridCard({ partner, onPress }) {
  const { colors } = useTheme()
  const styles = getPartnerStyles(colors)
  return (
    <TouchableOpacity accessibilityRole="button" style={styles.soonCard} activeOpacity={0.8} onPress={onPress}>
      <View style={styles.soonIconWrap}>
        <HelpCircle size={18} color="#FFFFFF" strokeWidth={2.4} />
      </View>
      <Text style={styles.soonBrand} numberOfLines={2}>{partner.brand}</Text>
      {!!(partner.county || partner.counties) && (
        <Text style={styles.soonLocation} numberOfLines={1}>
          {partner.county || partner.counties.join(' · ')}
        </Text>
      )}
      <Text style={styles.soonCategory} numberOfLines={1}>{partner.category}</Text>
    </TouchableOpacity>
  )
}

// ─── Partner Grid Card — compact square-ish tile for the live-partner grid.
// Coming Soon has its own compact grid card above; this is the "live" sibling,
// deliberately kept to logo + name + category + deal so a 2-up grid stays
// tidy — tapping opens the full listing in PartnerDetailSheet below rather
// than expanding in place, which would break the grid's rhythm. ─────────────
export function PartnerGridCard({ partner, onPress, highlighted }) {
  const { colors } = useTheme()
  const styles = getPartnerStyles(colors)
  const accent = CATEGORY_META[partner.filterKey]?.accent || colors.navy
  const verified = useVerifiedPartner(partner.id)

  return (
    <TouchableOpacity accessibilityRole="button"
      style={[styles.gridCard, highlighted && styles.gridCardHighlighted]}
      activeOpacity={0.8}
      onPress={onPress}
    >
      <View style={[styles.gridCardAccent, { backgroundColor: accent }]} />
      {partner.hero && (
        <PartnerHeroImage source={partner.hero} aspectRatio={1} style={styles.gridCardHero} />
      )}
      <View style={styles.gridCardTop}>
        <PartnerLogo partner={partner} size={44} />
        <VerifiedBadge verified={verified} compact />
      </View>
      <Text style={styles.gridCardName} numberOfLines={2}>{partner.brand}</Text>
      <Text style={styles.gridCardCategory} numberOfLines={2}>{partner.category}</Text>
      {partner.deal ? (
        <View style={styles.gridDealPill}>
          <Text style={styles.gridDealPillText} numberOfLines={2}>{dealLabel(partner)}</Text>
        </View>
      ) : (
        <View style={styles.gridCardSpacer} />
      )}
    </TouchableOpacity>
  )
}

// ─── Partner List Row — the compact "list" tier of Explore's collapsible
// category → list → card pattern: sits inside an expanded CategoryAccordion
// below, one row per partner, tapping it opens PartnerExpandCard (the same
// click-to-expand card used by The Collection). ─────────────────────────────
export function PartnerListRow({ partner, onPress, highlighted }) {
  const { colors } = useTheme()
  const styles = getPartnerStyles(colors)
  return (
    <TouchableOpacity accessibilityRole="button"
      style={[styles.listRow, highlighted && styles.listRowHighlighted]}
      activeOpacity={0.7}
      onPress={onPress}
    >
      <PartnerLogo partner={partner} size={40} />
      <View style={{ flex: 1, marginLeft: 12 }}>
        <Text style={styles.listRowName} numberOfLines={1}>{partner.brand}</Text>
        <Text style={styles.listRowCategory} numberOfLines={1}>{partner.category}</Text>
      </View>
      {partner.deal ? (
        <View style={styles.listRowDealPill}>
          <Text style={styles.listRowDealText} numberOfLines={1}>{dealLabel(partner)}</Text>
        </View>
      ) : null}
      <ChevronRight size={16} color={colors.light} />
    </TouchableOpacity>
  )
}

// ─── Category Accordion — one collapsible section of Explore: tapping the
// header expands/collapses the category, revealing its PartnerListRows below.
// Categories with no live partners render nothing, same defensive pattern
// FEATURED_DEALS uses elsewhere in Lifestyle. ────────────────────────────────
export function CategoryAccordion({ filterKey, items, expanded, onToggle, onPressPartner, highlightId }) {
  const { colors } = useTheme()
  const styles = getPartnerStyles(colors)
  const meta = CATEGORY_META[filterKey]
  if (!meta || items.length === 0) return null
  return (
    <View style={styles.accordionSection}>
      <TouchableOpacity
        style={styles.accordionHeader}
        activeOpacity={0.7}
        onPress={onToggle}
        accessibilityRole="button"
        accessibilityState={{ expanded }}
      >
        <View style={[styles.categoryHeaderIcon, { backgroundColor: `${meta.accent}1A` }]}>
          <meta.Icon size={14} color={meta.accent} strokeWidth={2} />
        </View>
        <Text style={styles.accordionHeaderText}>{meta.label}</Text>
        <Text style={styles.accordionCount}>{items.length}</Text>
        <View style={{ transform: [{ rotate: expanded ? '180deg' : '0deg' }] }}>
          <ChevronDown size={16} color={colors.muted} />
        </View>
      </TouchableOpacity>
      {expanded && (
        <View style={styles.accordionList}>
          {items.map(p => (
            <PartnerListRow
              key={p.id}
              partner={p}
              highlighted={p.id === highlightId}
              onPress={() => onPressPartner(p.id)}
            />
          ))}
        </View>
      )}
    </View>
  )
}

// ─── Partner Expand Card — the click-to-expand card interaction shared by
// The Collection and Explore's list rows: tapping a partner opens this
// (same modal/bottom-sheet scaffold as PartnerDetailSheet below, just with
// lighter content) showing the partner's uncropped photo, brand name, and
// social handle — nothing else, so it reads as a quick peek rather than the
// full listing. `onViewFull`, when passed, adds a CTA into the full
// PartnerDetailSheet for pricing/services/contact — the same one destination
// every partner listing in the app already ends at. ─────────────────────────
export function PartnerExpandCard({ partner, visible, onClose, onViewFull }) {
  const { colors } = useTheme()
  const styles = getPartnerStyles(colors)
  const insets = useSafeAreaInsets()
  // Fetches the real handle from the backend (see hooks/usePartnerContact.js)
  // instead of reading it out of the static partner object — only while
  // this quick-peek card is actually open, and only for a partner that has
  // something on file (`hasContact`, a non-sensitive flag — see
  // data/lifestylePartners.js's own header comment). A Pro-gated partner
  // just shows no social row here rather than an upsell card — "View full
  // listing" below is where that real prompt lives.
  const { contact } = usePartnerContact(partner?.id, { enabled: visible && !!partner?.hasContact })
  if (!partner) return null

  const social = contact?.instagramHandle
    ? { type: 'instagram', handle: contact.instagramHandle }
    : contact?.tiktokHandle
      ? { type: 'tiktok', handle: contact.tiktokHandle }
      : null

  return (
    <Modal visible={visible} transparent animationType="fade" onRequestClose={onClose}>
      <Pressable accessibilityRole="button" accessibilityLabel="Close" style={styles.detailBackdrop} onPress={onClose}>
        <DragSheet onClose={onClose}
          style={[styles.expandSheet, { paddingBottom: insets.bottom + 20 }]}
        >
          <View style={styles.detailHandle} />
          <TouchableOpacity hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}
            style={styles.detailCloseBtn}
            onPress={onClose}
            activeOpacity={0.7}
            accessibilityRole="button"
            accessibilityLabel="Close"
          >
            <X size={16} color={colors.muted} />
          </TouchableOpacity>

          {partner.hero ? (
            <PartnerHeroImage source={partner.hero} aspectRatio={4 / 3} style={styles.expandHero} />
          ) : (
            <View style={[styles.expandHero, styles.expandNoPhoto]}>
              <PartnerLogo partner={partner} size={64} />
            </View>
          )}

          <Text style={styles.expandBrandName}>{partner.brand}</Text>

          {social && (
            <TouchableOpacity accessibilityRole="button"
              style={styles.expandSocialRow}
              activeOpacity={0.7}
              onPress={() => Linking.openURL(
                social.type === 'instagram'
                  ? `https://instagram.com/${social.handle}`
                  : `https://www.tiktok.com/@${social.handle}`,
              )}
            >
              <AtSign size={13} color={colors.textSecondary} />
              <Text style={styles.expandSocialText}>@{social.handle}</Text>
            </TouchableOpacity>
          )}

          {onViewFull && (
            <TouchableOpacity accessibilityRole="button"
              style={styles.expandViewFullBtn}
              activeOpacity={0.8}
              onPress={() => { onClose(); onViewFull(partner.id) }}
            >
              <Text style={styles.expandViewFullText}>View full listing</Text>
              <ChevronRight size={14} color={colors.textPrimary} />
            </TouchableOpacity>
          )}
        </DragSheet>
      </Pressable>
    </Modal>
  )
}

// ─── Partner Detail Sheet — the full listing (credentials, description,
// services, pricing, how-to-start, hours, contact, cross-link), opened from
// tapping a grid card, from either the Lifestyle hub's preview grid or the
// standalone LifestylePartnersScreen's full grid. Everything PartnerCard
// used to reveal inline now lives here, unchanged in content — only the
// presentation moved from an in-place accordion to a bottom sheet, so the
// grid above it can stay a real grid. ───────────────────────────────────────
export function PartnerDetailSheet({ partner, visible, onClose, navigation, onShowCode }) {
  const { colors } = useTheme()
  const styles = getPartnerStyles(colors)
  // Bottom safe-area inset (home indicator on iOS, gesture bar on Android) —
  // this sheet is anchored flush to the bottom of the screen (backdrop is
  // justifyContent: 'flex-end'), and previously had no bottom padding of
  // its own beyond a fixed 28px on the inner ScrollView's content. On a
  // device with a tall inset that isn't enough clearance: the sheet's own
  // last ~20-30px (and on a short listing, real content sitting there —
  // contact chips, the cross-link card) sits under the home
  // indicator/gesture bar, reading as "cut off" or "too low" — exactly the
  // reported symptom. Feeding insets.bottom into the sheet's own bottom
  // padding (not just the inner ScrollView's) fixes it regardless of how
  // much content there is.
  const insets = useSafeAreaInsets()
  // A *definite* height, not just a maxHeight cap, is required here:
  // with only maxHeight, this sheet's own height resolves from its
  // non-scrolling children (hero + name + deal pill) via CSS/Yoga's
  // auto-height sizing, which does NOT reserve any space for the
  // flexGrow:1 ScrollView below — that child's flexBasis:0 contributes
  // zero to the parent's own size, so it ends up with an actual 0px
  // render height (confirmed via computed-style inspection), silently
  // dropping About/Gallery/contact with no visible scroll affordance at
  // all. Giving the sheet a real, definite height (not a cap) removes
  // that ambiguity — the flexGrow child then always has real, non-zero
  // leftover space to grow into and scroll within.
  const { height: winHeight } = useWindowDimensions()
  const { user } = useAuth()
  // Log a 'partner_deal_viewed' event once per time the sheet actually opens
  // for a given partner — this is the full listing (deal, pricing, contact),
  // the closest the app has to "viewing the deal". Guarded by a ref so it
  // fires once per open, not on every re-render while visible.
  const loggedForRef = useRef(null)
  useEffect(() => {
    if (!visible || !partner?.id) {
      if (!visible) loggedForRef.current = null
      return
    }
    if (loggedForRef.current === partner.id) return
    loggedForRef.current = partner.id
    if (user?.id) {
      logPartnerEvent({
        userId: user.id,
        partnerSlug: partner.id,
        type: 'partner_deal_viewed',
        title: `Viewed ${partner.brand}'s deal`,
      })
    }
  }, [visible, partner?.id, user?.id])

  const verified = useVerifiedPartner(partner?.id)
  // Real contact info (email/phone/Instagram/TikTok/website) is fetched
  // from the backend only while this sheet is open, never read off the
  // static partner object — see data/lifestylePartners.js's header comment
  // and hooks/usePartnerContact.js. `requiresPro` comes back true instead
  // of an error when the backend withheld it pending an active Pro
  // subscription (get_lifestyle_partner_contact() in
  // supabase/migrations/20261012181500_lifestyle_partner_contact_details.sql),
  // in which case we show the shared ProUpgradeGate card instead of the
  // contact chips below.
  const { contact, requiresPro } = usePartnerContact(partner?.id, { enabled: visible && !!partner?.hasContact })
  if (!partner) return null
  const accent = CATEGORY_META[partner.filterKey]?.accent || colors.navy

  return (
    <Modal visible={visible} transparent animationType="fade" onRequestClose={onClose}>
      <Pressable accessibilityRole="button" accessibilityLabel="Close" style={styles.detailBackdrop} onPress={onClose}>
        <DragSheet onClose={onClose}
          style={[styles.detailSheet, { height: Math.round(winHeight * 0.92), paddingBottom: insets.bottom + 12 }]}
        >
          <TouchableOpacity hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}
            style={styles.detailCloseBtn}
            onPress={onClose}
            activeOpacity={0.7}
            accessibilityRole="button"
            accessibilityLabel="Close"
          >
            <X size={16} color={colors.muted} />
          </TouchableOpacity>

          <PictureSwiper partner={partner} height={190} style={styles.detailHero} />

          <View style={styles.detailHeaderRow}>
            <PartnerLogo partner={partner} size={52} />
            <View style={{ flex: 1 }}>
              <Text style={styles.detailBrandName}>{partner.brand}</Text>
              <View style={{ flexDirection: 'row', alignItems: 'center', gap: 6, flexWrap: 'wrap', marginTop: 3 }}>
                <Text style={styles.categoryLabel}>{partner.category}</Text>
                <VerifiedBadge verified={verified} compact />
              </View>
            </View>
            <FollowButton partnerId={partner.id} />
          </View>

          {partner.deal && (
            <View style={styles.dealCard}>
              <Text style={styles.dealCardLabel}>LOCAL DEAL</Text>
              <Text style={styles.dealCardText}>{dealLabel(partner)}</Text>
            </View>
          )}

          {/* flexBasis: 0 (not plain flex: 1, whose basis defaults to
              'auto'), inside a maxHeight-only parent, a flex:1 child's
              auto basis can size to its own content instead of the
              remaining sheet space on native Yoga, so everything below
              the deal pill (About, Gallery, contact) silently never
              rendered/scrolled into view on a real device. */}
          <View style={{ flexGrow: 1, flexShrink: 1, flexBasis: 0, minHeight: 0, marginTop: 10 }}>
            <ScrollView style={styles.detailScroll} contentContainerStyle={styles.detailScrollContent} showsVerticalScrollIndicator={false}>
              {partner.pricelist && Platform.OS === 'web' && (
                <>
                  <Text style={[styles.expandLabel, { marginTop: 16 }]}>PRICING</Text>
                  <View style={styles.priceTable}>
                    {partner.pricelist.map((row, i) => (
                      <View
                        key={i}
                        style={[
                          styles.priceRow,
                          i < partner.pricelist.length - 1 && styles.priceRowBorder,
                        ]}
                      >
                        <Text style={[styles.priceRowLabel, row.soldOut && styles.priceRowLabelSoldOut]}>
                          {row.label}
                        </Text>
                        {row.soldOut ? (
                          <View style={styles.soldOutPill}>
                            <Text style={styles.soldOutPillText}>Sold Out</Text>
                          </View>
                        ) : (
                          <Text style={styles.priceRowValue}>{row.price}</Text>
                        )}
                      </View>
                    ))}
                  </View>
                </>
              )}

              {partner.pricingNote && (
                <Text style={styles.pricingNote}>{partner.pricingNote}</Text>
              )}

              {partner.howToStart && (
                <>
                  <Text style={[styles.expandLabel, { marginTop: 16 }]}>HOW TO START</Text>
                  <Text style={styles.expandBody}>{partner.howToStart}</Text>
                </>
              )}

              {partner.credentials && (
                <Text style={styles.credentialsText}>{partner.credentials}</Text>
              )}

              <View style={styles.expandDivider} />

              {partner.description && (
                <>
                  <Text style={styles.expandLabel}>ABOUT</Text>
                  <Text style={styles.expandBody}>{partner.description}</Text>
                </>
              )}

              {partner.services && (
                <View style={styles.servicePills}>
                  {partner.services.map(s => (
                    <View key={s} style={styles.servicePill}>
                      <Text style={styles.servicePillText}>{s}</Text>
                    </View>
                  ))}
                </View>
              )}

              {partner.hours && (
                <Text style={styles.hoursText}>{partner.hours}</Text>
              )}

              {partner.hasContact && requiresPro && (
                <ProUpgradeGate
                  variant="inline"
                  title="Contact details are a Pro feature"
                  message={`Pro unlocks the contact details needed to claim ${partner.brand}'s deal. Mental Health & Wellbeing partners stay free for everyone.`}
                  style={{ marginTop: 16, marginHorizontal: 0 }}
                />
              )}

              {contact && (
                <View style={styles.contactRow}>
                  {contact.instagramHandle && (
                    <ContactChip type="instagram" value={contact.instagramHandle} partner={partner} />
                  )}
                  {contact.tiktokHandle && (
                    <ContactChip type="tiktok" value={contact.tiktokHandle} partner={partner} />
                  )}
                  {contact.phone && (
                    <ContactChip type="phone" value={contact.phone} partner={partner} />
                  )}
                  {contact.email && (
                    <ContactChip type="email" value={contact.email} partner={partner} />
                  )}
                  {contact.websiteUrl && (
                    <ContactChip type="website" value={contact.websiteUrl} partner={partner} />
                  )}
                </View>
              )}

              {partner.crossLink && (
                <TouchableOpacity accessibilityRole="button"
                  style={styles.crossLinkCard}
                  activeOpacity={0.7}
                  onPress={() => {
                    const coach = COACHES.find(c => c.id === partner.crossLink.coachId)
                    if (coach) {
                      onClose()
                      navigation.navigate('CoachProfile', { coach })
                    }
                  }}
                >
                  <Text style={styles.crossLinkText}>{partner.crossLink.label}</Text>
                  <ChevronRight size={14} color={colors.purple} strokeWidth={2} />
                </TouchableOpacity>
              )}
            </ScrollView>
          </View>
          {partner.deal && onShowCode && (
            <TouchableOpacity
              style={styles.showCodeBar}
              activeOpacity={0.8}
              onPress={() => { onClose(); onShowCode(partner.id) }}
              accessibilityRole="button"
              accessibilityLabel="Show code"
            >
              <Ticket size={18} color={colors.accentFg} />
              <Text style={styles.showCodeBarText}>Show code</Text>
            </TouchableOpacity>
          )}
        </DragSheet>
      </Pressable>
    </Modal>
  )
}

// ─── Styles shared by every piece above, plus the grid/filter layout markup
// both LifestyleScreen and LifestylePartnersScreen render directly. ─────────
export function getPartnerStyles(colors) {
  return StyleSheet.create({
  // Filter pills
  filterScroll:  { marginHorizontal: -spacing.md, marginBottom: spacing.md },
  filterContent: { paddingHorizontal: spacing.md, gap: 8, flexDirection: 'row' },
  filterPill: {
    paddingHorizontal: 14, paddingVertical: 7,
    borderRadius: radius.pill,
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.border,
  },
  filterPillActive: {
    backgroundColor: colors.accentBg,
    borderColor: colors.accentBg,
  },
  filterPillText:       { fontFamily: fonts.sansMedium, fontSize: 13, color: colors.muted },
  filterPillTextActive: { color: colors.accentFg },

  // Category section headers (shown in the "All" view)
  categoryHeader: { flexDirection: 'row', alignItems: 'center', gap: 8, marginBottom: 10 },
  categoryHeaderIcon: {
    width: 26, height: 26, borderRadius: 8,
    alignItems: 'center', justifyContent: 'center',
  },
  categoryHeaderText: {
    fontFamily: fonts.sansBold, fontSize: 12, color: colors.textPrimary,
    textTransform: 'uppercase', letterSpacing: 0.6,
  },

  emptyText: { fontFamily: fonts.sans, fontSize: 14, color: colors.muted, textAlign: 'center', paddingVertical: 24 },

  // Partner grid — 2-up square-ish tiles. gap handles the column/row spacing;
  // each tile is a touch target that opens the full listing in a sheet.
  partnerGrid: {
    flexDirection: 'row', flexWrap: 'wrap', gap: 10,
  },
  gridCard: {
    width: '48%',
    backgroundColor: colors.surface,
    borderRadius: radius.card,
    overflow: 'hidden',
    paddingHorizontal: 12, paddingBottom: 12,
    ...shadows.card,
  },
  gridCardHighlighted: {
    borderWidth: 1.5, borderColor: colors.accentBg,
  },
  gridCardAccent: { height: 4, marginHorizontal: -12, marginBottom: 10 },
  // Hero thumbnail bleeds edge-to-edge under the accent bar, above the
  // logo/name block — same cream letterbox treatment as the detail sheet's
  // larger hero, just square to keep the 2-up grid tidy.
  gridCardHero: { marginHorizontal: -12, marginBottom: 10, borderRadius: 0 },
  gridCardTop: {
    flexDirection: 'row', alignItems: 'flex-start', justifyContent: 'space-between', gap: 6,
  },
  gridCardName: {
    fontFamily: fonts.serif, fontSize: 15, color: colors.textPrimary,
    marginTop: 10, lineHeight: 19,
  },
  gridCardCategory: {
    fontFamily: fonts.sans, fontSize: 11.5, color: colors.muted,
    marginTop: 3, lineHeight: 15,
  },
  gridDealPill: {
    alignSelf: 'flex-start', marginTop: 8,
    backgroundColor: 'rgba(20,90,62,0.1)', borderRadius: radius.badge,
    paddingHorizontal: 8, paddingVertical: 3,
  },
  gridDealPillText: { fontFamily: fonts.sansSemiBold, fontSize: 11, color: colors.successText, lineHeight: 14 },
  // Reserves the same vertical rhythm a deal pill would take up, so a
  // no-deal card doesn't read as visually "cut short" against its neighbours.
  gridCardSpacer: { height: 4, marginTop: 8 },

  // Aspect-ratio-aware hero/gallery frame — see PartnerHeroImage above.
  // Cream letterbox background (matches the card/sheet surface) so a photo
  // that doesn't natively match the frame's ratio pillar/letterboxes onto a
  // colour that reads as intentional, not empty space.
  heroFrame: {
    width: '100%',
    backgroundColor: colors.surfaceAlt,
    borderRadius: radius.card,
    overflow: 'hidden',
    alignItems: 'center',
    justifyContent: 'center',
  },
  heroFrameImage: { width: '100%', height: '100%' },

  circle: {
    alignItems: 'center',
    justifyContent: 'center',
    flexShrink: 0,
  },
  // Logo variant: white bg with subtle border, image fills the frame
  logoCircle: {
    alignItems: 'center',
    justifyContent: 'center',
    flexShrink: 0,
    backgroundColor: colors.white,
    borderWidth: 1,
    borderColor: 'rgba(30,58,95,0.1)',
    overflow: 'hidden',
  },
  circleText: { fontFamily: fonts.sansBold, color: '#FFFFFF', letterSpacing: 0.3 },

  categoryLabel: { fontFamily: fonts.sans, fontSize: 12, color: colors.muted, marginTop: 3 },
  dealPill: {
    alignSelf: 'flex-start', marginTop: 7,
    backgroundColor: 'rgba(20,90,62,0.1)', borderRadius: radius.badge,
    paddingHorizontal: 9, paddingVertical: 3,
  },
  dealPillText: { fontFamily: fonts.sansSemiBold, fontSize: 11.5, color: colors.successText },

  // Follow toggle — PartnerDetailSheet's header row, next to the brand name.
  followBtn: {
    flexDirection: 'row', alignItems: 'center', gap: 5,
    paddingHorizontal: 11, paddingVertical: 7, borderRadius: radius.pill,
    borderWidth: 1, borderColor: colors.border, backgroundColor: colors.surfaceAlt,
  },
  followBtnActive: { backgroundColor: '#DB2777', borderColor: '#DB2777' },
  followBtnText: { fontFamily: fonts.sansSemiBold, fontSize: 12, color: colors.textPrimary },
  followBtnTextActive: { color: '#FFFFFF' },

  // "Show code" CTA — sits next to the deal pill, opens RedemptionCodeSheet.
  showCodeBtn: {
    flexDirection: 'row', alignItems: 'center', gap: 5, marginTop: 7,
    paddingHorizontal: 10, paddingVertical: 4, borderRadius: radius.badge,
    backgroundColor: colors.chromeBg,
  },
  showCodeBtnText: { fontFamily: fonts.sansSemiBold, fontSize: 11, color: colors.chromeFg },

  // Coming Soon grid — compact, two-up
  soonHeaderRow: { flexDirection: 'row', alignItems: 'center', gap: 6, marginBottom: 10 },
  soonHeaderText: {
    fontFamily: fonts.sansBold, fontSize: 12, color: colors.muted,
    textTransform: 'uppercase', letterSpacing: 0.6,
  },
  soonGrid: { flexDirection: 'row', flexWrap: 'wrap', gap: 10 },
  // Black-and-white only — the gold icon badge is the one deliberate
  // exception (matches the map's gold = live / grey = incoming language).
  soonCard: {
    width: '47%',
    backgroundColor: colors.surface, borderRadius: radius.card,
    borderWidth: 1, borderColor: colors.textPrimary,
    padding: 12, ...shadows.card,
  },
  soonIconWrap: {
    width: 32, height: 32, borderRadius: 16,
    backgroundColor: '#1E3A5F',
    alignItems: 'center', justifyContent: 'center',
  },
  soonBrand:    { fontFamily: fonts.sansSemiBold, fontSize: 13, color: colors.textPrimary, marginTop: 10, lineHeight: 17, letterSpacing: 1 },
  soonLocation: { fontFamily: fonts.sans, fontSize: 11, color: colors.textPrimary, marginTop: 4 },
  soonCategory: { fontFamily: fonts.sans, fontSize: 11, color: colors.textSecondary, marginTop: 2 },

  // Partner List Row — Explore's collapsible category → list → card pattern
  listRow: {
    flexDirection: 'row', alignItems: 'center',
    backgroundColor: colors.surface, borderRadius: radius.button,
    paddingHorizontal: 12, paddingVertical: 10, marginBottom: 8,
    borderWidth: 1, borderColor: colors.border,
  },
  listRowHighlighted: { borderColor: colors.accentBg, borderWidth: 1.5 },
  listRowName:     { fontFamily: fonts.serif, fontSize: 14.5, color: colors.textPrimary },
  listRowCategory: { fontFamily: fonts.sans, fontSize: 11.5, color: colors.muted, marginTop: 2 },
  listRowDealPill: {
    backgroundColor: 'rgba(20,90,62,0.1)', borderRadius: radius.badge,
    paddingHorizontal: 8, paddingVertical: 3, marginRight: 8, maxWidth: 100,
  },
  listRowDealText: { fontFamily: fonts.sansSemiBold, fontSize: 11, color: colors.successText },

  // Category Accordion — collapsible section wrapping a category's list rows
  accordionSection: { marginBottom: 10 },
  accordionHeader: {
    flexDirection: 'row', alignItems: 'center', gap: 10,
    backgroundColor: colors.surface, borderRadius: radius.button,
    borderWidth: 1, borderColor: colors.border,
    paddingHorizontal: 12, paddingVertical: 12, marginBottom: 8,
  },
  accordionHeaderText: {
    flex: 1, fontFamily: fonts.sansBold, fontSize: 13, color: colors.textPrimary,
    textTransform: 'uppercase', letterSpacing: 0.5,
  },
  accordionCount: { fontFamily: fonts.sansSemiBold, fontSize: 12, color: colors.muted },
  accordionList: { paddingLeft: 2 },

  // Partner Expand Card — click-to-expand quick peek (photo + brand + social),
  // same modal scaffold as the Partner Detail Sheet below, lighter content.
  expandSheet: {
    backgroundColor: colors.surface,
    borderTopLeftRadius: radius.card + 4,
    borderTopRightRadius: radius.card + 4,
    paddingHorizontal: 18,
    paddingTop: 12,
  },
  expandHero: { marginTop: 6, marginBottom: 16 },
  expandNoPhoto: {
    aspectRatio: 4 / 3, backgroundColor: colors.surfaceAlt, borderRadius: radius.card,
    alignItems: 'center', justifyContent: 'center',
  },
  expandBrandName: {
    fontFamily: fonts.serif, fontSize: 24, color: colors.textPrimary, textAlign: 'center',
  },
  expandSocialRow: {
    flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 5,
    marginTop: 10,
  },
  expandSocialText: { fontFamily: fonts.sansMedium, fontSize: 14, color: colors.textSecondary },
  expandViewFullBtn: {
    flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 6,
    marginTop: 20, paddingVertical: 12, borderRadius: radius.button,
    borderWidth: 1, borderColor: colors.border, backgroundColor: colors.surfaceAlt,
  },
  expandViewFullText: { fontFamily: fonts.sansSemiBold, fontSize: 13, color: colors.textPrimary },

  // Partner Detail Sheet — full listing, opened from a grid card tap.
  detailBackdrop: {
    flex: 1, backgroundColor: 'rgba(0,0,0,0.45)', justifyContent: 'flex-end',
  },
  detailSheet: {
    overflow: "hidden",
    backgroundColor: colors.surface,
    borderTopLeftRadius: radius.card + 4,
    borderTopRightRadius: radius.card + 4,
    paddingHorizontal: 18,
    paddingTop: 12,
    // maxHeight set inline per-render from useWindowDimensions — see
    // PartnerDetailSheet above for why a plain percentage here isn't safe.
  },
  detailHandle: {
    width: 40, height: 4, borderRadius: 2,
    backgroundColor: 'rgba(30,58,95,0.15)', alignSelf: 'center', marginBottom: 14,
  },
  detailCloseBtn: {
    position: 'absolute', top: 14, right: 14, zIndex: 1,
    width: 28, height: 28, borderRadius: 14,
    backgroundColor: colors.surfaceAlt, alignItems: 'center', justifyContent: 'center',
  },
  // Detail sheet hero — inset (not edge-bled) so its own rounded corners sit
  // cleanly inside the sheet's padding, above the logo/name row.
  detailHero: { marginBottom: 14, marginHorizontal: -18, marginTop: -12 },
  dealCard: {
    marginTop: 14, padding: 14, borderRadius: radius.card,
    backgroundColor: colors.background, borderWidth: 1, borderColor: colors.border,
  },
  dealCardLabel: { fontFamily: fonts.sansSemiBold, fontSize: 11, letterSpacing: 1, color: colors.textSecondary },
  dealCardText: { fontFamily: fonts.serif, fontSize: 22, lineHeight: 28, color: colors.goldText, marginTop: 4 },
  showCodeBar: {
    flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 10,
    height: 54, borderRadius: radius.button, backgroundColor: colors.accentBg, marginTop: 10,
  },
  showCodeBarText: { fontFamily: fonts.sansBold, fontSize: 16, color: colors.accentFg },
  detailHeaderRow: { flexDirection: 'row', alignItems: 'center', gap: 12, paddingRight: 34 },
  detailBrandName: { fontFamily: fonts.serif, fontSize: 19, color: colors.textPrimary },
  detailAccentLine: { height: 3, borderRadius: 2, marginTop: 14 },
  // Explicit flex:1 (not just contentContainerStyle) so this ScrollView reliably
  // clips to the sheet's maxHeight instead of growing past it — same fix as
  // every screen-root ScrollView elsewhere in the app.
  detailScroll: { flexGrow: 1, flexShrink: 1, flexBasis: 0, minHeight: 0 },
  detailScrollContent: { paddingBottom: 28 },

  // Expanded detail content (inside the Partner Detail Sheet)
  expandDivider: { height: 1, backgroundColor: colors.border, marginBottom: 14, marginTop: 2 },
  expandLabel:   { fontFamily: fonts.sansSemiBold, fontSize: 11, color: colors.muted, letterSpacing: 0.8, marginBottom: 6 },
  expandBody:    { fontFamily: fonts.sans, fontSize: 13, color: colors.textPrimary, lineHeight: 20 },

  credentialsText: {
    fontFamily: fonts.sans, fontSize: 12, color: colors.muted,
    lineHeight: 18, marginTop: 12, marginBottom: 4,
  },

  // Gallery — horizontal scroller of letterboxed thumbnails, portrait ratio
  // (most partner photos supplied are portrait product/lifestyle shots).
  galleryRow: { flexDirection: 'row', gap: 8 },
  galleryThumb: { width: 110 },

  servicePills: { flexDirection: 'row', flexWrap: 'wrap', gap: 6, marginTop: 10 },
  servicePill: {
    backgroundColor: colors.surfaceAlt, borderRadius: radius.badge,
    paddingHorizontal: 10, paddingVertical: 4,
  },
  servicePillText: { fontFamily: fonts.sans, fontSize: 11, color: colors.textPrimary },

  // Pricing table
  priceTable: {
    backgroundColor: colors.surfaceAlt,
    borderRadius: radius.button,
    overflow: 'hidden',
  },
  priceRow: {
    flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center',
    paddingHorizontal: 14, paddingVertical: 10,
  },
  priceRowBorder: {
    borderBottomWidth: 1,
    borderBottomColor: 'rgba(30,58,95,0.07)',
  },
  priceRowLabel: { fontFamily: fonts.sans, fontSize: 13, color: colors.textPrimary, flex: 1, marginRight: 8 },
  priceRowValue: { fontFamily: fonts.sansSemiBold, fontSize: 13, color: colors.textPrimary },
  priceRowLabelSoldOut: { color: colors.light, textDecorationLine: 'line-through' },
  soldOutPill: {
    backgroundColor: 'rgba(220,38,38,0.1)', borderRadius: radius.badge,
    paddingHorizontal: 8, paddingVertical: 3,
  },
  soldOutPillText: { fontFamily: fonts.sansSemiBold, fontSize: 11, color: colors.destructive },

  pricingNote: {
    fontFamily: fonts.sans, fontSize: 11, color: colors.muted,
    fontStyle: 'italic', marginTop: 8, lineHeight: 16,
  },

  hoursText: {
    fontFamily: fonts.sans, fontSize: 12, color: colors.muted,
    marginTop: 8,
  },

  contactRow: { flexDirection: 'row', flexWrap: 'wrap', gap: 8, marginTop: 16 },
  contactChip: {
    flexDirection: 'row', alignItems: 'center', gap: 5,
    backgroundColor: colors.accentBg, borderRadius: radius.pill,
    paddingHorizontal: 12, paddingVertical: 7,
  },
  contactChipText: { fontFamily: fonts.sansMedium, fontSize: 12, color: colors.accentFg },

  // Cross-link (partner ↔ coach profile)
  crossLinkCard: {
    flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: 10,
    backgroundColor: colors.purpleBg, borderRadius: 8, padding: 14,
    borderWidth: 1, borderColor: '#DDD6FE', marginTop: 16,
  },
  crossLinkText: { fontFamily: fonts.sansMedium, fontSize: 13, color: colors.purple, lineHeight: 19, flex: 1 },
  })
}
