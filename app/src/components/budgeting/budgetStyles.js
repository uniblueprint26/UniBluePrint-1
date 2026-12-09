import { StyleSheet } from 'react-native'
import { fonts, spacing, radius, shadows } from '../../constants/theme'

// ─── Styles ───────────────────────────────────────────────────────────────────
export function budgetStyles(colors) {
  return StyleSheet.create({
  switchRow: { flexDirection: 'row', marginHorizontal: 16, marginTop: 8, padding: 4, borderRadius: 14 },
  switchBtn: { flex: 1, alignItems: 'center', justifyContent: 'center', paddingVertical: 12, borderRadius: 11 },
  switchText: { fontFamily: fonts.sansSemiBold, fontSize: 15 },
  bigLabel: { fontFamily: fonts.sansSemiBold, fontSize: 12, letterSpacing: 1.2, marginTop: 8 },
  bigNumber: { fontFamily: fonts.serif, fontSize: 68, lineHeight: 78, marginTop: 6 },
  bigSub: { fontFamily: fonts.sans, fontSize: 15, marginTop: 2 },
  spendBar: { flexDirection: 'row', height: 14, borderRadius: 7, overflow: 'hidden' },
  spendRow: { flexDirection: 'row', alignItems: 'center', gap: 12, paddingVertical: 14, paddingHorizontal: 4 },
  spendDot: { width: 10, height: 10, borderRadius: 5 },
  spendLabel: { flex: 1, fontFamily: fonts.sans, fontSize: 15 },
  spendValue: { fontFamily: fonts.sansBold, fontSize: 15 },
  addExpenseBig: { flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 10, height: 54, borderRadius: radius.button, backgroundColor: colors.accentBg, marginTop: spacing.lg },
  addExpenseBigText: { fontFamily: fonts.sansBold, fontSize: 16, color: colors.accentFg },
  screen: { flex: 1, backgroundColor: colors.background },
  scroll: { paddingBottom: 56 },

  // Hero
  hero: {
    backgroundColor: colors.chromeBg,
    paddingHorizontal: spacing.md,
    paddingTop: spacing.xl,
    paddingBottom: spacing.xl + spacing.sm,
  },
  heroEyebrow: { fontFamily: fonts.sansSemiBold, fontSize: 11, color: 'rgba(245,240,232,0.55)', letterSpacing: 1.2 },
  heroTitle:   { fontFamily: fonts.serif, fontSize: 30, color: colors.chromeFg, marginTop: 6, lineHeight: 38 },
  heroSub:     { fontFamily: fonts.sans, fontSize: 14, color: 'rgba(245,240,232,0.72)', marginTop: 10, lineHeight: 22 },
  heroCurator: { fontFamily: fonts.sansSemiBold, fontSize: 13, color: 'rgba(245,240,232,0.6)', marginTop: 14, lineHeight: 19 },

  // Tab selector
  tabRow: {
    flexDirection: 'row', backgroundColor: colors.surface, padding: 5,
    marginHorizontal: spacing.md, marginTop: spacing.md,
    borderRadius: radius.card, gap: 5, ...shadows.card,
  },
  tabBtn: {
    flex: 1, flexDirection: 'column', alignItems: 'center',
    justifyContent: 'center', gap: 5, paddingVertical: 10, borderRadius: radius.button,
  },
  tabBtnActive:     { backgroundColor: colors.accentBg },
  tabBtnText:       { fontFamily: fonts.sansSemiBold, fontSize: 12.5, color: colors.textPrimary, textAlign: 'center', lineHeight: 15 },
  tabBtnTextActive: { color: colors.accentFg },

  content: { paddingHorizontal: spacing.md, marginTop: spacing.lg },

  // Account type row — links out to Settings rather than editing in place
  userTypeRow: {
    flexDirection: 'row', alignItems: 'center', gap: 8,
    backgroundColor: colors.surface, borderRadius: radius.card,
    borderWidth: 1, borderColor: colors.border,
    paddingHorizontal: 16, paddingVertical: 13,
  },
  userTypeLabel:  { fontFamily: fonts.sans, fontSize: 11, color: colors.muted, marginBottom: 2 },
  userTypeValue:  { fontFamily: fonts.sansSemiBold, fontSize: 14.5, color: colors.textPrimary },
  userTypeChange: { fontFamily: fonts.sansMedium, fontSize: 12, color: colors.textPrimary, opacity: 0.65 },

  // Tracking note
  trackingNote: {
    flexDirection: 'row', alignItems: 'flex-start', gap: 8,
    marginTop: spacing.lg, paddingHorizontal: 4,
  },
  trackingNoteText: { fontFamily: fonts.sans, fontSize: 12, color: colors.muted, flex: 1, lineHeight: 17 },

  // Investment tab
  investIntro:      { padding: 18 },
  investIntroTitle: { fontFamily: fonts.serif, fontSize: 19, color: colors.textPrimary, marginBottom: 8 },
  investIntroBody:  { fontFamily: fonts.sans, fontSize: 13, color: colors.muted, lineHeight: 20 },

  // Fundamentals cards (saving vs investing, risk/reward, compounding)
  investFactCard:   { padding: 18 },
  investFactHeader: { flexDirection: 'row', alignItems: 'center', gap: 8, marginBottom: 8 },
  investFactTitle:  { fontFamily: fonts.sansSemiBold, fontSize: 15, color: colors.textPrimary },
  investFactBody:   { fontFamily: fonts.sans, fontSize: 13, color: colors.muted, lineHeight: 20 },
  investIllustration: {
    backgroundColor: colors.surfaceAlt, borderRadius: radius.card,
    padding: 14, marginVertical: 10,
  },
  investIllustrationLabel: {
    fontFamily: fonts.sansSemiBold, fontSize: 11, color: colors.goldDeep,
    letterSpacing: 0.6, marginBottom: 6,
  },
  investIllustrationBody: { fontFamily: fonts.sans, fontSize: 13, color: colors.textPrimary, lineHeight: 20 },

  // Bridge line between fundamentals and coaches
  investBridge: {
    fontFamily: fonts.sans, fontSize: 13.5, color: colors.muted, lineHeight: 21,
    marginTop: spacing.xl, marginBottom: 4, fontStyle: 'italic',
  },

  // Coach option cards
  investCard:    { padding: 16 },
  investCardTop: { flexDirection: 'row', alignItems: 'center', gap: 14 },
  investCardNameRow: { flexDirection: 'row', alignItems: 'center', gap: 8, flexWrap: 'wrap' },
  investIconWrap: {
    width: 44, height: 44, borderRadius: 10,
    backgroundColor: colors.surfaceAlt,
    alignItems: 'center', justifyContent: 'center', flexShrink: 0,
  },
  investLabel: { fontFamily: fonts.sansSemiBold, fontSize: 15, color: colors.textPrimary },
  investSub:   { fontFamily: fonts.sans, fontSize: 12, color: colors.muted, marginTop: 2 },
  investBadge: {
    backgroundColor: '#F0FDF4', borderRadius: radius.badge,
    paddingHorizontal: 8, paddingVertical: 2,
  },
  investBadgeText: {
    fontFamily: fonts.sansSemiBold, fontSize: 11, color: colors.success,
    textTransform: 'uppercase', letterSpacing: 0.4,
  },
  investDetail: {
    fontFamily: fonts.sans, fontSize: 12.5, color: colors.muted, lineHeight: 18,
    marginTop: 12, paddingTop: 12, borderTopWidth: 1, borderTopColor: colors.border,
  },

  // Strengthened risk disclosure, closing card of the Investment tab
  investRiskCard: {
    marginTop: spacing.xl, padding: 18,
    backgroundColor: '#FEF2F2', borderWidth: 1, borderColor: 'rgba(220,38,38,0.18)',
  },
  investRiskHeader: { flexDirection: 'row', alignItems: 'center', gap: 8, marginBottom: 8 },
  investRiskTitle:  { fontFamily: fonts.sansSemiBold, fontSize: 14, color: colors.destructive },
  investRiskBody:   { fontFamily: fonts.sans, fontSize: 12.5, color: colors.textPrimary, lineHeight: 19 },

  // Segment / filter
  segmentRow: {
    flexDirection: 'row', gap: 8,
    backgroundColor: colors.surface, borderRadius: radius.button,
    padding: 4, ...shadows.card,
  },
  segChip:         { flex: 1, alignItems: 'center', paddingVertical: 8, borderRadius: radius.button - 2 },
  segChipActive:   { backgroundColor: colors.accentBg },
  segChipText:     { fontFamily: fonts.sansMedium, fontSize: 13, color: colors.muted },
  segChipTextActive:{ color: colors.accentFg },
  modeChip:         { flex: 1, alignItems: 'center', paddingVertical: 8, borderRadius: radius.button - 2, backgroundColor: colors.surfaceAlt },
  modeChipActive:   { backgroundColor: colors.accentBg },
  modeChipText:     { fontFamily: fonts.sansMedium, fontSize: 13, color: colors.muted },
  modeChipTextActive:{ color: colors.accentFg },

  // Mini dashboard
  dashboard: {
    flexDirection: 'row', backgroundColor: colors.surface,
    borderRadius: radius.card, padding: spacing.md, marginTop: spacing.md,
    alignItems: 'center', ...shadows.card,
  },
  dashItem:   { flex: 1, alignItems: 'center' },
  dashLabel:  { fontFamily: fonts.sans, fontSize: 11, color: colors.muted, marginBottom: 4 },
  dashValue:  { fontFamily: fonts.serif, fontSize: 22, lineHeight: 28 },
  dashPeriod: { fontFamily: fonts.sans, fontSize: 11, color: colors.light, marginTop: 3 },
  dashDivider:{ width: 1, height: 42, backgroundColor: colors.border },

  // Empty state
  emptyState: {
    alignItems: 'center', padding: 32, marginTop: spacing.md, gap: 10,
  },
  emptyTitle: { fontFamily: fonts.serif, fontSize: 20, color: colors.textPrimary, textAlign: 'center', lineHeight: 27 },
  emptySub:   { fontFamily: fonts.sans, fontSize: 14, color: colors.muted, textAlign: 'center', lineHeight: 21 },

  // Entries section
  entriesSection: { marginTop: spacing.lg },
  entriesHeader: {
    flexDirection: 'row', alignItems: 'center', gap: 8, marginBottom: spacing.sm,
  },
  entriesTitle:      { fontFamily: fonts.sansSemiBold, fontSize: 15, color: colors.textPrimary, flex: 1 },
  entriesTotalLabel: { fontFamily: fonts.sansSemiBold, fontSize: 15, color: colors.textPrimary },
  entriesCard:       { padding: 0, overflow: 'hidden' },

  // Line item
  lineItem: {
    flexDirection: 'row', alignItems: 'center', gap: 10,
    paddingHorizontal: 14, paddingVertical: 13,
  },
  lineItemDot:     { width: 8, height: 8, borderRadius: 4, flexShrink: 0 },
  // L9: the label column gets the row's remaining space (with a floor of 0
  // so it can actually shrink instead of pushing the row wider). The amount
  // column itself stays auto-width here — it's reused by the full-width
  // "Add to Goal"/"New Goal" sheet inputs below, which shouldn't be capped —
  // see `lineItemAmountCol`, the fixed-width column used by the actual
  // income/expense list rows.
  lineItemLabel:   { flex: 1, minWidth: 0, fontFamily: fonts.sans, fontSize: 14, color: colors.textPrimary },
  lineItemInput:   { flexDirection: 'row', alignItems: 'center', gap: 2 },
  lineItemAmountCol: { flexDirection: 'row', alignItems: 'center', justifyContent: 'flex-end', gap: 2, width: 90, flexShrink: 0 },
  lineItemCurrency:{ fontFamily: fonts.sansSemiBold, fontSize: 15, color: colors.textPrimary },
  lineItemAmount:  { fontFamily: fonts.sansSemiBold, fontSize: 15, color: colors.textPrimary, minWidth: 0, flexShrink: 1, textAlign: 'right' },
  lineItemDivider: { height: 1, backgroundColor: colors.border, marginHorizontal: 14 },

  // Balance summary
  balanceSummary: {
    padding: 20, marginTop: spacing.md,
    borderLeftWidth: 4, alignItems: 'center', gap: 4,
  },
  balanceSummaryLabel:  { fontFamily: fonts.sans, fontSize: 13, color: colors.muted },
  balanceSummaryAmount: { fontFamily: fonts.serif, fontSize: 34, lineHeight: 42 },

  // Add row button
  addRowBtn: {
    flexDirection: 'row', alignItems: 'center', gap: 6,
    paddingVertical: 10, paddingHorizontal: 4, marginTop: 4,
  },
  addRowBtnText: { fontFamily: fonts.sansMedium, fontSize: 13, color: colors.textPrimary, opacity: 0.7 },

  // Goal card
  goalCard:       { padding: 16 },
  goalCardReached: { backgroundColor: '#F0FDF4', borderWidth: 1, borderColor: 'rgba(22,163,74,0.25)' },
  goalHeader:     { flexDirection: 'row', alignItems: 'center', gap: 8, marginBottom: 12 },
  goalLabel:      { fontFamily: fonts.sansSemiBold, fontSize: 14, color: colors.textPrimary, flex: 1 },
  goalDoneBadge:  { backgroundColor: colors.success, borderRadius: radius.pill, paddingHorizontal: 8, paddingVertical: 3 },
  goalDoneText:   { fontFamily: fonts.sansSemiBold, fontSize: 11, color: colors.white },
  progressTrack:  { height: 6, backgroundColor: colors.surfaceAlt, borderRadius: 3, overflow: 'hidden' },
  progressFill:   { height: 6, borderRadius: 3 },
  goalAmountsRow: { flexDirection: 'row', justifyContent: 'space-between', marginTop: 6 },
  goalPct:        { fontFamily: fonts.sans, fontSize: 11, color: colors.muted },
  goalDeadline:   { fontFamily: fonts.sans, fontSize: 11, color: colors.light, marginTop: 4, fontStyle: 'italic' },
  addToGoalBtn: {
    flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 6,
    backgroundColor: colors.accentBg, borderRadius: radius.button, paddingVertical: 11, marginTop: 14,
  },
  addToGoalBtnReached: { backgroundColor: 'rgba(22,163,74,0.12)' },
  addToGoalBtnText: { fontFamily: fonts.sansSemiBold, fontSize: 13, color: colors.accentFg },

  // Tip card
  tipCard:    { marginTop: spacing.lg, backgroundColor: colors.accentBg, padding: 18 },
  tipEyebrow: { fontFamily: fonts.sansSemiBold, fontSize: 11, color: 'rgba(245,240,232,0.55)', letterSpacing: 1, marginBottom: 6 },
  tipText:    { fontFamily: fonts.sans, fontSize: 14, color: colors.accentFg, lineHeight: 21 },

  // CourseCompass funding link
  compassLinkRow: {
    flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between',
    backgroundColor: colors.surface, borderRadius: radius.card,
    paddingHorizontal: 16, paddingVertical: 14, marginTop: spacing.sm, ...shadows.card,
  },
  compassLinkText: { fontFamily: fonts.sansSemiBold, fontSize: 13.5, color: colors.textPrimary, flex: 1, marginRight: 8 },

  // SUSI intro
  susiIntro:      { padding: 20 },
  susiIntroTitle: { fontFamily: fonts.serif, fontSize: 22, color: colors.textPrimary, marginBottom: 10 },
  susiIntroBody:  { fontFamily: fonts.sans, fontSize: 14, color: colors.muted, lineHeight: 22 },

  // SUSI grant cards
  susiGrantCard:  { padding: 18 },
  susiGrantType:  { fontFamily: fonts.sansSemiBold, fontSize: 15, color: colors.textPrimary, marginBottom: 8 },
  susiGrantDesc:  { fontFamily: fonts.sans, fontSize: 13, color: colors.muted, lineHeight: 20 },
  susiRates:      { marginTop: 14, backgroundColor: colors.surfaceAlt, borderRadius: radius.button, overflow: 'hidden' },
  susiRateRow: {
    flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center',
    paddingHorizontal: 14, paddingVertical: 10,
    borderBottomWidth: 1, borderBottomColor: 'rgba(30,58,95,0.07)',
  },
  susiRateLabel:  { fontFamily: fonts.sans, fontSize: 12, color: colors.textPrimary },
  susiRateValue:  { fontFamily: fonts.sansSemiBold, fontSize: 13, color: colors.textPrimary },
  susiRateNote:   { fontFamily: fonts.sans, fontSize: 11, color: colors.light, marginTop: 8, fontStyle: 'italic' },

  // Key term cards
  termCard:   { padding: 14 },
  termHeader: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  termName:   { fontFamily: fonts.sansSemiBold, fontSize: 14, color: colors.textPrimary, flex: 1 },
  termPlain:  { fontFamily: fonts.sans, fontSize: 13, color: colors.muted, lineHeight: 20, marginTop: 10 },

  // SUSI estimator
  estimatorDisclaimer: {
    flexDirection: 'row', gap: 8, backgroundColor: '#FEF3C7',
    borderRadius: radius.button, padding: 12,
    borderWidth: 1, borderColor: 'rgba(146,64,14,0.2)',
    marginBottom: spacing.md,
  },
  estimatorDisclaimerText: { fontFamily: fonts.sans, fontSize: 12, color: '#92400E', flex: 1, lineHeight: 18 },
  estimatorCard:   { padding: 18 },
  estimatorFieldLabel: { fontFamily: fonts.sansMedium, fontSize: 13, color: colors.textPrimary, marginBottom: 10 },
  estimatorInput:  {
    borderWidth: 1.5, borderColor: colors.border, borderRadius: radius.button,
    paddingHorizontal: 14, height: 48,
  },
  depRow:      { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  depChip:     {
    paddingHorizontal: 14, paddingVertical: 9,
    borderRadius: radius.button, backgroundColor: colors.surfaceAlt,
    borderWidth: 1, borderColor: colors.border,
  },
  depChipActive:    { backgroundColor: colors.accentBg, borderColor: colors.accentBg },
  depChipText:      { fontFamily: fonts.sansMedium, fontSize: 13, color: colors.muted },
  depChipTextActive:{ color: colors.accentFg },
  estimateBtn: {
    backgroundColor: colors.accentBg, borderRadius: radius.button,
    height: 50, alignItems: 'center', justifyContent: 'center', marginTop: spacing.md,
  },
  estimateBtnText: { fontFamily: fonts.sansSemiBold, fontSize: 15, color: colors.accentFg },

  // SUSI result
  resultCard:     { padding: 20, marginTop: spacing.md, borderLeftWidth: 4, borderLeftColor: colors.success },
  resultCardOver: { borderLeftColor: colors.muted },
  resultAmount:   { alignItems: 'flex-start', marginBottom: 12 },
  resultAmtLabel: { fontFamily: fonts.sans, fontSize: 11, color: colors.muted, marginBottom: 4 },
  resultAmtValue: { fontFamily: fonts.serif, fontSize: 30, color: colors.textPrimary },
  resultAmtSub:   { fontFamily: fonts.sans, fontSize: 11, color: colors.muted, marginTop: 3 },
  resultNote:     { fontFamily: fonts.sansMedium, fontSize: 14, color: colors.textPrimary, lineHeight: 21 },
  resultDisclaimer:{ fontFamily: fonts.sans, fontSize: 11, color: colors.light, marginTop: 10, lineHeight: 16, fontStyle: 'italic' },

  // Application checklist
  checklistCard:      { padding: 0, overflow: 'hidden' },
  checklistRow:       { flexDirection: 'row', alignItems: 'flex-start', gap: 12, padding: 14 },
  checklistRowBorder: { borderBottomWidth: 1, borderBottomColor: colors.border },
  checklistText:      { fontFamily: fonts.sans, fontSize: 13, color: colors.textPrimary, flex: 1, lineHeight: 20 },
  checklistTextDone:  { color: colors.muted, textDecorationLine: 'line-through' },

  // SUSI CTA
  susiCta: {
    flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between',
    backgroundColor: colors.accentBg, borderRadius: radius.card,
    padding: 20, marginTop: spacing.lg,
  },
  susiCtaLabel: { fontFamily: fonts.sans, fontSize: 12, color: 'rgba(245,240,232,0.6)', marginBottom: 2 },
  susiCtaTitle: { fontFamily: fonts.serif, fontSize: 22, color: colors.accentFg },

  // Other Grants & Schemes
  schemesIntro: { fontFamily: fonts.sans, fontSize: 13, color: colors.muted, lineHeight: 19, marginBottom: 12 },
  schemeCard:     { padding: 18 },
  schemeName:     { fontFamily: fonts.serif, fontSize: 17, color: colors.textPrimary, marginBottom: 4 },
  schemeForWho:   { fontFamily: fonts.sansSemiBold, fontSize: 12, color: colors.muted, marginBottom: 10 },
  schemeDesc:     { fontFamily: fonts.sans, fontSize: 13, color: colors.muted, lineHeight: 19 },
  schemeLinkRow:  { flexDirection: 'row', alignItems: 'center', gap: 5, marginTop: 12 },
  schemeLinkText: { fontFamily: fonts.sansSemiBold, fontSize: 12, color: colors.textPrimary },
  })
}

// ─── Bottom sheet styles (Add to Goal / Add Goal) ──────────────────────────
export function budgetSheetStyles(colors) {
  return StyleSheet.create({
  backdrop: { flex: 1, backgroundColor: 'rgba(15,23,42,0.5)', justifyContent: 'flex-end' },
  sheet: {
    backgroundColor: colors.surface, borderTopLeftRadius: 22, borderTopRightRadius: 22,
    padding: spacing.lg, paddingBottom: 34, maxHeight: '90%',
  },
  headerRow: { flexDirection: 'row', alignItems: 'flex-start', justifyContent: 'space-between' },
  title: { fontFamily: fonts.serif, fontSize: 19, color: colors.textPrimary, flex: 1, marginRight: 12 },
  label: { fontFamily: fonts.sansSemiBold, fontSize: 11, color: colors.muted, textTransform: 'uppercase', letterSpacing: 0.5, marginBottom: 8, marginTop: 4 },
  input: {
    backgroundColor: colors.surfaceAlt, borderRadius: radius.card,
    borderWidth: 1, borderColor: 'rgba(30,58,95,0.1)',
    paddingHorizontal: 14, paddingVertical: 12,
    fontFamily: fonts.sans, fontSize: 14, color: colors.textPrimary,
  },
  amountInput: {
    backgroundColor: colors.surfaceAlt, borderRadius: radius.card,
    borderWidth: 1.5, borderColor: 'rgba(30,58,95,0.12)',
    paddingHorizontal: 14, height: 56,
  },
  hint: { fontFamily: fonts.sans, fontSize: 12, color: colors.light, marginTop: 10, lineHeight: 17 },
  error: { fontFamily: fonts.sans, fontSize: 12, color: colors.destructive, marginTop: 14 },
  iconRow: { flexDirection: 'row', flexWrap: 'wrap', gap: 10 },
  iconChip: {
    width: 42, height: 42, borderRadius: 12, alignItems: 'center', justifyContent: 'center',
    backgroundColor: colors.surfaceAlt, borderWidth: 1.3, borderColor: 'rgba(30,58,95,0.12)',
  },
  iconChipActive: { backgroundColor: colors.accentBg, borderColor: colors.accentBg },
  submitBtn: {
    flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 8,
    backgroundColor: colors.accentBg, borderRadius: radius.button, paddingVertical: 15, marginTop: 22,
  },
  submitBtnText: { fontFamily: fonts.sansSemiBold, fontSize: 15, color: colors.accentFg },
  chipRow: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  chip: {
    paddingHorizontal: 14, paddingVertical: 9, borderRadius: radius.pill,
    backgroundColor: colors.surfaceAlt, borderWidth: 1, borderColor: colors.border,
  },
  chipActive: { backgroundColor: colors.accentBg, borderColor: colors.accentBg },
  chipText: { fontFamily: fonts.sansMedium, fontSize: 13, color: colors.textPrimary },
  chipTextActive: { color: colors.accentFg },
  })
}

