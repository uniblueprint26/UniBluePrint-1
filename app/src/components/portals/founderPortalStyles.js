import { StyleSheet } from 'react-native'
import { fonts, radius, spacing } from '../../constants/theme'

export function founderPortalPm(colors) {
  return StyleSheet.create({
  backdrop: { flex: 1, backgroundColor: 'rgba(15,23,42,0.5)', alignItems: 'center', justifyContent: 'center', padding: spacing.lg },
  sheet: { backgroundColor: colors.surface, borderRadius: radius.card, padding: spacing.lg, width: '100%', maxWidth: 360 },
  headerRow: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', marginBottom: 6 },
  title: { fontFamily: fonts.serif, fontSize: 18, color: colors.textPrimary, flex: 1, marginRight: 12 },
  sub: { fontFamily: fonts.sans, fontSize: 12, color: colors.muted, lineHeight: 17, marginBottom: 16 },
  errorBox: {
    backgroundColor: 'rgba(220,38,38,0.08)', borderRadius: radius.button,
    padding: 14, flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: 12,
  },
  errorText: { flex: 1, fontFamily: fonts.sans, fontSize: 13, color: colors.destructive, lineHeight: 18 },
  retryBtn: { paddingHorizontal: 12, paddingVertical: 6, borderRadius: radius.pill, backgroundColor: 'rgba(220,38,38,0.1)' },
  retryBtnText: { fontFamily: fonts.sansSemiBold, fontSize: 12, color: colors.destructive },
  })
}

export function founderPortalStyles(colors) {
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
  rolePill: { backgroundColor: colors.surface, borderRadius: radius.pill, paddingHorizontal: 12, paddingVertical: 7, borderWidth: 1, borderColor: 'rgba(30,58,95,0.1)' },
  rolePillText: { fontFamily: fonts.sansMedium, fontSize: 12, color: colors.textPrimary, textTransform: 'capitalize' },
  emptyText: { fontFamily: fonts.sans, fontSize: 12, color: colors.muted, fontStyle: 'italic' },

  queueCard: {},
  lookupHint: { fontFamily: fonts.sans, fontSize: 12, color: colors.muted, lineHeight: 17, marginBottom: 10 },
  lookupRow: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  lookupInput: {
    flex: 1, backgroundColor: 'rgba(30,58,95,0.04)', borderRadius: radius.button,
    borderWidth: 1, borderColor: 'rgba(30,58,95,0.1)',
    paddingHorizontal: 14, paddingVertical: 10,
    fontFamily: fonts.sans, fontSize: 13, color: colors.textPrimary,
  },
  lookupBtn: {
    width: 40, height: 40, borderRadius: radius.button,
    backgroundColor: colors.accentBg, alignItems: 'center', justifyContent: 'center',
  },
  queueRow: { flexDirection: 'row', marginBottom: 14 },
  urgencyRow: { flexDirection: 'row', alignItems: 'center', gap: 6, paddingTop: 12, borderTopWidth: 1, borderTopColor: 'rgba(30,58,95,0.08)' },
  urgencyDot: { width: 8, height: 8, borderRadius: 4 },
  urgencyText: { fontFamily: fonts.sans, fontSize: 12, color: colors.muted, marginRight: 8 },

  complianceCard: { alignItems: 'center', paddingVertical: 20 },
  complianceValue: { fontFamily: fonts.serif, fontSize: 32, color: colors.textPrimary },
  complianceLabel: { fontFamily: fonts.sans, fontSize: 12, color: colors.muted, marginTop: 4 },

  weeklyLinkCard: { flexDirection: 'row', alignItems: 'center', gap: 12 },
  weeklyLinkTitle: { fontFamily: fonts.sansSemiBold, fontSize: 14, color: colors.textPrimary },
  weeklyLinkSub: { fontFamily: fonts.sans, fontSize: 12, color: colors.muted, marginTop: 2, lineHeight: 17 },

  photoGroupLabel: { fontFamily: fonts.sansSemiBold, fontSize: 12, color: colors.textPrimary, marginTop: 14, marginBottom: 2 },
  photoPill: { backgroundColor: colors.surface, borderRadius: radius.pill, paddingHorizontal: 12, paddingVertical: 7, borderWidth: 1, borderColor: 'rgba(30,58,95,0.1)' },
  photoPillText: { fontFamily: fonts.sansMedium, fontSize: 12, color: colors.textPrimary },

  featuredRow: { flexDirection: 'row', alignItems: 'center', gap: 10, marginTop: 8, padding: 14 },
  featuredType: { fontFamily: fonts.sansSemiBold, fontSize: 11, color: colors.muted, textTransform: 'uppercase', letterSpacing: 0.5 },
  featuredName: { fontFamily: fonts.sansSemiBold, fontSize: 13.5, color: colors.textPrimary, marginTop: 2 },
  featuredCaption: { fontFamily: fonts.sans, fontSize: 11.5, color: colors.muted, marginTop: 2, fontStyle: 'italic' },
  featuredRemoveBtn: { width: 30, height: 30, borderRadius: 15, alignItems: 'center', justifyContent: 'center', backgroundColor: 'rgba(220,38,38,0.08)' },

  addFeaturedBtn: {
    flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 6,
    marginTop: 10, paddingVertical: 11, borderRadius: radius.pill,
    borderWidth: 1.5, borderColor: 'rgba(30,58,95,0.18)', borderStyle: 'dashed',
    backgroundColor: 'rgba(30,58,95,0.03)',
  },
  addFeaturedBtnText: { fontFamily: fonts.sansSemiBold, fontSize: 13, color: colors.textPrimary },

  addLabel: { fontFamily: fonts.sansSemiBold, fontSize: 11, color: colors.muted, textTransform: 'uppercase', letterSpacing: 0.5, marginTop: 14, marginBottom: 6 },
  typePill: { backgroundColor: colors.surfaceAlt, borderRadius: radius.pill, paddingHorizontal: 12, paddingVertical: 7, borderWidth: 1, borderColor: 'rgba(30,58,95,0.12)', maxWidth: 220 },
  typePillActive: { backgroundColor: colors.accentBg, borderColor: colors.accentBg },
  typePillText: { fontFamily: fonts.sansMedium, fontSize: 12, color: colors.textPrimary },
  typePillTextActive: { color: colors.accentFg },
  captionInput: {
    fontFamily: fonts.sans, fontSize: 13, color: colors.textPrimary,
    borderWidth: 1, borderColor: 'rgba(30,58,95,0.15)', borderRadius: radius.button,
    paddingHorizontal: 12, paddingVertical: 10,
  },
  confirmAddBtn: { backgroundColor: colors.accentBg, borderRadius: radius.pill, paddingVertical: 12, alignItems: 'center', marginTop: 18, marginBottom: 4 },
  confirmAddBtnText: { fontFamily: fonts.sansSemiBold, fontSize: 13.5, color: colors.accentFg },

  errorBox: {
    marginBottom: spacing.md, backgroundColor: 'rgba(220,38,38,0.08)', borderRadius: radius.button,
    padding: 14, flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: 12,
  },
  errorText: { flex: 1, fontFamily: fonts.sans, fontSize: 13, color: colors.destructive, lineHeight: 18 },
  retryBtn: { paddingHorizontal: 12, paddingVertical: 6, borderRadius: radius.pill, backgroundColor: 'rgba(220,38,38,0.1)' },
  retryBtnText: { fontFamily: fonts.sansSemiBold, fontSize: 12, color: colors.destructive },
  })
}
