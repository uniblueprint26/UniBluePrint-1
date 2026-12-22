import { StyleSheet } from 'react-native'
import { ROOMY } from '../../constants/partnerBrands'
import { fonts, radius, shadows, spacing } from '../../constants/theme'

export function boardDetailStyles(colors) {
  return StyleSheet.create({
  screen: { flex: 1, backgroundColor: colors.background },
  notFound: { fontFamily: fonts.sans, fontSize: 14, color: colors.muted, padding: spacing.md },

  heroBlock: { backgroundColor: colors.chromeBg, paddingHorizontal: spacing.md, paddingBottom: spacing.lg },
  heroIcon: { fontSize: 30, marginBottom: 4 },
  heroTitle: { fontFamily: fonts.serif, fontSize: 26, color: colors.chromeFg, lineHeight: 32 },
  heroSub: { fontFamily: fonts.sans, fontSize: 13.5, color: 'rgba(245,240,232,0.72)', marginTop: 6, lineHeight: 20 },

  content: { paddingHorizontal: spacing.md, paddingTop: spacing.md },

  fabWrap: { position: 'absolute', left: 16, right: 16, bottom: 0, alignItems: 'flex-end' },
  postBtn: {
    flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 8,
    backgroundColor: colors.accentBg, borderRadius: radius.button, height: 50, marginBottom: spacing.sm,
  },
  postBtnText: { fontFamily: fonts.sansSemiBold, fontSize: 14, color: colors.accentFg },

  filterBar: { marginBottom: spacing.sm },
  filterSearch: {
    flexDirection: 'row', alignItems: 'center', gap: 8,
    backgroundColor: colors.surface, borderRadius: radius.card, height: 42, paddingHorizontal: 12, marginBottom: 8, ...shadows.card,
  },
  filterSearchInput: { flex: 1, fontFamily: fonts.sans, fontSize: 13, color: colors.textPrimary },
  filterChip: { borderRadius: radius.pill, paddingHorizontal: 12, paddingVertical: 7, backgroundColor: colors.surface, borderWidth: 1, borderColor: 'rgba(30,58,95,0.12)' },
  filterChipActive: { backgroundColor: colors.accentBg, borderColor: colors.accentBg },
  filterChipText: { fontFamily: fonts.sansMedium, fontSize: 12, color: colors.textPrimary },
  filterChipTextActive: { color: colors.accentFg },

  emptyText: { fontFamily: fonts.sans, fontSize: 13, color: colors.muted, fontStyle: 'italic', marginTop: spacing.lg, textAlign: 'center' },

  card: { padding: 16 },
  cardTitle: { fontFamily: fonts.sansSemiBold, fontSize: 15, color: colors.textPrimary, lineHeight: 21 },
  cardBody: { fontFamily: fonts.sans, fontSize: 13, color: colors.muted, lineHeight: 19, marginTop: 6 },
  metaRow: { flexDirection: 'row', flexWrap: 'wrap', gap: 6, marginTop: 8, alignItems: 'center' },
  metaPill: { flexDirection: 'row', alignItems: 'center', backgroundColor: colors.surfaceAlt, borderRadius: radius.badge, paddingHorizontal: 9, paddingVertical: 4 },
  metaPillText: { fontFamily: fonts.sansMedium, fontSize: 11, color: colors.textPrimary },
  cardPhoto: { width: '100%', height: 160, borderRadius: radius.card, marginTop: 10, backgroundColor: colors.surfaceAlt },
  posterLine: { fontFamily: fonts.sans, fontSize: 11, color: colors.light, marginTop: 10 },
  priceText: { fontFamily: fonts.sansSemiBold, fontSize: 15, color: colors.textPrimary, marginTop: 4 },

  actionsRow: { flexDirection: 'row', alignItems: 'center', gap: 8, marginTop: 12 },
  msgBtn: { flexDirection: 'row', alignItems: 'center', gap: 5, backgroundColor: 'rgba(30,58,95,0.08)', borderRadius: radius.badge, paddingHorizontal: 9, paddingVertical: 6 },
  msgBtnText: { fontFamily: fonts.sansSemiBold, fontSize: 12, color: colors.textPrimary },
  iconBtn: { minWidth: 44, minHeight: 44, alignItems: 'center', justifyContent: 'center' },

  joinBtn: { backgroundColor: colors.accentBg, borderRadius: radius.button, paddingVertical: 10, alignItems: 'center', marginTop: 12 },
  joinBtnActive: { backgroundColor: colors.surfaceAlt, borderWidth: 1, borderColor: 'rgba(30,58,95,0.2)' },
  joinBtnText: { fontFamily: fonts.sansSemiBold, fontSize: 13, color: colors.accentFg },
  joinBtnTextActive: { color: colors.textPrimary },

  viewSolutionsText: { fontFamily: fonts.sansSemiBold, fontSize: 12, color: colors.textPrimary, marginLeft: 'auto' },

  voteCol: { width: 46, borderRadius: radius.card, backgroundColor: colors.surfaceAlt, alignItems: 'center', justifyContent: 'center', paddingVertical: 10, gap: 3 },
  voteColActive: { backgroundColor: colors.accentBg },
  voteCount: { fontFamily: fonts.sansSemiBold, fontSize: 12, color: colors.textPrimary },

  ratingGrid: { flexDirection: 'row', flexWrap: 'wrap', gap: 12, marginTop: 12 },
  ratingGridItem: { width: '46%' },
  ratingGridLabel: { fontFamily: fonts.sans, fontSize: 11, color: colors.muted, marginBottom: 3 },
  ratingGridValue: { fontFamily: fonts.sansSemiBold, fontSize: 12, color: colors.textPrimary },
  aggregateTitle: { fontFamily: fonts.sansSemiBold, fontSize: 13, color: colors.textPrimary },

  roomyPanel: { backgroundColor: colors.surface, borderRadius: radius.card, padding: 16, marginBottom: spacing.md, borderWidth: 1, borderColor: 'rgba(30,58,95,0.08)', ...shadows.card },
  roomyLabel: { fontFamily: fonts.sansSemiBold, fontSize: 11, color: ROOMY.teal, letterSpacing: 0.8 },
  roomySub: { fontFamily: fonts.sans, fontSize: 12, color: colors.muted, marginTop: 6, lineHeight: 18 },
  roomyCard: { flexDirection: 'row', alignItems: 'center', gap: 10, backgroundColor: colors.surfaceAlt, borderRadius: radius.card, padding: 12 },
  roomyCardTitle: { fontFamily: fonts.sansSemiBold, fontSize: 13, color: colors.textPrimary },
  roomyCardSub: { fontFamily: fonts.sans, fontSize: 11, color: colors.muted, marginTop: 2, lineHeight: 15 },
  roomyBtn: { flexDirection: 'row', alignItems: 'center', gap: 5, backgroundColor: colors.surface, borderRadius: radius.badge, paddingHorizontal: 10, paddingVertical: 8, borderWidth: 1, borderColor: 'rgba(30,58,95,0.15)' },
  roomyBtnText: { fontFamily: fonts.sansSemiBold, fontSize: 11, color: colors.textPrimary },

  exampleBackdrop: { flex: 1, backgroundColor: 'rgba(15,23,42,0.55)', alignItems: 'center', justifyContent: 'center', padding: spacing.lg },
  exampleSheet: { backgroundColor: colors.surface, borderRadius: radius.card, padding: 22, alignItems: 'center', maxWidth: 340 },
  exampleTitle: { fontFamily: fonts.serif, fontSize: 17, color: colors.textPrimary, marginTop: 10, textAlign: 'center' },
  exampleBody: { fontFamily: fonts.sans, fontSize: 13, color: colors.muted, marginTop: 8, lineHeight: 19, textAlign: 'center' },
  exampleBtn: { backgroundColor: colors.accentBg, borderRadius: radius.button, paddingHorizontal: 24, paddingVertical: 11, marginTop: 16 },
  exampleBtnText: { fontFamily: fonts.sansSemiBold, fontSize: 13, color: colors.accentFg },

  threadHeader: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', paddingHorizontal: spacing.md, paddingBottom: spacing.sm, borderBottomWidth: 1, borderBottomColor: 'rgba(30,58,95,0.08)' },
  threadHeaderTitle: { fontFamily: fonts.sansSemiBold, fontSize: 14, color: colors.textPrimary },
  solutionsHeading: { fontFamily: fonts.sansSemiBold, fontSize: 13, color: colors.textPrimary, marginTop: 20, marginBottom: 10 },
  solutionInputRow: {
    flexDirection: 'row', alignItems: 'flex-end', gap: 8, padding: spacing.md,
    borderTopWidth: 1, borderTopColor: 'rgba(30,58,95,0.08)', backgroundColor: colors.surface,
  },
  solutionInput: {
    flex: 1, backgroundColor: colors.surfaceAlt, borderRadius: radius.card, paddingHorizontal: 14, paddingVertical: 10,
    fontFamily: fonts.sans, fontSize: 13, color: colors.textPrimary, maxHeight: 90,
  },
  solutionSendBtn: { width: 42, height: 42, borderRadius: 22, backgroundColor: colors.accentBg, alignItems: 'center', justifyContent: 'center' },

  // Carpool
  safetyBanner: {
    backgroundColor: colors.warningBg, borderRadius: 8,
    flexDirection: 'row', alignItems: 'flex-start', gap: 10, padding: 12,
    borderLeftWidth: 4, borderLeftColor: '#D97706', marginBottom: spacing.sm,
  },
  safetyBannerText: { fontFamily: fonts.sans, fontSize: 12, color: colors.warningText, flex: 1, lineHeight: 18 },
  routeRow: { flexDirection: 'row', alignItems: 'center', gap: 7 },
  routeDot: { width: 8, height: 8, borderRadius: 4, backgroundColor: colors.textPrimary },
  routeFrom: { fontFamily: fonts.sansSemiBold, fontSize: 14, color: colors.textPrimary },
  routeTo: { fontFamily: fonts.sans, fontSize: 13, color: colors.muted },
  seatBadge: { backgroundColor: colors.surfaceAlt, borderRadius: radius.badge, paddingHorizontal: 10, paddingVertical: 6 },
  seatBadgeText: { fontFamily: fonts.sansSemiBold, fontSize: 12, color: colors.textPrimary },

  termsBackdrop: { flex: 1, backgroundColor: 'rgba(15,23,42,0.5)', justifyContent: 'flex-end' },
  termsSheet: {
    backgroundColor: colors.surface, borderTopLeftRadius: 22, borderTopRightRadius: 22,
    padding: spacing.lg, paddingBottom: 34, maxHeight: '85%',
  },
  termsHeaderRow: { flexDirection: 'row', alignItems: 'flex-start', justifyContent: 'space-between', marginBottom: 12 },
  termsTitle: { fontFamily: fonts.serif, fontSize: 20, color: colors.textPrimary, flex: 1, marginRight: 12 },
  termsBody: { fontFamily: fonts.sans, fontSize: 13.5, color: colors.muted, lineHeight: 21 },
  termsAcceptBtn: { backgroundColor: colors.accentBg, borderRadius: radius.button, paddingVertical: 14, alignItems: 'center', marginTop: 20 },
  termsAcceptBtnText: { fontFamily: fonts.sansSemiBold, fontSize: 14, color: colors.accentFg },
  })
}
