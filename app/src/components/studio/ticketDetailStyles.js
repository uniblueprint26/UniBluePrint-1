import { StyleSheet } from 'react-native'
import { fonts, radius, spacing } from '../../constants/theme'

export function ticketDetailStyles(colors, isDark) {
  return StyleSheet.create({
    screen: { flex: 1, backgroundColor: colors.background },
    scrollView: { flex: 1 },
    scroll: { paddingHorizontal: spacing.md, paddingTop: spacing.lg, paddingBottom: spacing.xl },

    heroBlock: { backgroundColor: colors.chromeBg, paddingHorizontal: spacing.md, paddingBottom: spacing.lg },
    heroTitle: { fontFamily: fonts.serif, fontSize: 24, color: colors.chromeFg, marginTop: 6 },

    statusRow: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', marginBottom: 14 },
    urgencyRow: { flexDirection: 'row', alignItems: 'center', gap: 6 },
    urgencyDot: { width: 9, height: 9, borderRadius: 4.5 },
    deadlineText: { fontFamily: fonts.sansMedium, fontSize: 12, color: colors.muted },

    noticeCard: {
      flexDirection: 'row', alignItems: 'flex-start', gap: 10,
      padding: 14, marginBottom: 14, borderWidth: 1.5,
    },
    noticeTitle: { fontFamily: fonts.sansSemiBold, fontSize: 13, color: colors.textPrimary, marginBottom: 2 },
    noticeBody: { fontFamily: fonts.sans, fontSize: 12, color: colors.muted, lineHeight: 18, flex: 1 },

    sectionLabel: {
      fontFamily: fonts.sansSemiBold, fontSize: 11, letterSpacing: 1,
      color: colors.muted, marginBottom: 8, marginTop: 6,
    },
    sectionCard: { padding: 16, marginBottom: 18 },

    inlineNotice: { flexDirection: 'row', alignItems: 'flex-start', gap: 8, marginBottom: 12 },
    inlineNoticeText: { fontFamily: fonts.sans, fontSize: 12, color: colors.muted, lineHeight: 18, flex: 1 },

    metaGrid: { marginBottom: 14, gap: 6 },
    metaRow: { flexDirection: 'row', justifyContent: 'space-between', gap: 10 },
    metaLabel: { fontFamily: fonts.sansMedium, fontSize: 12, color: colors.muted },
    metaValue: { fontFamily: fonts.sans, fontSize: 12, color: colors.textPrimary, flex: 1, textAlign: 'right' },

    bodyText: { fontFamily: fonts.sans, fontSize: 13, color: colors.textPrimary, lineHeight: 20 },
    emptyBlockText: { fontFamily: fonts.sans, fontSize: 13, color: colors.light, fontStyle: 'italic' },

    revisionRow: { paddingVertical: 10 },
    revisionRowDivider: { borderTopWidth: 1, borderTopColor: colors.border },
    revisionDate: { fontFamily: fonts.sansSemiBold, fontSize: 11, color: colors.muted, marginBottom: 2 },
    revisionText: { fontFamily: fonts.sans, fontSize: 13, color: colors.textPrimary, lineHeight: 19 },

    formErrorBox: {
      flexDirection: 'row', alignItems: 'flex-start', gap: 8,
      backgroundColor: isDark ? 'rgba(248,113,113,0.12)' : 'rgba(220,38,38,0.08)',
      borderRadius: radius.button, padding: 12, marginTop: 14,
    },
    formErrorText: { fontFamily: fonts.sans, fontSize: 12, color: colors.destructive, lineHeight: 18, flex: 1 },

    messageCard: { alignItems: 'center', paddingVertical: 36, gap: 8 },
    messageTitle: { fontFamily: fonts.serif, fontSize: 17, color: colors.textPrimary, marginTop: 6, textAlign: 'center' },
    messageSub: { fontFamily: fonts.sans, fontSize: 13, color: colors.muted, textAlign: 'center', lineHeight: 19, paddingHorizontal: 12 },

    modalBackdrop: { flex: 1, backgroundColor: 'rgba(15,23,42,0.5)', justifyContent: 'flex-end' },
    modalSheet: {
      backgroundColor: colors.surface, borderTopLeftRadius: 22, borderTopRightRadius: 22,
      padding: spacing.lg, paddingBottom: 34,
    },
    modalHeaderRow: { flexDirection: 'row', alignItems: 'flex-start', justifyContent: 'space-between', marginBottom: 10 },
    modalTitle: { fontFamily: fonts.serif, fontSize: 20, color: colors.textPrimary, flex: 1, marginRight: 12 },
    modalSub: { fontFamily: fonts.sans, fontSize: 13, color: colors.muted, lineHeight: 19, marginBottom: 14 },
    modalInput: {
      backgroundColor: colors.surfaceAlt, borderRadius: radius.card,
      borderWidth: 1, borderColor: 'rgba(30,58,95,0.1)',
      padding: 14, minHeight: 84,
      fontFamily: fonts.sans, fontSize: 14, color: colors.textPrimary,
      marginBottom: 14,
    },
  })
}
