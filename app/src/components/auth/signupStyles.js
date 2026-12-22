import { StyleSheet } from 'react-native'
import { fonts, spacing, radius, shadows } from '../../constants/theme'

export function dotStyles(colors) {
  return StyleSheet.create({
  row:      { flexDirection: 'row', gap: 10, marginBottom: spacing.lg },
  pip:      { flex: 1, height: 5, borderRadius: 3, backgroundColor: colors.border },
  pipDone:  { backgroundColor: colors.accentBg },
  })
}

// ── Field wrapper ─────────────────────────────────────────────────────────────

export function signupStyles(colors) {
  return StyleSheet.create({
  screen: { flex: 1, backgroundColor: colors.background },
  scroll: { flexGrow: 1 },

  header: {
    backgroundColor: colors.background,
    paddingHorizontal: spacing.md,
    paddingBottom: 12,
    flexDirection: 'row',
    alignItems: 'center',
  },
  headerLogo: { flex: 1, alignItems: 'center' },
  backBtn: { width: 44, height: 44, alignItems: 'center', justifyContent: 'center' },
  logo: { fontFamily: fonts.serif, fontSize: 20, color: colors.chromeFg },

  body: { paddingHorizontal: spacing.md, paddingTop: spacing.md },

  stepLabel: { fontFamily: fonts.sansSemiBold, fontSize: 11, color: colors.muted, textTransform: 'uppercase', letterSpacing: 0.8, marginBottom: 6 },
  title:     { fontFamily: fonts.serif, fontSize: 30, color: colors.textPrimary, lineHeight: 36 },
  sub:       { fontFamily: fonts.sans, fontSize: 15, color: colors.muted, marginTop: 6, lineHeight: 22 },

  errorBanner: {
    flexDirection: 'row', alignItems: 'flex-start', gap: 10,
    backgroundColor: colors.errorBg, borderRadius: radius.button,
    borderWidth: 1, borderColor: '#FCA5A5',
    padding: 12, marginBottom: spacing.md,
  },
  errorText: { fontFamily: fonts.sans, fontSize: 13, color: colors.errorText, flex: 1, lineHeight: 19 },

  field: { marginTop: spacing.lg },
  label: { fontFamily: fonts.sansSemiBold, fontSize: 13, color: colors.textPrimary, marginBottom: 8 },

  inputWrap: {
    flexDirection: 'row', alignItems: 'center',
    backgroundColor: colors.surface, borderRadius: radius.button,
    paddingHorizontal: 14, minHeight: 52,
    borderWidth: 1, borderColor: colors.border,
    ...shadows.card,
  },
  inputWrapOpen: {
    borderBottomLeftRadius: 0, borderBottomRightRadius: 0,
    borderBottomColor: 'transparent',
  },
  input: { flex: 1, fontFamily: fonts.sans, fontSize: 15, color: colors.textPrimary, paddingVertical: 14 },

  // Date of birth — three plain numeric fields (see the field's own comment
  // above for why not a native picker)
  dobRow:       { flexDirection: 'row', gap: 10 },
  dobInputWrap: { justifyContent: 'center', paddingHorizontal: 0, minWidth: 0 },
  dobInput:     { flex: 1, minWidth: 0, width: '100%', fontSize: 16, fontFamily: fonts.sansSemiBold, paddingVertical: 14 },
  dobHint:      { fontFamily: fonts.sans, fontSize: 12, color: colors.muted, marginTop: 8, lineHeight: 17 },

  shortBadge: {
    backgroundColor: colors.accentBg, borderRadius: 6,
    paddingHorizontal: 8, paddingVertical: 4, marginLeft: 6,
  },
  shortBadgeText: { fontFamily: fonts.sansSemiBold, fontSize: 11, color: colors.accentFg },

  // Institution dropdown
  instDropdown: {
    backgroundColor: colors.surface,
    borderWidth: 1, borderTopWidth: 0,
    borderColor: colors.border,
    borderBottomLeftRadius: radius.button,
    borderBottomRightRadius: radius.button,
    ...shadows.elevated,
  },
  instItem: {
    flexDirection: 'row', alignItems: 'center', gap: 12,
    paddingHorizontal: 14, paddingVertical: 12,
  },
  instItemDivider: { borderBottomWidth: 1, borderBottomColor: 'rgba(30,58,95,0.06)' },
  instItemSelected: { backgroundColor: 'rgba(30,58,95,0.04)' },
  instItemShort: {
    flexShrink: 0, minWidth: 48, maxWidth: 120,
    backgroundColor: colors.background, borderRadius: 6,
    paddingHorizontal: 8, paddingVertical: 4,
    alignItems: 'center',
  },
  instItemShortText: { fontFamily: fonts.sansSemiBold, fontSize: 11, color: colors.textPrimary },
  instItemName: { fontFamily: fonts.sansMedium, fontSize: 14, color: colors.textPrimary },
  instItemCity: { fontFamily: fonts.sans, fontSize: 11, color: colors.muted, marginTop: 1 },

  instHint: {
    backgroundColor: colors.surface,
    borderWidth: 1, borderTopWidth: 0,
    borderColor: colors.border,
    borderBottomLeftRadius: radius.button, borderBottomRightRadius: radius.button,
    paddingHorizontal: 14, paddingVertical: 12,
  },
  instHintText: { fontFamily: fonts.sans, fontSize: 13, color: colors.light, fontStyle: 'italic' },

  // Info card (PLC note)
  infoCard: {
    backgroundColor: colors.infoTint, borderRadius: radius.card,
    padding: 14, marginTop: spacing.md,
    borderWidth: 1, borderColor: colors.border,
  },
  // infoCard's background is a fixed pale blue in both modes — needs a
  // fixed dark text color, not textPrimary (cream in dark mode).
  infoText: { fontFamily: fonts.sans, fontSize: 13, color: colors.navy, lineHeight: 20 },

  // Situation selector
  groupLabel: {
    fontFamily: fonts.sansSemiBold, fontSize: 12, color: colors.textSecondary,
    textTransform: 'uppercase', letterSpacing: 1.1, marginTop: spacing.lg, marginBottom: 10, marginLeft: 4,
  },
  situationGroup: {
    backgroundColor: colors.surface, borderRadius: 20, overflow: 'hidden',
    borderWidth: 1, borderColor: colors.border,
  },
  situationRow: {
    flexDirection: 'row', alignItems: 'center', gap: 14,
    paddingHorizontal: 18, paddingVertical: 17, minHeight: 58,
  },
  situationRowDivider: { borderTopWidth: StyleSheet.hairlineWidth, borderTopColor: colors.border },
  situationRowActive: { backgroundColor: colors.tabFill },
  situationList: { gap: 10, marginTop: spacing.lg },
  situationCard: {
    flexDirection: 'row', alignItems: 'center', gap: 14,
    backgroundColor: colors.surface, borderRadius: radius.card,
    borderWidth: 1.5, borderColor: colors.border,
    paddingHorizontal: 16, paddingVertical: 14,
    ...shadows.card,
  },
  situationCardActive: {
    borderColor: colors.accentBg,
    backgroundColor: 'rgba(30,58,95,0.04)',
  },
  situationLabel: { fontFamily: fonts.sansSemiBold, fontSize: 15, color: colors.textPrimary, marginBottom: 2 },
  situationLabelActive: { color: colors.textPrimary },
  situationSub: { fontFamily: fonts.sans, fontSize: 12, color: colors.muted, lineHeight: 17 },
  situationSubActive: { color: colors.muted },
  situationRadio: {
    width: 22, height: 22, borderRadius: 12,
    borderWidth: 1.5, borderColor: colors.light,
    alignItems: 'center', justifyContent: 'center', flexShrink: 0,
  },
  situationRadioActive: { backgroundColor: colors.accentBg, borderColor: colors.accentBg },

  termsRow: { flexDirection: 'row', alignItems: 'flex-start', gap: 10, marginTop: spacing.lg },
  termsCheckbox: {
    width: 20, height: 20, borderRadius: 6, marginTop: 1,
    borderWidth: 1.5, borderColor: 'rgba(30,58,95,0.25)',
    alignItems: 'center', justifyContent: 'center', flexShrink: 0,
  },
  termsCheckboxOn: { backgroundColor: colors.accentBg, borderColor: colors.accentBg },
  terms: { flex: 1, fontFamily: fonts.sans, fontSize: 12, color: colors.muted, lineHeight: 18 },
  termsLink: { fontFamily: fonts.sansMedium, color: colors.textPrimary, textDecorationLine: 'underline' },

  primaryBtn: {
    backgroundColor: colors.accentBg, borderRadius: radius.button,
    height: 54, alignItems: 'center', justifyContent: 'center',
    marginTop: spacing.lg,
  },
  primaryBtnText: { fontFamily: fonts.sansSemiBold, fontSize: 16, color: colors.accentFg },

  secondaryBtn: { alignItems: 'center', marginTop: spacing.lg },
  secondaryBtnText: { fontFamily: fonts.sansMedium, fontSize: 14, color: colors.textPrimary },

  skipBtn: { alignItems: 'center', marginTop: spacing.md },
  skipBtnText: { fontFamily: fonts.sans, fontSize: 14, color: colors.muted },

  // Trade category badges in apprenticeship dropdown
  tradeCategoryBadge: { flexShrink: 0, borderRadius: 6, paddingHorizontal: 8, paddingVertical: 4, alignItems: 'center', minWidth: 52 },
  tradeCraft:         { backgroundColor: colors.infoTint },
  tradeConsortium:    { backgroundColor: colors.successBg },
  // tradeCraft/tradeConsortium are both fixed pale backgrounds — this text
  // needs a fixed dark color too, not textPrimary.
  tradeCategoryText:  { fontFamily: fonts.sansSemiBold, fontSize: 11, color: colors.navy },

  // Step 3 shared sections
  sectionDivider:  { height: 1, backgroundColor: 'rgba(30,58,95,0.08)', marginVertical: spacing.xl },
  sectionLabel:    { fontFamily: fonts.sansSemiBold, fontSize: 15, color: colors.textPrimary, marginBottom: 4 },
  sectionSub:      { fontFamily: fonts.sans, fontSize: 13, color: colors.muted, lineHeight: 19, marginBottom: spacing.md },

  // Interest chips
  chipGrid:        { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  chipCount:       { fontFamily: fonts.sans, fontSize: 12, color: colors.muted, marginTop: 10, textAlign: 'right' },
  chip: {
    borderRadius: 20, paddingHorizontal: 13, paddingVertical: 7,
    backgroundColor: colors.surface,
    borderWidth: 1, borderColor: 'rgba(30,58,95,0.15)',
  },
  chipActive:      { backgroundColor: colors.accentBg, borderColor: colors.accentBg },
  chipDisabled:    { opacity: 0.35 },
  chipText:        { fontFamily: fonts.sansMedium, fontSize: 13, color: colors.textPrimary },
  chipTextActive:  { color: colors.accentFg },

  // Add-your-own custom interest
  customInterestRow: { flexDirection: 'row', gap: 8, alignItems: 'center', marginTop: 12 },
  customInterestInput: {
    flex: 1, backgroundColor: colors.surface, borderRadius: 20,
    borderWidth: 1, borderColor: 'rgba(30,58,95,0.15)',
    paddingHorizontal: 14, paddingVertical: 10,
    fontFamily: fonts.sans, fontSize: 13, color: colors.textPrimary,
  },
  customInterestAddBtn: {
    backgroundColor: colors.accentBg, borderRadius: 20,
    paddingHorizontal: 16, paddingVertical: 10,
  },
  customInterestAddBtnText: { fontFamily: fonts.sansSemiBold, fontSize: 13, color: colors.accentFg },

  // Availability (status) multi-select
  statusOption: {
    flexDirection: 'row', alignItems: 'center', gap: 14,
    backgroundColor: colors.surface, borderRadius: radius.card,
    borderWidth: 1.5, borderColor: colors.border,
    paddingHorizontal: 16, paddingVertical: 14,
    ...shadows.card,
  },
  statusOptionActive:       { borderColor: colors.accentBg, backgroundColor: 'rgba(30,58,95,0.04)' },
  statusOptionLabel:        { fontFamily: fonts.sansSemiBold, fontSize: 14, color: colors.textPrimary, marginBottom: 2 },
  statusOptionLabelActive:  { color: colors.textPrimary },
  statusOptionSub:          { fontFamily: fonts.sans, fontSize: 12, color: colors.muted, lineHeight: 17 },
  statusCheck: {
    width: 22, height: 22, borderRadius: 4,
    borderWidth: 2, borderColor: 'rgba(30,58,95,0.20)',
    alignItems: 'center', justifyContent: 'center', flexShrink: 0,
  },
  statusCheckActive: { backgroundColor: colors.accentBg, borderColor: colors.accentBg },
  })
}

