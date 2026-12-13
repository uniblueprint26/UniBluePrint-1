import { StyleSheet } from 'react-native'
import { fonts, spacing, radius } from '../../constants/theme'
import { SCREEN_W } from './weeklyData'

export function weeklyStyles(colors) {
  return StyleSheet.create({
  screen: { flex: 1, backgroundColor: colors.background },

  topBar: {
    backgroundColor: colors.chromeBg, paddingHorizontal: spacing.md, paddingTop: 6, paddingBottom: 6,
    flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: 10,
  },
  backBtn: { flexDirection: 'row', alignItems: 'center', gap: 3, flexShrink: 0, minHeight: 44, paddingRight: 6 },
  backBtnText: { fontFamily: fonts.sansMedium, fontSize: 14, color: colors.chromeFg },
  topBarPageNum: { fontFamily: fonts.sansMedium, fontSize: 12, color: 'rgba(245,240,232,0.5)', fontVariant: ['tabular-nums'] },
  menuBtn: { width: 44, height: 44, alignItems: 'center', justifyContent: 'center' },
  postBtn: { flexDirection: 'row', alignItems: 'center', gap: 6, backgroundColor: colors.chromeFg, borderRadius: radius.pill, paddingHorizontal: 14, minHeight: 44 },
  previewBanner: { backgroundColor: colors.surfaceAlt, borderBottomWidth: 1, borderBottomColor: colors.border, paddingHorizontal: spacing.md, paddingVertical: 8 },
  previewBannerText: { fontFamily: fonts.sansMedium, fontSize: 12.5, color: colors.textPrimary, textAlign: 'center' },
  postBtnText: { fontFamily: fonts.sansSemiBold, fontSize: 12.5, color: colors.chromeBg },

  page: { width: SCREEN_W, flex: 1 },
  spine: { position: 'absolute', left: 0, top: 0, bottom: 0, width: 10 },
  pageInner: { flex: 1, backgroundColor: colors.background, paddingHorizontal: spacing.lg, paddingTop: spacing.xl, paddingBottom: spacing.xl },
  pageKicker: { fontFamily: fonts.sansSemiBold, fontSize: 11, color: colors.muted, letterSpacing: 1, textTransform: 'uppercase' },
  pageKickerLight: { fontFamily: fonts.sansSemiBold, fontSize: 11, color: 'rgba(245,240,232,0.6)', letterSpacing: 1, textTransform: 'uppercase', marginTop: 14 },
  pageHeading: { fontFamily: fonts.serif, fontSize: 25, color: colors.textPrimary, marginTop: 8, lineHeight: 32 },
  bodyText: { fontFamily: fonts.sans, fontSize: 14, color: colors.muted, marginTop: 12, lineHeight: 22 },
  emptyNote: { fontFamily: fonts.sans, fontSize: 13, color: colors.light, fontStyle: 'italic', marginTop: 14 },
  needHelpLabel: { fontFamily: fonts.sansSemiBold, fontSize: 13, color: colors.textPrimary, marginBottom: 10 },

  // Cover / closing
  coverPage: { alignItems: 'flex-start', paddingLeft: 52, paddingRight: 28 },
  coverBadge: { backgroundColor: 'rgba(245,240,232,0.12)', borderWidth: 1, borderColor: 'rgba(245,240,232,0.25)', borderRadius: radius.pill, paddingHorizontal: 12, paddingVertical: 5 },
  coverBadgeText: { fontFamily: fonts.sansSemiBold, fontSize: 11, color: 'rgba(245,240,232,0.75)', letterSpacing: 1 },
  coverRule: { width: 40, height: 2, borderRadius: 1, backgroundColor: 'rgba(245,240,232,0.35)', marginTop: 18 },
  coverTitle: { fontFamily: fonts.serif, fontSize: 42, color: colors.chromeFg, marginTop: 16, lineHeight: 48 },
  coverSub: { fontFamily: fonts.sans, fontSize: 14, color: 'rgba(245,240,232,0.6)', marginTop: 14, lineHeight: 21, maxWidth: '86%' },
  coverSpineBand: { position: 'absolute', left: 0, top: 0, bottom: 0, width: 26, backgroundColor: 'rgba(0,0,0,0.22)', justifyContent: 'space-evenly', alignItems: 'center' },
  coverStitch: { width: 1.5, height: 46, backgroundColor: 'rgba(245,240,232,0.28)' },
  coverFrame: { position: 'absolute', left: 38, right: 14, top: 14, bottom: 14, borderWidth: 1, borderColor: 'rgba(245,240,232,0.22)', borderRadius: 6 },
  coverOpenBtn: { flexDirection: 'row', alignItems: 'center', gap: 6, backgroundColor: '#F5F0E8', borderRadius: 24, height: 46, paddingLeft: 20, paddingRight: 14, alignSelf: 'flex-start', marginBottom: 14 },
  coverOpenText: { fontFamily: fonts.sansSemiBold, fontSize: 14.5, color: '#1E3A5F' },
  coverSwipeHint: { flexDirection: 'row', alignItems: 'center', gap: 5 },
  coverSwipeText: { fontFamily: fonts.sansMedium, fontSize: 12, color: 'rgba(245,240,232,0.6)' },
  backCoverText: { fontFamily: fonts.sans, fontSize: 14, color: 'rgba(245,240,232,0.65)', marginTop: 14, lineHeight: 22, textAlign: 'center' },
  closingBig: { fontFamily: fonts.serif, fontSize: 28, color: colors.chromeFg, marginTop: 14 },

  // TOC
  tocSheet: { flex: 1, marginTop: 20, backgroundColor: colors.surface, borderRadius: 14, borderWidth: 1, borderColor: colors.border, paddingHorizontal: 16 },
  tocRow: { flexDirection: 'row', alignItems: 'center', gap: 10, paddingVertical: 14 },
  tocRowBorder: { borderTopWidth: StyleSheet.hairlineWidth, borderTopColor: colors.border },
  tocDot: { width: 8, height: 8, borderRadius: 4, marginLeft: -4 },
  tocNum: { fontFamily: fonts.serif, fontSize: 15, color: colors.textSecondary, width: 24 },
  tocLabel: { fontFamily: fonts.serif, fontSize: 17, color: colors.textPrimary, flexShrink: 1 },
  tocLeader: { flex: 1, borderBottomWidth: 1, borderStyle: 'dotted', borderBottomColor: colors.border, marginTop: 6 },
  tocPageNum: { fontFamily: fonts.serif, fontSize: 16, color: colors.textPrimary, minWidth: 22, textAlign: 'right' },
  tocHint: { fontFamily: fonts.sans, fontSize: 12, color: colors.light, marginTop: 18, lineHeight: 17, fontStyle: 'italic' },

  // Deals
  dealRow: { flexDirection: 'row', alignItems: 'center', gap: 10, paddingVertical: 12, borderBottomWidth: 1, borderBottomColor: 'rgba(30,58,95,0.06)' },
  dealBrand: { fontFamily: fonts.sansSemiBold, fontSize: 11, color: colors.muted, textTransform: 'uppercase', letterSpacing: 0.5 },
  dealTitle: { fontFamily: fonts.sansSemiBold, fontSize: 14.5, color: colors.textPrimary, marginTop: 2 },
  dealLogo: { width: 44, height: 44, borderRadius: 12, backgroundColor: '#FFFFFF', alignItems: 'center', justifyContent: 'center', overflow: 'hidden', flexShrink: 0 },
  dealLogoImg: { width: 38, height: 38 },
  dealMono: { fontFamily: fonts.sansBold, fontSize: 14, color: '#FFFFFF' },
  dealCodeRow: { flexDirection: 'row', alignItems: 'center', gap: 8, marginTop: 8, flexWrap: 'wrap' },
  dealCode: { fontFamily: fonts.sansSemiBold, fontSize: 12.5, color: colors.textPrimary, backgroundColor: colors.surfaceAlt, paddingHorizontal: 10, paddingVertical: 6, borderRadius: 8, overflow: 'hidden' },
  dealCopy: { backgroundColor: colors.accentBg, borderRadius: 14, paddingHorizontal: 12, paddingVertical: 6 },
  dealCopyText: { fontFamily: fonts.sansSemiBold, fontSize: 12, color: colors.accentFg },
  dealDesc: { fontFamily: fonts.sans, fontSize: 12.5, color: colors.muted, marginTop: 3, lineHeight: 17 },
  dealPercentBadge: { backgroundColor: colors.surfaceAlt, borderRadius: radius.badge, paddingHorizontal: 10, paddingVertical: 5, flexShrink: 0 },
  dealPercentText: { fontFamily: fonts.sansBold, fontSize: 13, color: colors.textPrimary },

  // Coach spotlight
  coachAvatarRing: { width: 60, height: 60, borderRadius: 30, backgroundColor: 'rgba(30,58,95,0.06)', alignItems: 'center', justifyContent: 'center', marginTop: 14 },
  coachName: { fontFamily: fonts.serif, fontSize: 22, color: colors.textPrimary, marginTop: 12 },
  coachTitle: { fontFamily: fonts.sans, fontSize: 12.5, color: colors.muted, marginTop: 2 },
  coachExpertise: { fontFamily: fonts.sansSemiBold, fontSize: 12, color: colors.textPrimary, marginTop: 8 },
  coachBio: { fontFamily: fonts.sans, fontSize: 13.5, color: colors.muted, lineHeight: 21 },

  // CTA pill (reused across many pages)
  adRightCta: {
    flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 6,
    backgroundColor: colors.accentBg, borderRadius: radius.button, paddingVertical: 13, marginTop: 4,
  },
  adRightCtaText: { fontFamily: fonts.sansSemiBold, fontSize: 13.5, color: colors.accentFg },
  secondaryCta: {
    flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 6,
    borderWidth: 1.5, borderColor: 'rgba(30,58,95,0.15)', borderRadius: radius.button, paddingVertical: 12, marginTop: 12,
  },
  secondaryCtaText: { fontFamily: fonts.sansSemiBold, fontSize: 13, color: colors.textPrimary },

  // Events
  eventHighlightCard: {
    backgroundColor: '#B45309', borderRadius: radius.card,
    paddingHorizontal: 16, paddingVertical: 14, marginTop: 16,
  },
  eventHighlightKicker: { fontFamily: fonts.sansSemiBold, fontSize: 11, color: 'rgba(245,240,232,0.75)', letterSpacing: 1, textTransform: 'uppercase' },
  // eventHighlightCard's own bg is a fixed brand-orange hex (unrelated to
  // the navy/cream dark-mode swap, like its kicker/sub siblings right above
  // and below which already use fixed rgba(245,240,232,…) literals) — the
  // literal colors.cream here happens to equal that same fixed value in
  // both palettes, so it's left as-is rather than swapped to a token whose
  // *role* (chrome/accent surface text) this card isn't.
  eventHighlightTitle: { fontFamily: fonts.serif, fontSize: 17, color: colors.cream, marginTop: 6, lineHeight: 22 },
  eventHighlightSub: { fontFamily: fonts.sans, fontSize: 12, color: 'rgba(245,240,232,0.75)', marginTop: 4 },
  eventRow: { paddingVertical: 12, borderBottomWidth: 1, borderBottomColor: 'rgba(30,58,95,0.06)' },
  eventInstitution: { fontFamily: fonts.sansSemiBold, fontSize: 11, color: '#B45309', textTransform: 'uppercase', letterSpacing: 0.5 },
  eventTitle: { fontFamily: fonts.sansSemiBold, fontSize: 14, color: colors.textPrimary, marginTop: 3 },
  eventMetaRow: { flexDirection: 'row', gap: 6, marginTop: 3 },
  eventMeta: { fontFamily: fonts.sans, fontSize: 12, color: colors.muted },
  cityLabel: { fontFamily: fonts.sansSemiBold, fontSize: 13, color: colors.textPrimary, marginBottom: 4 },
  cityEvent: { fontFamily: fonts.sans, fontSize: 12.5, color: colors.muted, marginBottom: 3, lineHeight: 18 },

  // Student spotlight
  storyCard: { paddingVertical: 12, borderBottomWidth: 1, borderBottomColor: 'rgba(30,58,95,0.06)' },
  storyName: { fontFamily: fonts.sansSemiBold, fontSize: 14, color: colors.textPrimary },
  storyHeadline: { fontFamily: fonts.sans, fontSize: 13, color: colors.muted, marginTop: 2 },
  storyTeaser: { fontFamily: fonts.sans, fontSize: 12, color: colors.light, marginTop: 4, lineHeight: 17 },
  storyQuote: { fontFamily: fonts.serif, fontSize: 20, color: colors.textPrimary, marginTop: 20, lineHeight: 28, fontStyle: 'italic' },
  storyByline: { fontFamily: fonts.sansSemiBold, fontSize: 13, color: colors.muted, marginTop: 10 },

  // Quotes (coach board)
  quoteCard: { paddingVertical: 14, borderBottomWidth: 1, borderBottomColor: 'rgba(30,58,95,0.06)' },
  quoteRole: { fontFamily: fonts.sansSemiBold, fontSize: 11, color: colors.muted, letterSpacing: 0.6 },
  quoteText: { fontFamily: fonts.serif, fontSize: 16, color: colors.textPrimary, marginTop: 4, lineHeight: 22 },
  quoteName: { fontFamily: fonts.sans, fontSize: 12, color: colors.light, marginTop: 4 },

  // Ad Board list
  adBoardRow: { flexDirection: 'row', alignItems: 'center', gap: 12, paddingVertical: 10, borderBottomWidth: 1, borderBottomColor: 'rgba(30,58,95,0.06)' },
  adBoardIcon: { width: 36, height: 36, borderRadius: 9, alignItems: 'center', justifyContent: 'center', flexShrink: 0 },

  // Blog
  blogCard: { paddingVertical: 14, borderBottomWidth: 1, borderBottomColor: 'rgba(30,58,95,0.06)' },
  categoryPill: { alignSelf: 'flex-start', backgroundColor: colors.accentBg, borderRadius: radius.badge, paddingHorizontal: 8, paddingVertical: 4 },
  categoryPillText: { fontFamily: fonts.sansSemiBold, fontSize: 11, color: colors.accentFg, letterSpacing: 0.3 },
  blogTitle: { fontFamily: fonts.serif, fontSize: 16, color: colors.textPrimary, marginTop: 8, lineHeight: 21 },
  blogMetaRow: { flexDirection: 'row', alignItems: 'center', gap: 6, marginTop: 8 },
  blogMetaText: { fontFamily: fonts.sans, fontSize: 11.5, color: colors.light },
  metaDivider: { width: 3, height: 3, borderRadius: 1.5, backgroundColor: colors.light },

  // Bullets (UBP board / week ahead)
  bulletDot: { width: 6, height: 6, borderRadius: 3, backgroundColor: colors.textPrimary, marginTop: 7, flexShrink: 0 },
  bulletText: { fontFamily: fonts.sans, fontSize: 14, color: colors.muted, flex: 1, lineHeight: 21 },
  sectionDivider: { height: 1, backgroundColor: 'rgba(30,58,95,0.08)', marginVertical: 24 },

  // Post/upsell gradient pages
  postPage: { backgroundColor: colors.chromeBg, alignItems: 'center' },
  postPageTitle: { fontFamily: fonts.serif, fontSize: 24, color: colors.chromeFg, marginTop: 10, textAlign: 'center', lineHeight: 30 },
  postPageBody: { fontFamily: fonts.sans, fontSize: 13.5, color: 'rgba(245,240,232,0.75)', textAlign: 'center', lineHeight: 20, maxWidth: '90%' },
  postPageCta: { backgroundColor: colors.chromeFg, borderRadius: radius.pill, paddingHorizontal: 20, paddingVertical: 13, marginTop: 18 },
  postPageCtaText: { fontFamily: fonts.sansSemiBold, fontSize: 14, color: colors.chromeBg },

  // Pager controls
  pagerControls: { flexDirection: 'row', alignItems: 'center', gap: 12, paddingHorizontal: spacing.md, paddingTop: 12, backgroundColor: colors.background, borderTopWidth: 1, borderTopColor: 'rgba(30,58,95,0.08)' },
  pagerBtn: { width: 44, height: 44, borderRadius: 22, backgroundColor: colors.surface, alignItems: 'center', justifyContent: 'center', flexShrink: 0 },
  pagerTrack: { flex: 1, height: 4, borderRadius: 2, backgroundColor: 'rgba(30,58,95,0.1)', overflow: 'hidden' },
  pagerFill: { height: 4, borderRadius: 2, backgroundColor: colors.accentBg },
  })
}

