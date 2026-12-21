import { StyleSheet } from 'react-native'
import { fonts, radius, shadows, spacing } from '../../constants/theme'

export function studentProfilePostsStyles(colors) {
  return StyleSheet.create({
    statsHeaderRow: {
      flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between',
      marginBottom: 10,
    },
    sectionLabel: {
      fontFamily: fonts.sansSemiBold, fontSize: 11, color: colors.muted,
      textTransform: 'uppercase', letterSpacing: 0.8, marginBottom: 0,
    },
    // Posts and Clips are two separate numbers, side by side — never a
    // single merged count. See the Shell v2 note above PostsSection.
    statPairRow: { flexDirection: 'row', alignItems: 'center' },
    statPair: { fontFamily: fonts.sans, fontSize: 11.5, color: colors.muted },
    statPairNum: { fontFamily: fonts.sansSemiBold, color: colors.textPrimary },
    statPairDivider: {
      width: 1, height: 10, backgroundColor: colors.border,
      marginHorizontal: 8,
    },
    emptyCard: {
      alignItems: 'center', gap: 8, paddingVertical: 24,
      backgroundColor: colors.surface, borderRadius: radius.card,
      borderWidth: 1, borderColor: 'rgba(30,58,95,0.08)',
    },
    emptyText: { fontFamily: fonts.sans, fontSize: 12.5, color: colors.muted },
    postCard: {
      backgroundColor: colors.surface, borderRadius: radius.card, padding: 12,
      borderWidth: 1, borderColor: 'rgba(30,58,95,0.08)',
    },
    postBody: { fontFamily: fonts.sans, fontSize: 13, color: colors.textPrimary, lineHeight: 19 },
    clipTag: {
      flexDirection: 'row', alignItems: 'center', gap: 4,
      alignSelf: 'flex-start', backgroundColor: colors.accentBg,
      borderRadius: radius.pill, paddingHorizontal: 8, paddingVertical: 3,
      marginBottom: 6,
    },
    clipTagText: { fontFamily: fonts.sansSemiBold, fontSize: 11, color: colors.accentFg, textTransform: 'uppercase', letterSpacing: 0.4 },
  })
}

export function studentProfileStyles(colors) {
  return StyleSheet.create({
  screen: { flex: 1, backgroundColor: colors.background },
  scrollView: { flex: 1 },
  scroll: {},

  header: {
    paddingHorizontal: spacing.md, paddingTop: 20, paddingBottom: 6,
    flexDirection: 'row', alignItems: 'center', gap: 16,
  },
  headText: { flex: 1, minWidth: 0 },
  reportBtn: {
    flexDirection: 'row', alignItems: 'center', gap: 6, alignSelf: 'flex-start',
    marginLeft: spacing.md, marginTop: 10, paddingVertical: 6, paddingHorizontal: 10, borderRadius: 14,
    backgroundColor: colors.tabFill,
  },
  reportBtnText: { fontFamily: fonts.sansMedium, fontSize: 12.5, color: colors.textSecondary },

  avatar: {
    width: 88, height: 88, borderRadius: 44,
    alignItems: 'center', justifyContent: 'center',
  },
  avatarText: { fontFamily: fonts.serif, fontSize: 32, color: '#fff' },

  headerName: { fontFamily: fonts.serif, fontSize: 28, lineHeight: 32, color: colors.textPrimary },

  typePill: {
    marginTop: 8, alignSelf: 'flex-start',
    backgroundColor: colors.tabFill,
    borderRadius: radius.pill,
    paddingHorizontal: 12, paddingVertical: 6,
  },
  typePillText: { fontFamily: fonts.sansSemiBold, fontSize: 12.5, color: colors.textPrimary },

  courseText: { fontFamily: fonts.sans, fontSize: 14, color: colors.textSecondary, marginTop: 3 },

  section: { paddingHorizontal: spacing.md, marginTop: spacing.xl },
  sectionLabel: {
    fontFamily: fonts.sansSemiBold, fontSize: 11,
    color: colors.muted, textTransform: 'uppercase',
    letterSpacing: 0.8, marginBottom: 12,
  },
  bioText: { fontFamily: fonts.sans, fontSize: 14, color: colors.textPrimary, lineHeight: 22 },

  credRow: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  credChip: {
    flexDirection: 'row', alignItems: 'center', gap: 6,
    backgroundColor: colors.surface, borderRadius: radius.pill,
    paddingHorizontal: 12, paddingVertical: 7,
    borderWidth: 1, borderColor: 'rgba(30,58,95,0.1)', ...shadows.card,
  },
  credChipText: { fontFamily: fonts.sansMedium, fontSize: 12, color: colors.textPrimary },

  statusRow: { flexDirection: 'row', flexWrap: 'wrap', gap: 6 },
  statusBadge: { borderRadius: 6, borderWidth: 1, paddingHorizontal: 10, paddingVertical: 4 },
  statusText: { fontFamily: fonts.sansMedium, fontSize: 12 },

  tagRow: { flexDirection: 'row', flexWrap: 'wrap', gap: 6 },
  tag: {
    backgroundColor: colors.surfaceAlt, borderRadius: 20,
    paddingHorizontal: 10, paddingVertical: 4,
    borderWidth: 1, borderColor: 'rgba(30,58,95,0.1)',
  },
  tagText: { fontFamily: fonts.sans, fontSize: 11, color: colors.muted },

  contactList: { backgroundColor: colors.surface, borderRadius: radius.card, overflow: 'hidden', ...shadows.card },
  contactRow: {
    flexDirection: 'row', alignItems: 'center', gap: 14,
    paddingHorizontal: 16, paddingVertical: 14,
  },
  contactDivider: { borderBottomWidth: 1, borderBottomColor: 'rgba(30,58,95,0.06)' },
  contactIcon: { width: 38, height: 38, borderRadius: 10, backgroundColor: colors.surfaceAlt, alignItems: 'center', justifyContent: 'center', flexShrink: 0 },
  contactPlatform: { fontFamily: fonts.sans, fontSize: 11, color: colors.muted, marginBottom: 2 },
  contactHandle: { fontFamily: fonts.sansSemiBold, fontSize: 14, color: colors.textPrimary },

  endorseGrid: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  endorseChip: {
    flexDirection: 'row', alignItems: 'center', gap: 6,
    backgroundColor: colors.surfaceAlt, borderRadius: radius.pill,
    paddingHorizontal: 12, paddingVertical: 7,
    borderWidth: 1, borderColor: 'rgba(30,58,95,0.1)',
  },
  endorseChipActive: { backgroundColor: colors.accentBg, borderColor: colors.accentBg },
  endorseChipText: { fontFamily: fonts.sansMedium, fontSize: 12, color: colors.muted },
  endorseChipTextActive: { color: colors.accentFg },
  endorseCountBadge: {
    backgroundColor: 'rgba(255,255,255,0.3)', borderRadius: radius.pill,
    minWidth: 18, height: 18, alignItems: 'center', justifyContent: 'center',
    paddingHorizontal: 4,
  },
  endorseCountText: { fontFamily: fonts.sansSemiBold, fontSize: 11, color: colors.accentFg },

  customEndorseWrap: { marginTop: 14 },
  customEndorseLabel: {
    fontFamily: fonts.sansSemiBold, fontSize: 11,
    color: colors.muted, textTransform: 'uppercase',
    letterSpacing: 0.6, marginBottom: 8,
  },
  customEndorseCard: {
    flexDirection: 'row', alignItems: 'flex-start', gap: 8,
    backgroundColor: colors.surface, borderRadius: radius.card,
    paddingHorizontal: 14, paddingVertical: 12,
    borderWidth: 1, borderColor: 'rgba(30,58,95,0.08)', ...shadows.card,
  },
  customEndorseText: { flex: 1, fontFamily: fonts.sans, fontSize: 13, color: colors.textPrimary, lineHeight: 19 },

  addEndorseBtn: {
    flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 6,
    height: 44, borderRadius: radius.button, marginTop: 14,
    borderWidth: 1, borderColor: 'rgba(30,58,95,0.15)',
  },
  addEndorseBtnText: { fontFamily: fonts.sansMedium, fontSize: 13, color: colors.textPrimary },

  loadingWrap: { flex: 1, alignItems: 'center', justifyContent: 'center', padding: spacing.xl },
  noteText: { fontFamily: fonts.sans, fontSize: 14, color: colors.muted, textAlign: 'center' },
  })
}

export function studentProfileM(colors) {
  return StyleSheet.create({
  backdrop: { flex: 1, backgroundColor: 'rgba(15,23,42,0.5)', justifyContent: 'flex-end' },
  sheet: {
    backgroundColor: colors.surface, borderTopLeftRadius: 22, borderTopRightRadius: 22,
    padding: spacing.lg, paddingBottom: 34,
  },
  headerRow: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', marginBottom: 10 },
  title: { fontFamily: fonts.serif, fontSize: 20, color: colors.textPrimary, flex: 1, marginRight: 12 },
  sub: { fontFamily: fonts.sans, fontSize: 13, color: colors.muted, lineHeight: 19, marginBottom: 16 },
  doneAll: { fontFamily: fonts.sans, fontSize: 13, color: colors.muted, lineHeight: 19 },
  tagRow: {
    flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between',
    backgroundColor: colors.surfaceAlt, borderRadius: radius.card,
    paddingHorizontal: 16, paddingVertical: 14,
    borderWidth: 1, borderColor: 'rgba(30,58,95,0.08)',
  },
  tagRowText: { fontFamily: fonts.sansMedium, fontSize: 14, color: colors.textPrimary },

  divider: { height: 1, backgroundColor: 'rgba(30,58,95,0.08)', marginVertical: 18 },
  customLabel: { fontFamily: fonts.sansSemiBold, fontSize: 14, color: colors.textPrimary, marginBottom: 4 },
  customInput: {
    fontFamily: fonts.sans, fontSize: 14, color: colors.textPrimary,
    backgroundColor: colors.surfaceAlt, borderRadius: radius.card,
    borderWidth: 1, borderColor: 'rgba(30,58,95,0.08)',
    paddingHorizontal: 14, paddingVertical: 12,
    minHeight: 72, textAlignVertical: 'top',
  },
  customFooterRow: {
    flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between',
    marginTop: 10,
  },
  customCount: { fontFamily: fonts.sans, fontSize: 11, color: colors.muted },
  customSubmitBtn: {
    backgroundColor: colors.accentBg, borderRadius: radius.pill,
    paddingHorizontal: 18, paddingVertical: 10,
    minWidth: 92, alignItems: 'center',
  },
  customSubmitBtnDisabled: { opacity: 0.4 },
  customSubmitBtnText: { fontFamily: fonts.sansMedium, fontSize: 13, color: colors.accentFg },
  })
}
