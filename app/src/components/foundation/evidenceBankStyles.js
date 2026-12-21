import { StyleSheet } from 'react-native'
import { fonts, radius, shadows, spacing } from '../../constants/theme'

export function getStyles(colors) {
  return StyleSheet.create({
  screen: { flex: 1, backgroundColor: colors.background },
  scrollView: { flex: 1 },

  header: {
    flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between',
    paddingHorizontal: spacing.md, paddingBottom: spacing.sm,
    backgroundColor: colors.background,
  },
  headerBtn: { width: 44, height: 44, alignItems: 'center', justifyContent: 'center' },
  headerTitle: { fontFamily: fonts.serif, fontSize: 17, color: colors.textPrimary },

  scroll: { paddingHorizontal: spacing.md, paddingTop: spacing.sm },

  pageSubtitle: { fontFamily: fonts.sans, fontSize: 14, color: colors.muted, marginTop: 4 },

  counts: { flexDirection: 'row', borderRadius: 22, borderWidth: 1, paddingVertical: 18, marginTop: 4 },
  countCell: { flex: 1, alignItems: 'center' },
  countNum: { fontFamily: fonts.serif, fontSize: 36, lineHeight: 42, color: colors.textPrimary },
  countLabel: { fontFamily: fonts.sansMedium, fontSize: 13.5, color: colors.textSecondary, marginTop: 2 },
  bannerLine: { fontFamily: fonts.sans, fontSize: 14, lineHeight: 21, color: colors.textSecondary, marginTop: 14 },

  sectionLabel: { fontFamily: fonts.sansSemiBold, fontSize: 12, color: colors.textSecondary, marginTop: spacing.xl, marginBottom: 12, textTransform: 'uppercase', letterSpacing: 1.1 },

  categoryGrid: { flexDirection: 'row', flexWrap: 'wrap', gap: 10 },
  categoryTile: {
    width: '30.5%', flexGrow: 1, minHeight: 92, borderRadius: 16, borderWidth: 1,
    alignItems: 'center', justifyContent: 'center', gap: 8, paddingHorizontal: 6, paddingVertical: 12,
  },
  categorySeal: { width: 32, height: 32, borderRadius: 16, alignItems: 'center', justifyContent: 'center' },
  categoryTileText: { fontFamily: fonts.sansSemiBold, fontSize: 12.5, color: colors.textPrimary, textAlign: 'center' },

  storyCard: { backgroundColor: colors.surface, borderRadius: 18, padding: 16, borderWidth: 1, borderColor: colors.border, ...shadows.card },
  storyCardTop: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  storyTitle: { fontFamily: fonts.serif, fontSize: 20, color: colors.textPrimary, marginTop: 10, marginBottom: 4 },
  storyPreview: { fontFamily: fonts.sans, fontSize: 14, color: colors.textSecondary, marginTop: 5, lineHeight: 20 },
  storyPreviewLabel: { fontFamily: fonts.sansSemiBold, color: colors.textPrimary },
  tagChip: { backgroundColor: colors.tabFill, borderRadius: radius.pill, paddingHorizontal: 12, paddingVertical: 5, alignSelf: 'flex-start' },
  tagChipText: { fontFamily: fonts.sansSemiBold, fontSize: 12, color: colors.textPrimary },

  pinFooter: { paddingHorizontal: spacing.md, paddingTop: 12, borderTopWidth: StyleSheet.hairlineWidth },
  pinBtn: { flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 10, height: 54, borderRadius: radius.button, backgroundColor: colors.accentBg },
  pinBtnText: { fontFamily: fonts.sansBold, fontSize: 16, color: colors.accentFg },

  formActions: { flexDirection: 'row', gap: 12, marginTop: 4 },
  cancelBtn: { flex: 1, height: 48, borderRadius: radius.button, alignItems: 'center', justifyContent: 'center', borderWidth: 1.5, borderColor: colors.border },
  cancelBtnText: { fontFamily: fonts.sansSemiBold, fontSize: 14, color: colors.muted },
  saveBtn: { flex: 2 },

  errorBox: { marginTop: spacing.md, backgroundColor: 'rgba(220,38,38,0.08)', borderRadius: radius.button, padding: 12 },
  errorText: { fontFamily: fonts.sans, fontSize: 13, color: colors.destructive, lineHeight: 18 },

  // Radio options (the "Where?" step, and category in the detail/edit view)
  radioRow: {
    flexDirection: 'row', alignItems: 'center', gap: 10,
    borderWidth: 1.5, borderColor: colors.border, borderRadius: radius.button,
    paddingVertical: 12, paddingHorizontal: 14, backgroundColor: colors.surface,
  },
  radioRowActive: { borderColor: colors.accentBg, backgroundColor: 'rgba(30,58,95,0.04)' },
  radioCircle: {
    width: 18, height: 18, borderRadius: 10, borderWidth: 1.5, borderColor: colors.light,
    alignItems: 'center', justifyContent: 'center',
  },
  radioCircleActive: { borderColor: colors.accentBg },
  radioDot: { width: 9, height: 9, borderRadius: 4.5, backgroundColor: colors.accentBg },
  radioLabel: { fontFamily: fonts.sansMedium, fontSize: 14, color: colors.muted, flex: 1 },
  radioSeal: { width: 28, height: 28, borderRadius: 14, borderWidth: 1, alignItems: 'center', justifyContent: 'center' },
  paperCard: { borderRadius: 22, borderWidth: 1, padding: 20 },
  paperSeal: { width: 34, height: 34, borderRadius: 18, alignItems: 'center', justifyContent: 'center', marginBottom: 14 },
  paperSealText: { fontFamily: fonts.sansBold, fontSize: 14 },
  radioLabelActive: { color: colors.accentBg, fontFamily: fonts.sansSemiBold },

  // Guided add-flow chrome (mirrors QuestionFlow's own styling)
  flowHeader: {
    flexDirection: 'row', alignItems: 'center', gap: 12,
    paddingHorizontal: spacing.md, paddingBottom: spacing.sm,
    backgroundColor: colors.background,
  },
  progressTrack: { flex: 1, height: 4, borderRadius: 2, backgroundColor: colors.border, overflow: 'hidden' },
  progressFill: { height: '100%', backgroundColor: colors.accentBg, borderRadius: 2 },
  stepCount: { fontFamily: fonts.sansMedium, fontSize: 11, color: colors.muted, width: 34, textAlign: 'right' },
  flowTitle: { fontFamily: fonts.serif, fontSize: 24, color: colors.textPrimary, lineHeight: 30 },
  flowSubtitle: { fontFamily: fonts.sans, fontSize: 14, color: colors.muted, marginTop: 8, lineHeight: 20 },
  flowFooter: {
    flexDirection: 'row', alignItems: 'center', gap: 12,
    paddingHorizontal: spacing.md, paddingTop: spacing.sm,
    backgroundColor: colors.background, borderTopWidth: 1, borderTopColor: colors.border,
  },
  nextBtn: { flex: 1, height: 52, borderRadius: radius.button, backgroundColor: colors.accentBg, alignItems: 'center', justifyContent: 'center', ...shadows.card },
  nextBtnText: { fontFamily: fonts.sansSemiBold, fontSize: 15, color: colors.accentFg },
  })
}
