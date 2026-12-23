import { StyleSheet } from 'react-native'
import { fonts, radius, shadows, spacing } from '../../constants/theme'

export function coachProfileM(colors) {
  return StyleSheet.create({
  backdrop: { flex: 1, backgroundColor: 'rgba(15,23,42,0.5)', justifyContent: 'flex-end' },
  sheet: {
    backgroundColor: colors.surface, borderTopLeftRadius: 22, borderTopRightRadius: 22,
    padding: spacing.lg, paddingBottom: 34,
  },
  headerRow: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', marginBottom: 10 },
  title: { fontFamily: fonts.serif, fontSize: 20, color: colors.textPrimary, flex: 1, marginRight: 12 },
  sub: { fontFamily: fonts.sans, fontSize: 13, color: colors.muted, lineHeight: 19, marginBottom: 14 },
  starRow: { flexDirection: 'row', gap: 10, justifyContent: 'center', marginBottom: 18 },
  input: {
    backgroundColor: colors.surfaceAlt, borderRadius: radius.card,
    borderWidth: 1, borderColor: 'rgba(30,58,95,0.1)',
    padding: 14, minHeight: 100,
    fontFamily: fonts.sans, fontSize: 14, color: colors.textPrimary,
    marginBottom: 12,
  },
  error: { fontFamily: fonts.sans, fontSize: 12, color: colors.destructive, marginBottom: 10 },
  sentText: { fontFamily: fonts.sans, fontSize: 14, color: colors.textPrimary, lineHeight: 21, marginBottom: 20 },
  doneBtn: { backgroundColor: colors.accentBg, borderRadius: radius.button, paddingVertical: 14, alignItems: 'center' },
  doneBtnText: { fontFamily: fonts.sansSemiBold, fontSize: 14, color: colors.accentFg },
  })
}

export const pb = StyleSheet.create({
  card: { borderRadius: radius.card, borderWidth: 1, paddingHorizontal: 16 },
  row: { flexDirection: 'row', alignItems: 'center', gap: 12, paddingVertical: 15 },
  rowText: { flex: 1, fontFamily: fonts.sans, fontSize: 15, lineHeight: 21 },
  dot: { width: 7, height: 7, borderRadius: 4 },
  price: { fontFamily: fonts.sansBold, fontSize: 15 },
  rateRow: { flexDirection: 'row', alignItems: 'center', gap: 14, marginTop: 16, padding: 14, borderRadius: radius.card, borderWidth: 1 },
  rateIcon: { width: 40, height: 40, borderRadius: 12, alignItems: 'center', justifyContent: 'center' },
  rateTitle: { fontFamily: fonts.sansSemiBold, fontSize: 15 },
  rateSub: { fontFamily: fonts.sans, fontSize: 13, marginTop: 2 },
})

export function coachProfileStyles(colors) {
  return StyleSheet.create({
  screen: { flex: 1, backgroundColor: colors.background },
  chipWrap: { flexDirection: 'row', flexWrap: 'wrap', gap: 6 },
  body: { fontFamily: fonts.sans, fontSize: 15, lineHeight: 23 },
  quote: { borderWidth: 1, borderRadius: radius.card, padding: 16 },
  crossLink: { flexDirection: 'row', alignItems: 'center', gap: 10, minHeight: 52, borderWidth: 1, borderRadius: radius.card, paddingHorizontal: 14, paddingVertical: 10 },
  // Explicit flex:1 (not just contentContainerStyle) so the ScrollView
  // reliably fills the space below the fixed navy header on native — without
  // it RN can size the ScrollView to its own content instead of the
  // available viewport, which is what let content sit under the header /
  // CTA buttons end up unreachable on a real phone (invisible on web).
  scrollView: { flex: 1 },
  scroll: {},

  // Header
  header: {
    backgroundColor: colors.chromeBg,
    paddingHorizontal: spacing.md,
    paddingBottom: 36,
    alignItems: 'center',
  },
  backBtn: {
    flexDirection: 'row', alignItems: 'center', gap: 4,
    alignSelf: 'flex-start', marginBottom: 24,
  },
  backBtnText: { fontFamily: fonts.sansMedium, fontSize: 14, color: colors.chromeFg },

  // Double-ring frosted glass avatar — outer ring picked up in brand gold
  // (rather than plain cream) for a warmer, more premium feel befitting a
  // paid coach's profile, matching the gold accents used elsewhere below.
  avatarOuter: {
    width: 116, height: 116, borderRadius: 58,
    backgroundColor: 'rgba(245,240,232,0.08)',
    borderWidth: 2, borderColor: 'rgba(245,240,232,0.45)',
    alignItems: 'center', justifyContent: 'center',
    shadowColor: '#000',
    shadowOpacity: 0.25,
    shadowRadius: 24,
    shadowOffset: { width: 0, height: 0 },
    elevation: 0,
  },
  avatarInner: {
    width: 86, height: 86, borderRadius: 43,
    backgroundColor: 'rgba(245,240,232,0.07)',
    borderWidth: 1, borderColor: 'rgba(245,240,232,0.13)',
    alignItems: 'center', justifyContent: 'center',
    overflow: 'hidden',
  },
  headerName:  { fontFamily: fonts.serif, fontSize: 26, color: colors.chromeFg, textAlign: 'center', lineHeight: 32, marginTop: 16 },
  headerTitle: { fontFamily: fonts.sans, fontSize: 13, color: 'rgba(245,240,232,0.72)', textAlign: 'center', lineHeight: 19, marginTop: 4 },

  // maxWidth + centered wrapping text: a longer enquiry-style price string
  // (e.g. "Online coaching — pricing on enquiry") previously stretched this
  // pill into a near-full-width banner instead of the compact centered
  // capsule every other coach gets — the actual layout bug behind the "off"
  // placement reported on longer-text profiles. Capping the width and
  // letting it wrap keeps every coach's price pill the same proportioned
  // shape regardless of how long their pricing text happens to be.
  priceChip: {
    alignSelf: 'center',
    alignItems: 'center',
    maxWidth: '78%',
    backgroundColor: colors.accentBg,
    borderRadius: radius.pill,
    borderWidth: 1, borderColor: 'rgba(201,162,75,0.5)',
    paddingHorizontal: 18, paddingVertical: 9,
    marginBottom: 10,
  },
  priceChipLabel: { fontFamily: fonts.sans, fontSize: 11, color: 'rgba(245,240,232,0.6)', textTransform: 'uppercase', letterSpacing: 0.6, marginBottom: 1 },
  priceChipText:  { fontFamily: fonts.sansSemiBold, fontSize: 13, color: colors.accentFg, textAlign: 'center' },

  // Identity
  identityBlock: {
    paddingHorizontal: spacing.md,
    paddingTop: spacing.xl, paddingBottom: spacing.lg,
    alignItems: 'center',
  },
  coachName:     { fontFamily: fonts.serif, fontSize: 30, color: colors.textPrimary, textAlign: 'center', lineHeight: 36, marginBottom: 6 },
  coachTitle:    { fontFamily: fonts.sans, fontSize: 13, color: colors.muted, textAlign: 'center', lineHeight: 19, marginBottom: 4 },
  // Category as a soft pill rather than plain text — small hierarchy lift
  // consistent with the badge/tagline treatment elsewhere on the page.
  categoryPill:     { backgroundColor: 'rgba(30,58,95,0.06)', borderRadius: radius.pill, paddingHorizontal: 12, paddingVertical: 5, marginBottom: 8 },
  categoryPillText: { fontFamily: fonts.sansMedium, fontSize: 12, color: colors.textPrimary, opacity: 0.75 },
  locationRow:   { flexDirection: 'row', alignItems: 'center', gap: 4 },
  locationText:  { fontFamily: fonts.sans, fontSize: 13, color: colors.muted },

  // Mentor badge
  mentorBadge:     { backgroundColor: colors.successBg, borderRadius: radius.pill, paddingHorizontal: 12, paddingVertical: 5, marginTop: 10 },
  mentorBadgeText: { fontFamily: fonts.sansSemiBold, fontSize: 11, color: colors.success, letterSpacing: 0.4, textTransform: 'uppercase' },

  // Tagline — gold left accent (rather than a plain tinted box) for a
  // warmer, more premium editorial feel.
  taglineBlock: {
    marginHorizontal: spacing.md, marginBottom: spacing.lg,
    backgroundColor: colors.surface,
    borderRadius: 10,
    borderLeftWidth: 3, borderLeftColor: colors.textSecondary,
    ...shadows.card,
    padding: 18, alignItems: 'center',
  },
  taglineText: {
    fontFamily: fonts.serif, fontSize: 17, color: colors.textPrimary,
    textAlign: 'center', lineHeight: 26, fontStyle: 'italic',
  },

  // Shell
  shellBlock: {
    backgroundColor: colors.surface, borderRadius: radius.card,
    padding: 24, alignItems: 'center', ...shadows.card,
  },
  shellText: { fontFamily: fonts.sans, fontSize: 14, color: colors.muted, textAlign: 'center', lineHeight: 22 },

  // Generic section
  section: { paddingHorizontal: spacing.md, marginBottom: spacing.xl },
  sectionLabel: {
    fontFamily: fonts.sansSemiBold, fontSize: 11,
    color: colors.muted, textTransform: 'uppercase',
    letterSpacing: 0.8, marginBottom: 12,
  },
  bioText: { fontFamily: fonts.sans, fontSize: 14, color: colors.textPrimary, lineHeight: 23 },

  // Photo gallery — a fixed 4:5 aspect-ratio frame (close to the natural
  // ratio of the supplied studio portraits) with resizeMode 'contain', so
  // the full photo always shows regardless of its exact source ratio;
  // any letterboxing is filled by the cream frame background rather than
  // cropping the subject.
  galleryScroller: {
    borderRadius: radius.card, overflow: 'hidden',
    backgroundColor: colors.surfaceAlt, ...shadows.card,
  },
  galleryFrame: {
    aspectRatio: 4 / 5, backgroundColor: colors.surfaceAlt,
    alignItems: 'center', justifyContent: 'center',
  },
  galleryImage: { width: '100%', height: '100%' },
  galleryDots: { flexDirection: 'row', justifyContent: 'center', gap: 6, marginTop: 10 },
  galleryDot: { width: 6, height: 6, borderRadius: 3, backgroundColor: 'rgba(30,58,95,0.18)' },
  galleryDotActive: { backgroundColor: colors.textPrimary, width: 16 },

  // Quote
  quoteBlock: {
    backgroundColor: colors.surface,
    borderLeftWidth: 3, borderLeftColor: colors.textSecondary,
    borderRadius: 6, padding: 18, ...shadows.card,
  },
  quoteText: { fontFamily: fonts.serif, fontSize: 15, color: colors.textPrimary, lineHeight: 24, fontStyle: 'italic' },

  // Services
  servicePills:    { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  servicePill:     { backgroundColor: colors.surface, borderRadius: radius.pill, paddingHorizontal: 14, paddingVertical: 8, borderWidth: 1, borderColor: 'rgba(30,58,95,0.10)', ...shadows.card },
  servicePillText: { fontFamily: fonts.sansMedium, fontSize: 13, color: colors.textPrimary },

  // Pricing
  pricelistCard:    { backgroundColor: colors.surface, borderRadius: radius.card, overflow: 'hidden', ...shadows.card },
  pricelistRow:     { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', paddingHorizontal: 18, paddingVertical: 16 },
  pricelistDivider: { borderBottomWidth: 1, borderBottomColor: 'rgba(30,58,95,0.06)' },
  pricelistLabel:   { fontFamily: fonts.sans, fontSize: 14, color: colors.textPrimary, flex: 1, marginRight: 12 },
  pricelistPrice:   { fontFamily: fonts.serif, fontSize: 18, color: colors.goldDeep },

  // Notes
  noteCard:    { backgroundColor: colors.noticeBg, borderRadius: 8, padding: 14, borderWidth: 1, borderColor: colors.noticeBorder, marginTop: 12 },
  noteText:    { fontFamily: fonts.sans, fontSize: 13, color: colors.warningText, lineHeight: 20 },
  bookingCard: { backgroundColor: colors.infoTint, borderRadius: 8, padding: 14, borderWidth: 1, borderColor: 'rgba(30,58,95,0.12)' },
  bookingText: { fontFamily: fonts.sans, fontSize: 13, color: colors.navy, lineHeight: 20 },

  // Cross-link (coach ↔ partner listing)
  crossLinkCard: {
    flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: 10,
    backgroundColor: colors.purpleBg, borderRadius: 8, padding: 14,
    borderWidth: 1, borderColor: '#DDD6FE',
  },
  crossLinkText: { fontFamily: fonts.sansMedium, fontSize: 13, color: colors.purple, lineHeight: 19, flex: 1 },

  // Package
  packageCard: { backgroundColor: colors.successBg, borderRadius: radius.card, padding: 18, gap: 10 },
  packageRow:  { flexDirection: 'row', alignItems: 'flex-start', gap: 10 },
  packageDot:  { width: 6, height: 6, borderRadius: 3, backgroundColor: colors.success, marginTop: 7, flexShrink: 0 },
  packageText: { fontFamily: fonts.sans, fontSize: 14, color: colors.successText, lineHeight: 21, flex: 1 },

  // Contact
  contactList: { backgroundColor: colors.surface, borderRadius: radius.card, overflow: 'hidden', ...shadows.card },
  contactRow: {
    flexDirection: 'row', alignItems: 'center', gap: 14,
    paddingHorizontal: 16, paddingVertical: 14,
    borderBottomWidth: 1, borderBottomColor: 'rgba(30,58,95,0.06)',
  },
  contactIcon:     { width: 38, height: 38, borderRadius: 10, backgroundColor: colors.surfaceAlt, alignItems: 'center', justifyContent: 'center', flexShrink: 0 },
  contactPlatform: { fontFamily: fonts.sans, fontSize: 11, color: colors.muted, marginBottom: 2 },
  contactHandle:   { fontFamily: fonts.sansSemiBold, fontSize: 14, color: colors.textPrimary },

  // CTA
  ctaBtn: { marginHorizontal: spacing.md },
  ctaSecondaryBtn: {
    height: 48, borderRadius: radius.button, marginHorizontal: spacing.md,
    borderWidth: 1, borderColor: 'rgba(30,58,95,0.15)',
    alignItems: 'center', justifyContent: 'center',
  },
  ctaSecondaryBtnText: { fontFamily: fonts.sansMedium, fontSize: 13, color: colors.textPrimary },
  ratedBanner: {
    flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 6,
    height: 48, borderRadius: radius.button, marginHorizontal: spacing.md,
    backgroundColor: 'rgba(245,158,11,0.08)',
  },
  ratedBannerText: { fontFamily: fonts.sansMedium, fontSize: 13, color: colors.textPrimary },
  rateLockedRow: {
    flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 6,
    marginHorizontal: spacing.md, paddingVertical: 6,
  },
  rateLockedText: { fontFamily: fonts.sans, fontSize: 11, color: colors.light, textAlign: 'center', flexShrink: 1 },
  avatarImg: { width: 86, height: 86, borderRadius: 43 },

  // Pricing & booking blur-lock (free users)
  lockWrap: { position: 'relative', borderRadius: 14, overflow: 'hidden' },
  lockContent: { opacity: 0.9 },
  lockOverlay: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: 'rgba(245,240,232,0.55)',
    alignItems: 'center', justifyContent: 'center',
    paddingHorizontal: 20, paddingVertical: 24,
  },
  lockIconCircle: {
    width: 44, height: 44, borderRadius: 22, backgroundColor: colors.navy,
    alignItems: 'center', justifyContent: 'center', marginBottom: 12,
    shadowColor: colors.navy, shadowOpacity: 0.25, shadowRadius: 16, shadowOffset: { width: 0, height: 4 }, elevation: 4,
  },
  lockTitle: { fontFamily: fonts.serif, fontSize: 17, color: colors.navy, marginBottom: 4, textAlign: 'center' },
  lockBody: {
    fontFamily: fonts.sans, fontSize: 12, color: colors.navy, opacity: 0.75,
    textAlign: 'center', lineHeight: 17, marginBottom: 16, maxWidth: 260,
  },
  lockCta: { backgroundColor: '#C9A24B', borderRadius: 22, paddingHorizontal: 26, paddingVertical: 12 },
  lockCtaText: { fontFamily: fonts.sansSemiBold, fontSize: 13.5, color: colors.navy },
  })
}
