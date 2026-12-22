import { StyleSheet } from 'react-native'
import { PILLARS } from '../../constants/pillars'
import { fonts, radius, shadows, spacing } from '../../constants/theme'

export function elevationScreenFm(colors) {
  return StyleSheet.create({
  backdrop: { flex: 1, backgroundColor: 'rgba(15,23,42,0.5)', justifyContent: 'flex-end' },
  sheet: {
    backgroundColor: colors.surface, borderTopLeftRadius: 22, borderTopRightRadius: 22,
    padding: spacing.lg, paddingBottom: 34,
  },
  headerRow: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', marginBottom: 10 },
  title: { fontFamily: fonts.serif, fontSize: 20, color: colors.textPrimary, flex: 1, marginRight: 12 },
  sub: { fontFamily: fonts.sans, fontSize: 13, color: colors.muted, lineHeight: 19, marginBottom: 14 },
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

// ─── Group header ─────────────────────────────────────────────────────────────

export function elevationScreenStyles(colors) {
  return StyleSheet.create({
  screen: { flex: 1, backgroundColor: colors.background },

  // Integrated header + hero
  heroBlock: {
    backgroundColor: colors.chromeBg,
    paddingHorizontal: spacing.md,
    paddingBottom: spacing.md,
  },
  heroTitle: { fontFamily: fonts.serif, fontSize: 34, color: colors.chromeFg, marginTop: 6, marginBottom: 10 },
  pillarMark: { width: 44, height: 44, borderRadius: 14, alignItems: 'center', justifyContent: 'center', backgroundColor: PILLARS.elevation.color + '22', marginBottom: 2 },
  findCard: { padding: 18, borderRadius: radius.card, backgroundColor: colors.surface, borderWidth: 1, borderColor: colors.border, ...shadows.card },
  findTitle: { fontFamily: fonts.serif, fontSize: 24, color: colors.textPrimary },
  findSub: { fontFamily: fonts.sans, fontSize: 14, lineHeight: 20, color: colors.textSecondary, marginTop: 6 },
  findBtn: { alignSelf: 'flex-start', flexDirection: 'row', alignItems: 'center', gap: 8, marginTop: 14, paddingHorizontal: 18, paddingVertical: 12, borderRadius: radius.button, backgroundColor: colors.accentBg },
  findBtnText: { fontFamily: fonts.sansBold, fontSize: 15, color: colors.accentFg },
  browseTitle: { fontFamily: fonts.serif, fontSize: 24, color: colors.textPrimary, marginTop: spacing.xl, marginBottom: 12 },

  // Filter pills — single horizontal row, replacing the old 2-column tile
  // grid now that only 4 real categories remain post-merge (see FILTERS).
  serviceGridLabel: {
    fontFamily: fonts.sansSemiBold, fontSize: 11, color: colors.muted,
    textTransform: 'uppercase', letterSpacing: 0.8, marginBottom: 10,
  },
  filterPillScroll: { marginBottom: spacing.lg, marginHorizontal: -spacing.md },
  filterPillRow: { flexDirection: 'row', gap: 8, paddingHorizontal: spacing.md },
  filterPill: {
    flexDirection: 'row', alignItems: 'center', gap: 7,
    backgroundColor: colors.surface, borderRadius: radius.pill,
    paddingVertical: 10, paddingHorizontal: 15,
    borderWidth: 1.5, borderColor: 'transparent', ...shadows.card,
  },
  filterPillActive: { backgroundColor: colors.accentBg, borderColor: colors.accentBg },
  filterPillLabel: { fontFamily: fonts.sansSemiBold, fontSize: 13, color: colors.textPrimary },
  filterPillLabelActive: { color: colors.accentFg },

  // Explicit flex:1 (not just contentContainerStyle) so the ScrollView reliably
  // fills the space below the fixed navy header on every platform — without
  // it, RN can size the ScrollView to its own content instead of the
  // available viewport, which is what let the header float over content.
  scrollView: { flex: 1 },
  scroll:  {},
  content: { paddingHorizontal: spacing.md, paddingTop: spacing.sm },

  resultsCount: { fontFamily: fonts.sans, fontSize: 12, color: colors.muted, marginBottom: 4 },

  academicBanner:     { backgroundColor: 'rgba(30,58,95,0.05)', borderRadius: radius.card, padding: 14, marginTop: 14, borderWidth: 1, borderColor: 'rgba(30,58,95,0.1)', borderLeftWidth: 3, borderLeftColor: colors.accentBg },
  academicBannerTitle:{ fontFamily: fonts.sansSemiBold, fontSize: 15, color: colors.textPrimary, marginBottom: 6 },
  academicBannerSub:  { fontFamily: fonts.sans, fontSize: 13, color: colors.muted, lineHeight: 19 },

  // Group headers
  groupHeader: {
    flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between',
    backgroundColor: 'rgba(30,58,95,0.05)',
    borderRadius: 10,
    borderWidth: 1, borderColor: 'rgba(30,58,95,0.08)',
    borderLeftWidth: 3, borderLeftColor: colors.accentBg,
    paddingHorizontal: 16, paddingVertical: 12,
    marginBottom: 12, marginTop: spacing.xl,
  },
  groupLabel:      { fontFamily: fonts.sansSemiBold, fontSize: 13, color: colors.textPrimary },
  groupCountBadge: { backgroundColor: 'rgba(30,58,95,0.08)', borderRadius: 10, paddingHorizontal: 9, paddingVertical: 3 },
  groupCountText:  { fontFamily: fonts.sansMedium, fontSize: 12, color: colors.muted },

  // Coach cards — stacked-paper "catalogue" treatment: a slightly rotated
  // sheet peeks out behind the real Card, and a small "N°0X" index tab pokes
  // above it, so the list reads as a curated dossier rather than flat rows.
  cardSlot:   { position: 'relative' },
  cardSheet: {
    position: 'absolute', top: 20, left: 10, right: 10, bottom: -6,
    backgroundColor: colors.surfaceAlt, borderRadius: radius.card,
    borderWidth: 1, borderColor: 'rgba(30,58,95,0.06)',
    transform: [{ rotate: '-1.4deg' }],
  },
  cardSheetShell: { backgroundColor: 'rgba(30,58,95,0.03)', borderStyle: 'dashed' },
  indexTab: {
    position: 'absolute', top: 0, left: 18, zIndex: 1,
    backgroundColor: colors.accentBg, borderRadius: 8,
    paddingHorizontal: 10, paddingVertical: 4,
    ...shadows.card,
  },
  indexTabShell: { backgroundColor: colors.surfaceAlt, borderWidth: 1, borderColor: 'rgba(30,58,95,0.1)' },
  indexTabText: { fontFamily: fonts.sansBold, fontSize: 11, color: colors.accentFg, letterSpacing: 0.4 },

  coachGrid:  { flexDirection: 'row', flexWrap: 'wrap', justifyContent: 'space-between', rowGap: 14, marginTop: spacing.sm },
  gridSlot:   { width: '48%' },
  gridCard:   { padding: 10, marginBottom: 0, flex: 1 },
  gridAvatar: { aspectRatio: 1, borderRadius: 12, backgroundColor: colors.surfaceAlt, alignItems: 'center', justifyContent: 'center' },
  gridText:   { paddingHorizontal: 4, paddingTop: 10, paddingBottom: 4, gap: 4 },
  gridNameRow:{ flexDirection: 'row', alignItems: 'center', gap: 6, flexWrap: 'wrap' },
  gridName:   { fontFamily: fonts.serif, fontSize: 16, color: colors.textPrimary, lineHeight: 21 },
  gridCategory:{ fontFamily: fonts.sans, fontSize: 12.5, color: colors.muted, lineHeight: 17 },
  gridPrice:  { fontFamily: fonts.sansMedium, fontSize: 13, color: colors.muted, marginTop: 6 },
  coachCard:       { padding: 18, marginBottom: 0 },
  coachCardShell:  { borderWidth: 1, borderStyle: 'dashed', borderColor: 'rgba(30,58,95,0.14)' },
  coachTop:        { flexDirection: 'row', alignItems: 'flex-start' },
  coachAvatarWrap: { position: 'relative' },
  coachAvatar:     { width: 52, height: 52, borderRadius: radius.circle, backgroundColor: colors.surfaceAlt, alignItems: 'center', justifyContent: 'center', borderWidth: 1.5, borderColor: 'rgba(30,58,95,0.08)' },
  // Portrait-ratio (not square/circle) so a real headshot's natural framing
  // — closer to 3:4/4:5 than 1:1 — never gets cropped to fit a round slot.
  coachAvatarPhotoFrame: { width: 52, height: 68, borderRadius: 12, backgroundColor: colors.surfaceAlt, alignItems: 'center', justifyContent: 'center', borderWidth: 1.5, borderColor: 'rgba(30,58,95,0.08)', overflow: 'hidden' },
  coachAvatarPhoto: { width: '100%', height: '100%' },
  coachOnlineDot:  { position: 'absolute', bottom: 1, right: 1, width: 12, height: 12, borderRadius: 6, backgroundColor: colors.success, borderWidth: 2, borderColor: colors.white },

  coachName:     { fontFamily: fonts.sansSemiBold, fontSize: 15, color: colors.textPrimary },
  coachTitle:    { fontFamily: fonts.sans, fontSize: 11, color: colors.muted, lineHeight: 16, marginTop: 2 },
  coachCategory: { fontFamily: fonts.sansMedium, fontSize: 12, color: colors.textPrimary, opacity: 0.65, marginTop: 2 },
  coachLocation: { fontFamily: fonts.sans, fontSize: 11, color: colors.muted },
  // Tagline — a gold-accented pull-quote (real italic serif face) rather
  // than a plain synthetic-italic caption.
  taglineQuote:     { flexDirection: 'row', gap: 10, marginTop: 10 },
  taglineQuoteBar:  { width: 2.5, borderRadius: 2, backgroundColor: PILLARS.elevation.color },
  taglineQuoteText: { flex: 1, fontFamily: fonts.serifItalic, fontSize: 14.5, color: colors.textPrimary, lineHeight: 20 },
  coachBio:      { fontFamily: fonts.sans, fontSize: 13, color: colors.muted, lineHeight: 20, marginTop: 10 },

  mentorPill:     { backgroundColor: colors.successBg, borderRadius: radius.badge, paddingHorizontal: 8, paddingVertical: 2, marginTop: 5, alignSelf: 'flex-start' },
  mentorPillText: { fontFamily: fonts.sansSemiBold, fontSize: 11, color: colors.success, letterSpacing: 0.3, textTransform: 'uppercase' },

  photoStrip:     { borderRadius: radius.card, overflow: 'hidden', backgroundColor: colors.surfaceAlt },
  photoFrame:     { aspectRatio: 1, backgroundColor: colors.surfaceAlt, alignItems: 'center', justifyContent: 'center' },
  photoImage:     { width: '100%', height: '100%' },
  photoDots:      { flexDirection: 'row', justifyContent: 'center', gap: 6, marginTop: 8 },
  photoDot:       { width: 6, height: 6, borderRadius: 3, backgroundColor: colors.border },
  photoDotActive: { backgroundColor: colors.textPrimary, width: 16 },
  serviceMenu:    { marginTop: 12, gap: 6 },
  serviceMenuLabel: { fontFamily: fonts.sansSemiBold, fontSize: 11, color: colors.muted, textTransform: 'uppercase', letterSpacing: 0.6 },
  serviceMenuRow: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  serviceMenuDot: { width: 5, height: 5, borderRadius: 3, backgroundColor: colors.muted },
  serviceMenuText:{ flex: 1, fontFamily: fonts.sans, fontSize: 13, color: colors.textPrimary, lineHeight: 18 },
  serviceMenuMore:{ fontFamily: fonts.sans, fontSize: 12, color: colors.muted, marginTop: 2 },
  servicePills:   { flexDirection: 'row', flexWrap: 'wrap', gap: 6, marginTop: 12 },
  servicePill:    { backgroundColor: colors.surfaceAlt, borderRadius: radius.badge, paddingHorizontal: 10, paddingVertical: 4 },
  servicePillText:{ fontFamily: fonts.sans, fontSize: 11, color: colors.textPrimary },

  // Footer — row with the price on the left and the View Profile button on
  // the right. footerPrice takes flex:1 with a right margin so its text
  // (a real price, or the standard "Available on request" fallback) wraps
  // within its own column instead of running under the button on longer
  // strings; the buttons get flexShrink:0 so they never get squeezed by it.
  // This pairing is the fix for the price/button overlap bug — see the
  // comment above the footer JSX for the full explanation.
  coachFooter: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginTop: 16, paddingTop: 14, borderTopWidth: 1, borderTopColor: 'rgba(30,58,95,0.08)' },
  footerPrice: { flex: 1, marginRight: 12 },
  fromLabel:   { fontFamily: fonts.sans, fontSize: 11, color: colors.muted },
  fromPrice:   { fontFamily: fonts.sansSemiBold, fontSize: 15, color: colors.textPrimary, marginTop: 1, flexShrink: 1 },
  profileBtn:        { flexShrink: 0, backgroundColor: colors.accentBg, borderRadius: radius.button, paddingHorizontal: 16, paddingVertical: 10, flexDirection: 'row', alignItems: 'center', gap: 5 },
  profileBtnText:    { fontFamily: fonts.sansSemiBold, fontSize: 13, color: colors.accentFg },
  profileBtnMuted:   { flexShrink: 0, backgroundColor: colors.surfaceAlt, borderRadius: radius.button, paddingHorizontal: 16, paddingVertical: 10, borderWidth: 1, borderColor: 'rgba(30,58,95,0.12)' },
  profileBtnMutedText: { fontFamily: fonts.sansSemiBold, fontSize: 13, color: colors.muted },

  // Price-tile footer — coaches with a real multi-entry pricelist preview
  // the first two options side by side instead of the single "Starting
  // from" line, plus a full-width View Profile button beneath.
  priceFooter:    { marginTop: 16, paddingTop: 14, borderTopWidth: 1, borderTopColor: 'rgba(30,58,95,0.08)' },
  priceTileRow:   { flexDirection: 'row', gap: 8, marginBottom: 10 },
  priceTile:      { flex: 1, backgroundColor: colors.surfaceAlt, borderRadius: radius.button, padding: 10, borderWidth: 1, borderColor: 'rgba(30,58,95,0.08)' },
  priceTileLabel: { fontFamily: fonts.sans, fontSize: 11, color: colors.muted },
  priceTileValue: { fontFamily: fonts.sansSemiBold, fontSize: 14, color: colors.textPrimary, marginTop: 2 },
  profileBtnWide: { backgroundColor: colors.accentBg, borderRadius: radius.button, paddingVertical: 11, flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 6 },

  // Shell card
  shellBadge:     { backgroundColor: 'rgba(30,58,95,0.07)', borderRadius: 6, paddingHorizontal: 8, paddingVertical: 4 },
  shellBadgeText: { fontFamily: fonts.sansSemiBold, fontSize: 11, color: colors.muted },
  shellMessage:   { fontFamily: fonts.sans, fontSize: 13, color: colors.muted, marginTop: 12, fontStyle: 'italic' },

  primaryBtn:     { marginTop: spacing.lg },
  })
}
