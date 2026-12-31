import { StyleSheet } from 'react-native'
import { fonts, radius, shadows, spacing } from '../../constants/theme'

export const bookingChartStyles = StyleSheet.create({
  row: { flexDirection: 'row', alignItems: 'flex-end', justifyContent: 'space-between', gap: 3 },
  col: { alignItems: 'center', flex: 1, minWidth: 0 },
  barWrap: { alignItems: 'center', justifyContent: 'flex-end' },
  bar: { width: 8, borderRadius: 2 },
  dayLabel: { fontFamily: fonts.sans, fontSize: 11, marginTop: 6, transform: [{ rotate: '-45deg' }] },
})

export function coachStudioStyles(colors) {
  return StyleSheet.create({
  screen: { flex: 1, backgroundColor: colors.background },
  scrollView: { flex: 1 },

  header: {
    backgroundColor: colors.chromeBg,
    paddingHorizontal: spacing.md,
    paddingBottom: spacing.md,
  },
  headerTitle: { fontFamily: fonts.serif, fontSize: 28, color: colors.chromeFg, marginBottom: 16 },

  headerStatsRow: { flexDirection: 'row', backgroundColor: colors.surface, borderRadius: 16, borderWidth: 1, borderColor: colors.border, padding: 16, marginBottom: 16 },
  headerStat: { flex: 1 },
  headerStatBorder: { borderLeftWidth: 1, borderLeftColor: colors.border, paddingLeft: 16, marginLeft: 4 },
  headerStatValue: { fontFamily: fonts.serif, fontSize: 24, color: colors.textPrimary },
  headerStatLabel: { fontFamily: fonts.sans, fontSize: 12.5, color: colors.textSecondary, marginTop: 2 },

  scroll: { paddingHorizontal: spacing.md },

  sectionRow: { flexDirection: 'row', alignItems: 'center', gap: 7, marginBottom: 10 },
  sectionEyebrow: {
    fontFamily: fonts.sansSemiBold, fontSize: 11,
    color: colors.muted, letterSpacing: 0.8,
    textTransform: 'uppercase',
  },

  tierBadgeRow: { flexDirection: 'row', alignItems: 'center', gap: 8, flexWrap: 'wrap' },
  tierUnsetText: { fontFamily: fonts.sans, fontSize: 12, color: colors.muted, fontStyle: 'italic' },
  tierTermRow: {
    flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between',
    marginTop: 14, paddingTop: 14, borderTopWidth: 1, borderTopColor: 'rgba(30,58,95,0.08)',
  },
  tierTermLabel: { fontFamily: fonts.sans, fontSize: 12.5, color: colors.muted },
  tierTermValue: { fontFamily: fonts.sansSemiBold, fontSize: 12.5, color: colors.textPrimary },
  tierNegotiatedBox: { marginTop: 12, padding: 12, borderRadius: radius.button, backgroundColor: colors.noticeBg },
  tierNegotiatedHeaderRow: { flexDirection: 'row', alignItems: 'center', gap: 6 },
  tierNegotiatedRate: { fontFamily: fonts.sansSemiBold, fontSize: 13, color: colors.goldDeep },
  // tierNegotiatedBox's background is a fixed pale amber in both modes —
  // needs a fixed dark text color, not textPrimary (cream in dark mode).
  tierNegotiatedRationale: { fontFamily: fonts.sans, fontSize: 12, color: colors.navy, fontStyle: 'italic', marginTop: 6, lineHeight: 17 },
  tierErrorRow: {
    flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: 12,
    backgroundColor: 'rgba(220,38,38,0.08)', borderRadius: radius.button, padding: 14,
  },
  tierErrorText: { flex: 1, fontFamily: fonts.sans, fontSize: 13, color: colors.destructive, lineHeight: 18 },
  tierRetryBtn: { paddingHorizontal: 12, paddingVertical: 6, borderRadius: radius.pill, backgroundColor: 'rgba(220,38,38,0.1)' },
  tierRetryBtnText: { fontFamily: fonts.sansSemiBold, fontSize: 12, color: colors.destructive },

  sessionCard: { flexDirection: 'row', alignItems: 'center', padding: 14 },
  sessionClient: { fontFamily: fonts.sansSemiBold, fontSize: 14, color: colors.textPrimary },
  sessionType: { fontFamily: fonts.sans, fontSize: 12, color: colors.muted, marginTop: 2 },
  sessionTimeWrap: { alignItems: 'flex-end' },
  sessionDate: { fontFamily: fonts.sansMedium, fontSize: 12, color: colors.textPrimary },
  sessionTimeRow: { flexDirection: 'row', alignItems: 'center', gap: 4, marginTop: 3 },
  sessionTime: { fontFamily: fonts.sans, fontSize: 11, color: colors.muted },

  activityRow: { flexDirection: 'row', alignItems: 'flex-start', gap: 10, padding: 14 },
  divider: { borderBottomWidth: 1, borderBottomColor: 'rgba(30,58,95,0.06)' },
  activityDot: { width: 7, height: 7, borderRadius: 3.5, backgroundColor: colors.textPrimary, marginTop: 5, flexShrink: 0 },
  activityText: { fontFamily: fonts.sans, fontSize: 13, color: colors.textPrimary, lineHeight: 19 },
  activityName: { fontFamily: fonts.sansSemiBold },
  activityTime: { fontFamily: fonts.sans, fontSize: 11, color: colors.muted, marginTop: 2 },

  earningsCard: {},
  trendCard: { paddingTop: 20, paddingBottom: 12 },
  breakdownCard: { paddingVertical: 4 },
  breakdownRow: {
    flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between',
    paddingVertical: 12, gap: 10,
  },
  breakdownRowBorder: { borderBottomWidth: 1, borderBottomColor: 'rgba(30,58,95,0.08)' },
  breakdownLabel: { fontFamily: fonts.sansSemiBold, fontSize: 13, color: colors.textPrimary, flex: 1, minWidth: 0 },
  breakdownCount: { fontFamily: fonts.sans, fontSize: 12, color: colors.muted },
  breakdownTotal: { fontFamily: fonts.serif, fontSize: 16, color: colors.textPrimary, minWidth: 64, textAlign: 'right' },
  earningsRow: { flexDirection: 'row', marginBottom: 14 },
  earningsTile: { flex: 1 },
  earningsTileBorder: { borderLeftWidth: 1, borderLeftColor: 'rgba(30,58,95,0.08)', paddingLeft: 14 },
  earningsTileLabel: { fontFamily: fonts.sans, fontSize: 11, color: colors.muted, marginBottom: 4 },
  earningsTileValue: { fontFamily: fonts.serif, fontSize: 22, color: colors.textPrimary },
  earningsShareRow: {
    flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between',
    paddingVertical: 10, marginBottom: 4,
  },
  earningsShareLabel: { fontFamily: fonts.sansMedium, fontSize: 12, color: colors.textPrimary, flex: 1, marginRight: 10 },
  earningsShareValue: { fontFamily: fonts.serif, fontSize: 18, color: colors.textPrimary },
  earningsNote: {
    fontFamily: fonts.sans, fontSize: 12, color: colors.muted, lineHeight: 18,
    borderTopWidth: 1, borderTopColor: 'rgba(30,58,95,0.08)', paddingTop: 12,
  },

  pillWrap: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  specialismPill: {
    backgroundColor: colors.surface, borderRadius: radius.pill,
    paddingHorizontal: 13, paddingVertical: 8,
    borderWidth: 1, borderColor: 'rgba(30,58,95,0.1)',
    ...shadows.card,
  },
  specialismPillText: { fontFamily: fonts.sansMedium, fontSize: 12, color: colors.textPrimary },

  editCard: { alignItems: 'stretch' },
  editUnlinkedText: { fontFamily: fonts.sans, fontSize: 13, color: colors.muted, lineHeight: 20 },
  editLabel: {
    fontFamily: fonts.sansSemiBold, fontSize: 11, color: colors.muted,
    textTransform: 'uppercase', letterSpacing: 0.7, marginTop: 18, marginBottom: 8,
  },
  editHint: {
    fontFamily: fonts.sans, fontSize: 11.5, color: colors.muted,
    lineHeight: 16, marginBottom: 8,
  },
  editInput: {
    backgroundColor: colors.surfaceAlt, borderRadius: radius.card,
    borderWidth: 1, borderColor: 'rgba(30,58,95,0.1)',
    padding: 14, minHeight: 110,
    fontFamily: fonts.sans, fontSize: 14, color: colors.textPrimary,
  },
  editSaveBtn: {
    flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 8,
    backgroundColor: colors.accentBg, borderRadius: radius.button, paddingVertical: 13,
    marginTop: 14,
  },
  editSaveBtnText: { fontFamily: fonts.sansSemiBold, fontSize: 13, color: colors.accentFg },
  editSavedText: {
    fontFamily: fonts.sans, fontSize: 12, color: colors.success,
    textAlign: 'center', marginTop: 10,
  },

  introCallIntro: { fontFamily: fonts.sans, fontSize: 13, color: colors.muted, lineHeight: 19, marginBottom: 16 },
  introCallToggleRow: {
    flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between',
    marginBottom: 14,
  },
  introCallToggleLabel: {
    fontFamily: fonts.sansSemiBold, fontSize: 11, color: colors.muted,
    textTransform: 'uppercase', letterSpacing: 0.7, flex: 1, marginRight: 12,
  },
  introCallInput: {
    backgroundColor: colors.surfaceAlt, borderRadius: radius.card,
    borderWidth: 1, borderColor: 'rgba(30,58,95,0.1)',
    padding: 12, marginTop: 8, marginBottom: 16,
    fontFamily: fonts.sans, fontSize: 14, color: colors.textPrimary,
  },
  introCallError: { fontFamily: fonts.sans, fontSize: 12, color: colors.destructive, marginBottom: 10 },

  payoutStatusRow: { flexDirection: 'row', alignItems: 'center', gap: 8, marginBottom: 14 },
  payoutStatusDot: { width: 8, height: 8, borderRadius: 4 },
  payoutStatusDotVerified: { backgroundColor: colors.success },
  payoutStatusDotPending: { backgroundColor: colors.goldDeep },
  payoutStatusDotNotStarted: { backgroundColor: colors.muted },
  payoutStatusText: { fontFamily: fonts.sansSemiBold, fontSize: 13, color: colors.textPrimary },

  transferCard: { padding: 14 },
  transferHeaderRow: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  transferDate: { fontFamily: fonts.sansMedium, fontSize: 12.5, color: colors.textPrimary },
  transferAmount: { fontFamily: fonts.serif, fontSize: 16, color: colors.textPrimary },
  transferStatusRow: { flexDirection: 'row', alignItems: 'center', gap: 6, marginTop: 8 },
  transferStatusDot: { width: 7, height: 7, borderRadius: 3.5 },
  transferStatusDotTransferred: { backgroundColor: colors.success },
  transferStatusDotPending: { backgroundColor: colors.goldDeep },
  transferStatusDotFailed: { backgroundColor: colors.destructive },
  transferStatusText: { fontFamily: fonts.sansSemiBold, fontSize: 12, color: colors.textPrimary },
  transferReasonText: { fontFamily: fonts.sans, fontSize: 12, color: colors.muted, lineHeight: 17, marginTop: 5 },
  })
}
