import { StyleSheet } from 'react-native'
import { fonts, radius, shadows, spacing } from '../../constants/theme'

export function compassScreenS(colors) {
  return StyleSheet.create({
  screen: { flex: 1, backgroundColor: colors.background },

  // Hero
  heroBlock: {
    backgroundColor: colors.chromeBg,
    paddingHorizontal: spacing.md,
    paddingBottom: spacing.xl + spacing.sm,
  },
  heroTitle: {
    fontFamily: fonts.serif, fontSize: 30, color: colors.chromeFg, lineHeight: 38, marginTop: 6, marginBottom: 10,
  },

  // Attribution
  attrRow: {
    flexDirection: 'row', alignItems: 'flex-start', gap: 8,
    marginTop: spacing.md,
    paddingTop: spacing.sm + 2,
    borderTopWidth: 1, borderTopColor: 'rgba(245,240,232,0.12)',
  },
  attrDot: {
    width: 5, height: 5, borderRadius: 99,
    backgroundColor: 'rgba(245,240,232,0.35)',
    marginTop: 5, flexShrink: 0,
  },
  attrText: {
    fontFamily: fonts.sans, fontSize: 11,
    color: 'rgba(245,240,232,0.45)', lineHeight: 16, flex: 1,
  },

  // Scroll content
  // Explicit flex:1 (not just contentContainerStyle) so the ScrollView reliably
  // fills the space below the fixed navy header on every platform — without
  // it, RN can size the ScrollView to its own content instead of the
  // available viewport, which is what let the header float over content.
  scrollView: { flex: 1 },
  scroll: {},
  content: { paddingHorizontal: spacing.md, paddingTop: spacing.lg },

  // Bundle card (page-bg, accent border, inverted from the tool cards)
  bundleCard: {
    backgroundColor: colors.background,
    borderRadius: radius.card,
    borderWidth: 2, borderColor: colors.accentBg,
    padding: 18,
    marginBottom: spacing.xl,
    ...shadows.card,
  },
  bundleTop: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', marginBottom: 14 },
  bundleIconBox: {
    width: 40, height: 40, borderRadius: radius.circle,
    backgroundColor: colors.surface,
    alignItems: 'center', justifyContent: 'center',
    borderWidth: 1.5, borderColor: 'rgba(30,58,95,0.15)',
  },
  bundlePricePill: {
    backgroundColor: colors.accentBg, borderRadius: radius.pill,
    paddingHorizontal: 12, paddingVertical: 5,
  },
  bundlePriceText: { fontFamily: fonts.sansSemiBold, fontSize: 13, color: colors.accentFg },
  bundleName: {
    fontFamily: fonts.serif, fontSize: 22, color: colors.textPrimary, marginBottom: 8,
  },
  bundleIncludes: {
    fontFamily: fonts.sans, fontSize: 12, color: colors.muted, lineHeight: 18, marginBottom: 16,
  },
  bundleCta: {
    flexDirection: 'row', alignItems: 'center',
    alignSelf: 'flex-start', gap: 4,
    backgroundColor: colors.accentBg, borderRadius: radius.button,
    paddingHorizontal: 16, paddingVertical: 10,
  },
  bundleCtaText: { fontFamily: fonts.sansSemiBold, fontSize: 13, color: colors.accentFg },

  // Sample-result link, sits between the bundle cards and the tools list
  sampleLink: {
    flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 5,
    paddingVertical: 10, marginBottom: spacing.md,
  },
  sampleLinkText: {
    fontFamily: fonts.sansSemiBold, fontSize: 12.5, color: colors.textPrimary,
    textDecorationLine: 'underline',
  },

  // Tools section header
  toolsHeader: { marginBottom: spacing.md },
  toolsEyebrow: {
    fontFamily: fonts.sansSemiBold, fontSize: 11,
    color: colors.muted, textTransform: 'uppercase', letterSpacing: 0.8, marginBottom: 4,
  },
  toolsTitle: { fontFamily: fonts.serif, fontSize: 24, color: colors.textPrimary },
  freeIntro: {
    fontFamily: fonts.sans, fontSize: 13, color: colors.muted,
    lineHeight: 19, marginTop: 6,
  },

  // Free tools list card
  freeCard: {
    backgroundColor: colors.surface,
    borderRadius: radius.card,
    ...shadows.card,
    overflow: 'hidden',
  },
  freeRow: {
    flexDirection: 'row', alignItems: 'flex-start', gap: 12,
    padding: 14,
  },
  freeIconBox: {
    width: 36, height: 36, borderRadius: radius.circle,
    backgroundColor: colors.surfaceAlt,
    alignItems: 'center', justifyContent: 'center', flexShrink: 0, marginTop: 1,
  },
  freeTopLine: {
    flexDirection: 'row', alignItems: 'center', flexWrap: 'wrap', gap: 8,
  },
  freeLabel: {
    fontFamily: fonts.sansSemiBold, fontSize: 13.5, color: colors.textPrimary,
  },
  freePill: {
    backgroundColor: 'rgba(20,90,62,0.1)', borderRadius: radius.pill,
    paddingHorizontal: 7, paddingVertical: 2,
  },
  freePillText: {
    fontFamily: fonts.sansSemiBold, fontSize: 11, color: colors.successText, letterSpacing: 0.4,
  },
  freeSub: {
    fontFamily: fonts.sans, fontSize: 12, color: colors.muted,
    lineHeight: 17, marginTop: 4,
  },
  freeDivider: {
    height: 1, backgroundColor: 'rgba(30,58,95,0.07)', marginLeft: 62,
  },

  // Individual tool card
  toolCard: {
    backgroundColor: colors.surface,
    borderRadius: radius.card,
    padding: 18,
    ...shadows.card,
  },
  toolTopRow: {
    flexDirection: 'row', alignItems: 'center', gap: 12, marginBottom: 12,
  },
  // True icon-in-a-colored-circle, matching the circle pattern used
  // elsewhere in the app (CourseConnectScreen's mentorCircle, Foundation's
  // serviceIcon) — was a rounded square (borderRadius: 10) before this pass.
  toolIconBox: {
    width: 44, height: 44, borderRadius: radius.circle,
    alignItems: 'center', justifyContent: 'center', flexShrink: 0,
  },
  toolLabel: {
    fontFamily: fonts.sansSemiBold, fontSize: 11,
    color: colors.muted, letterSpacing: 0.8,
  },
  toolHeadline: {
    fontFamily: fonts.serif, fontSize: 18, color: colors.textPrimary,
    lineHeight: 24, marginBottom: 6,
  },
  toolSub: {
    fontFamily: fonts.sans, fontSize: 13, color: colors.muted,
    lineHeight: 19, marginBottom: 14,
  },
  // Consistent raised-button treatment (shadow + letter-spacing), matching
  // the CTA styling used on Foundation's service cards.
  toolCta: {
    flexDirection: 'row', alignItems: 'center', gap: 6,
    backgroundColor: colors.accentBg, borderRadius: radius.button,
    paddingHorizontal: 14, height: 38,
    alignSelf: 'flex-end',
    ...shadows.card,
  },
  toolCtaText: { fontFamily: fonts.sansSemiBold, fontSize: 13, color: colors.accentFg, letterSpacing: 0.2 },

  // Footer note
  footerNote: {
    marginTop: spacing.xl,
    paddingTop: spacing.md,
    borderTopWidth: 1, borderTopColor: 'rgba(30,58,95,0.08)',
  },
  footerNoteText: {
    fontFamily: fonts.sans, fontSize: 11, color: colors.light,
    lineHeight: 17, textAlign: 'center',
  },
  })
}
