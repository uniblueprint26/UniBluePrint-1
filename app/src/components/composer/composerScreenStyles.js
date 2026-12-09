import { StyleSheet } from 'react-native'
import { fonts, radius, spacing } from '../../constants/theme'

export function composerStyles(colors) {
  return StyleSheet.create({
    header: {
      backgroundColor: colors.surface,
      paddingHorizontal: spacing.md, paddingVertical: 14,
      flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between',
      borderBottomWidth: 1, borderBottomColor: colors.border,
    },
    headerTitle: { fontFamily: fonts.serif, fontSize: 18, color: colors.textPrimary },
    closeBtn: {
      width: 30, height: 30, borderRadius: 15,
      backgroundColor: colors.background, alignItems: 'center', justifyContent: 'center',
    },

    sheetHandle: {
      alignSelf: 'center', width: 40, height: 4, borderRadius: 2,
      backgroundColor: colors.border, marginTop: 10,
    },
    sheetHeader: {
      flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between',
      paddingHorizontal: 22, paddingTop: 14, paddingBottom: 22,
    },
    sheetTitle: { fontFamily: fonts.serif, fontSize: 32, color: colors.textPrimary },
    pickLabel: {
      fontFamily: fonts.sansSemiBold, fontSize: 11, color: colors.textSecondary,
      textTransform: 'uppercase', letterSpacing: 1, marginTop: 34, marginBottom: 14,
    },
    continueBar: {
      paddingHorizontal: 22, paddingTop: 14,
      borderTopWidth: 1, borderTopColor: colors.divider, backgroundColor: colors.surface,
    },
    backdrop: { flex: 1, backgroundColor: colors.overlay, justifyContent: 'flex-end' },
    audienceSheet: {
      backgroundColor: colors.surface, borderTopLeftRadius: 24, borderTopRightRadius: 24,
      paddingHorizontal: 22, paddingTop: 12,
    },
    sheetHandleInline: {
      alignSelf: 'center', width: 40, height: 4, borderRadius: 2,
      backgroundColor: colors.border, marginBottom: 16,
    },
    audienceSheetTitle: { fontFamily: fonts.serif, fontSize: 22, color: colors.textPrimary, marginBottom: 16 },

    postingAs: {
      flexDirection: 'row', alignItems: 'center', gap: spacing.sm,
      paddingHorizontal: spacing.md, paddingTop: 16, paddingBottom: 4,
    },
    avatar: {
      width: 22, height: 22, borderRadius: 11,
      backgroundColor: colors.accentBg, alignItems: 'center', justifyContent: 'center',
    },
    avatarText: { fontFamily: fonts.sansBold, fontSize: 11, color: colors.accentFg },
    postingAsText: { flex: 1, fontFamily: fonts.sans, fontSize: 12, color: colors.textSecondary },

    body: { paddingHorizontal: spacing.md, paddingTop: 20 },
    sectionLabel: {
      fontFamily: fonts.sansSemiBold, fontSize: 11, color: colors.textSecondary,
      textTransform: 'uppercase', letterSpacing: 0.8, marginBottom: 10,
    },

    moodGroup: { marginBottom: 20 },
    moodGroupTitle: {
      fontFamily: fonts.sansSemiBold, fontSize: 13, color: colors.textPrimary, marginBottom: 10,
    },
    moodGrid: { flexDirection: 'row', flexWrap: 'wrap', gap: 10 },
    moreBtn: {
      flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 6,
      alignSelf: 'center', paddingVertical: 8, paddingHorizontal: 14, marginBottom: 14,
    },
    moreBtnText: { fontFamily: fonts.sansMedium, fontSize: 12.5, color: colors.textSecondary },
    moodChip: {
      width: '31.2%', borderRadius: 12, borderWidth: 1.5,
      paddingVertical: 11, paddingHorizontal: 4,
      alignItems: 'center', gap: 4,
    },
    moodEmoji: { fontSize: 20, lineHeight: 22 },
    moodLabel: { fontFamily: fonts.sansSemiBold, fontSize: 11, textAlign: 'center' },

    textArea: {
      borderWidth: 1, borderColor: colors.border, borderRadius: 12,
      padding: 12, fontFamily: fonts.sans, fontSize: 14, color: colors.textPrimary,
      backgroundColor: colors.surface, minHeight: 90, textAlignVertical: 'top',
    },
    charCount: { fontFamily: fonts.sans, fontSize: 11, color: colors.textTertiary, textAlign: 'right', marginTop: 4 },

    dropzone: {
      borderWidth: 2, borderColor: colors.border, borderStyle: 'dashed',
      borderRadius: 12, paddingVertical: 30, paddingHorizontal: 16,
      alignItems: 'center', gap: 8, marginBottom: 16,
    },
    dropzoneTitle: { fontFamily: fonts.sansSemiBold, fontSize: 13, color: colors.textPrimary },
    dropzoneSub: { fontFamily: fonts.sans, fontSize: 11, color: colors.textTertiary },

    photoPreviewWrap: { marginBottom: 16, alignItems: 'center', gap: 10 },
    photoPreview: { width: '100%', height: 240, borderRadius: 12, backgroundColor: colors.border },
    // Clip has no inline video playback (no video-player dependency pulled
    // in for this build) — a dark placeholder with a centered play glyph
    // stands in for the preview, same visual language as the feed's own
    // Clip badge (see components/feed/FeedKit.jsx's planned Clip card).
    clipPreview: {
      width: '100%', height: 240, borderRadius: 12,
      backgroundColor: colors.surfaceSunk,
      alignItems: 'center', justifyContent: 'center', gap: 10,
    },
    clipPlayBadge: {
      width: 44, height: 44, borderRadius: 22,
      backgroundColor: 'rgba(0,0,0,0.45)',
      alignItems: 'center', justifyContent: 'center',
    },
    clipPreviewText: { fontFamily: fonts.sansMedium, fontSize: 12, color: colors.textSecondary },
    changePhotoBtn: {
      flexDirection: 'row', alignItems: 'center', gap: 6,
      borderRadius: radius.pill, borderWidth: 1, borderColor: colors.border,
      paddingHorizontal: 14, paddingVertical: 8,
    },
    changePhotoBtnText: { fontFamily: fonts.sansMedium, fontSize: 12, color: colors.textPrimary },

    errorText: {
      fontFamily: fonts.sans, fontSize: 12, color: colors.destructive,
      textAlign: 'center', marginTop: 10, marginHorizontal: spacing.md,
    },

    postBtn: {
      backgroundColor: colors.accentBg, borderRadius: radius.pill,
      paddingVertical: 14, alignItems: 'center',
    },
    postBtnDisabled: { opacity: 0.45 },
    postBtnRow: { flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 10 },
    postingRow: { flexDirection: 'row', alignItems: 'center', gap: 10 },

    sectionHint: { fontFamily: fonts.sans, fontSize: 13, color: colors.textSecondary, marginTop: -2, marginBottom: 16 },
    liveNote: {
      marginTop: 28, padding: 16, borderRadius: 16,
      backgroundColor: colors.background, borderWidth: 1, borderColor: colors.border, gap: 14,
    },
    liveNoteRow: { flexDirection: 'row', gap: 12 },
    liveNoteText: { flex: 1, fontFamily: fonts.sans, fontSize: 13.5, lineHeight: 20, color: colors.textSecondary },
    liveNoteBold: { fontFamily: fonts.sansSemiBold, color: colors.textPrimary },
    archiveLink: { flexDirection: 'row', alignItems: 'center', gap: 8, alignSelf: 'flex-start', paddingVertical: 4 },
    archiveLinkText: { fontFamily: fonts.sansSemiBold, fontSize: 13, color: colors.textSecondary },
    postBtnText: { fontFamily: fonts.sansBold, fontSize: 15, color: colors.accentFg },
  })
}
