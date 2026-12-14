import { StyleSheet } from 'react-native'
import { fonts, spacing } from '../../constants/theme'

export function homeStyles(colors) {
  return StyleSheet.create({
  screen:  { flex: 1, backgroundColor: colors.background },
  layout:  { flex: 1, flexDirection: 'row' },

  // Sidebar
  sidebar: {
    width: 84,
    backgroundColor: colors.navy,
    borderRightWidth: 1,
    borderRightColor: 'rgba(245,240,232,0.09)',
  },
  sidebarLogoWrap: {
    paddingTop: 16, paddingBottom: 16, paddingHorizontal: 10,
    alignItems: 'center',
    borderBottomWidth: 1, borderBottomColor: 'rgba(245,240,232,0.09)',
  },
  // Grouped sections — a hairline divider + a tiny uppercase group label
  // between each, instead of one flat run of icons.
  navGroupDivider: {
    marginTop: 10, paddingTop: 10,
    borderTopWidth: 1, borderTopColor: 'rgba(245,240,232,0.09)',
  },
  navGroupLabel: {
    fontFamily: fonts.sansSemiBold, fontSize: 7.5,
    color: 'rgba(245,240,232,0.32)', letterSpacing: 0.6,
    textTransform: 'uppercase', textAlign: 'center',
    marginBottom: 2,
  },
  navItemOuter: {
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 15,
    paddingHorizontal: 6,
    position: 'relative',
  },
  navHighlight: {
    position: 'absolute',
    top: 4, left: 8, right: 5, bottom: 4,
    backgroundColor: 'rgba(255,255,255,0.13)',
    borderRadius: 10,
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.1)',
  },
  // A cream accent bar on the active item's leading edge — brand-matching,
  // richer than the translucent box alone.
  navAccentBar: {
    position: 'absolute',
    top: 10, bottom: 10, left: 0,
    width: 3, borderRadius: 2,
    backgroundColor: '#F5F0E8',
  },
  navLabel: {
    fontFamily: fonts.sans,
    fontSize: 11,
    color: 'rgba(245,240,232,0.5)',
    marginTop: 5,
    textAlign: 'center',
    lineHeight: 12,
  },
  navLabelActive: { color: 'rgba(245,240,232,0.92)' },

  // Main
  main: { flex: 1, backgroundColor: colors.background },
  portalSwitchRow: {
    paddingHorizontal: 14, paddingVertical: 10,
    backgroundColor: colors.surface,
    borderBottomWidth: 1, borderBottomColor: colors.divider,
    alignItems: 'flex-start',
    zIndex: 9, elevation: 9,
  },

  // THE fix for the header floating/overlapping content on native: a
  // FlatList's own `style` sizes its outer, clipped viewport — separate
  // from `contentContainerStyle`. Without an explicit flex (or fixed
  // height) on `style`, native's Yoga layout has no constraint to size the
  // list's own frame against. Always pair contentContainerStyle with an
  // explicit `style={{flex:1}}` (or equivalent) on every scrollable view
  // sitting below a fixed header — see DirectoryScreen.jsx's own
  // `scrollView` for the same note.
  mainScroll: { flex: 1 },
  centerWrap: { flex: 1, alignItems: 'center', justifyContent: 'center' },

  titleRight: { flexDirection: 'row', alignItems: 'center', gap: 10, marginBottom: 6 },
  editHome: { flexDirection: 'row', alignItems: 'center', gap: 5, paddingVertical: 6, paddingHorizontal: 4 },
  editHomeText: { fontFamily: fonts.sansMedium, fontSize: 13, color: colors.textSecondary },


  // Feed status (loading / empty / "caught up")
  feedStatusText: {
    fontFamily: fonts.sans, fontSize: 13, color: colors.muted,
    textAlign: 'center', paddingVertical: 20, paddingHorizontal: spacing.md,
  },
  feedFooterWrap: {
    flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 6,
    paddingVertical: 22,
  },
  feedFooterText: { fontFamily: fonts.sans, fontSize: 12, color: colors.light },
  })
}

