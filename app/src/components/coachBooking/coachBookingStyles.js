import { StyleSheet } from 'react-native'
import { fonts, radius, shadows, spacing } from '../../constants/theme'

export const bk = StyleSheet.create({
  footer: { paddingHorizontal: 16, paddingTop: 12, borderTopWidth: StyleSheet.hairlineWidth },
  summary: { marginBottom: 10 },
  radio: { width: 22, height: 22, borderRadius: 12, borderWidth: 2, alignItems: 'center', justifyContent: 'center', marginRight: 12 },
  radioDot: { width: 10, height: 10, borderRadius: 6 },
})

export function coachBookingStyles(colors) {
  return StyleSheet.create({
  screen: { flex: 1, backgroundColor: colors.background },

  header: {
    backgroundColor: colors.chromeBg,
    paddingHorizontal: spacing.md,
    paddingBottom: spacing.lg,
  },
  headerTitle: { fontFamily: fonts.serif, fontSize: 26, color: colors.chromeFg },

  scrollView: { flex: 1 },
  scroll: { paddingHorizontal: spacing.md, paddingTop: 0 },

  coachRow: {
    flexDirection: 'row', alignItems: 'center', gap: 14, marginBottom: spacing.xl,
  },
  coachAvatar: {
    width: 52, height: 52, borderRadius: 26, backgroundColor: colors.surfaceAlt,
    alignItems: 'center', justifyContent: 'center',
  },
  coachName: { fontFamily: fonts.sansSemiBold, fontSize: 14, color: colors.textPrimary },
  coachMeta: { fontFamily: fonts.sans, fontSize: 12, color: colors.muted, marginTop: 1 },

  stepRow: { flexDirection: 'row', alignItems: 'center', gap: 7, marginBottom: 12 },
  stepLabel: { fontFamily: fonts.sansSemiBold, fontSize: 12, letterSpacing: 1, color: colors.textSecondary },

  dayRow: { gap: 8, paddingRight: spacing.md },
  dayChip: {
    width: 58, alignItems: 'center', paddingVertical: 10,
    backgroundColor: colors.surface, borderRadius: radius.card,
    borderWidth: 1.5, borderColor: 'transparent', ...shadows.card,
  },
  dayChipActive: { backgroundColor: colors.accentBg, borderColor: colors.accentBg },
  dayChipWeekday: { fontFamily: fonts.sansMedium, fontSize: 11, color: colors.muted, textTransform: 'uppercase' },
  dayChipDate:    { fontFamily: fonts.serif, fontSize: 20, color: colors.textPrimary, marginVertical: 1 },
  dayChipMonth:   { fontFamily: fonts.sans, fontSize: 11, color: colors.muted },
  dayChipTextActive: { color: colors.accentFg },

  hintText: { fontFamily: fonts.sans, fontSize: 13, color: colors.muted, fontStyle: 'italic' },

  timeGrid: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  timeChip: {
    paddingHorizontal: 16, paddingVertical: 11,
    backgroundColor: colors.surface, borderRadius: radius.pill,
    borderWidth: 1.5, borderColor: 'transparent', ...shadows.card,
  },
  timeChipActive: { backgroundColor: colors.accentBg, borderColor: colors.accentBg },
  timeChipText: { fontFamily: fonts.sansSemiBold, fontSize: 13, color: colors.textPrimary },
  timeChipTextActive: { color: colors.accentFg },

  input: {
    backgroundColor: colors.surface, borderRadius: radius.card,
    borderWidth: 1, borderColor: 'rgba(30,58,95,0.1)',
    padding: 14, minHeight: 90, marginTop: 4,
    fontFamily: fonts.sans, fontSize: 14, color: colors.textPrimary,
    ...shadows.card,
  },

  pricelistWrap: { gap: 8 },
  pricelistRow: {
    flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between',
    backgroundColor: colors.surface, borderRadius: radius.card,
    borderWidth: 1.5, borderColor: 'transparent',
    paddingHorizontal: 14, paddingVertical: 12, ...shadows.card,
  },
  pricelistRowActive: { backgroundColor: colors.accentBg, borderColor: colors.accentBg },
  pricelistLabel: { fontFamily: fonts.sansMedium, fontSize: 13, color: colors.textPrimary, flex: 1, paddingRight: 10 },
  pricelistPrice: { fontFamily: fonts.sansSemiBold, fontSize: 13, color: colors.textPrimary },
  pricelistTextActive: { color: colors.accentFg },

  flatPriceCard: {
    flexDirection: 'row', alignItems: 'center', gap: 9,
    backgroundColor: colors.surface, borderRadius: radius.card,
    borderWidth: 1, borderColor: 'rgba(30,58,95,0.1)',
    padding: 14, ...shadows.card,
  },
  flatPriceText: { fontFamily: fonts.sans, fontSize: 13, color: colors.textPrimary, flex: 1, lineHeight: 19 },

  summaryCard: { marginTop: 0 },
  summaryText: { fontFamily: fonts.sans, fontSize: 13, color: colors.textPrimary, lineHeight: 20 },
  summaryStrong: { fontFamily: fonts.sansSemiBold },

  error: { fontFamily: fonts.sans, fontSize: 12, color: colors.destructive, marginTop: 12, textAlign: 'center' },

  confirmCta: {
    backgroundColor: colors.accentBg, borderRadius: radius.button, height: 54,
    alignItems: 'center', justifyContent: 'center', marginTop: 10,
  },
  confirmCtaText: { fontFamily: fonts.sansSemiBold, fontSize: 15, color: colors.accentFg },
  disclaimer: { fontFamily: fonts.sans, fontSize: 12, color: colors.textSecondary, textAlign: 'center', marginTop: 8 },

  // Confirmation state
  confirmWrap: { flex: 1, alignItems: 'center', justifyContent: 'center', paddingHorizontal: spacing.xl },
  confirmIconWrap: {
    width: 88, height: 88, borderRadius: 44, backgroundColor: colors.surface,
    alignItems: 'center', justifyContent: 'center', marginBottom: 20, ...shadows.elevated,
  },
  confirmTitle: { fontFamily: fonts.serif, fontSize: 24, color: colors.textPrimary, textAlign: 'center', marginBottom: 10 },
  confirmBody: { fontFamily: fonts.sans, fontSize: 14, color: colors.muted, textAlign: 'center', lineHeight: 21, marginBottom: 28 },
  })
}
