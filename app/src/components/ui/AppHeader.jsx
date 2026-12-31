import { View, Text, TouchableOpacity, StyleSheet, useWindowDimensions } from 'react-native'
import { useSafeAreaInsets } from 'react-native-safe-area-context'
import { Search, CalendarDays, Bell, ChevronLeft, Menu } from 'lucide-react-native'
import { fonts, smooth } from '../../constants/theme'
import { useTheme } from '../../context/ThemeContext'
import HeroGrid from './HeroGrid'
import { goToHome, openInHomeStack, openMenu } from '../../navigation/helpers'
import { useSafeGoBack } from '../../hooks/useSafeGoBack'

// The one top bar for every main screen. Founder decision 2026-12-20: menu and
// Search on the left, "UniBlueprint" in the middle, Calendar and Notifications on
// the right. Budgeting is no longer in the bar (it is in the menu, and in Next up on
// Home). Live is not in the header. The screen's own name is NOT shown here: render
// it as a large serif title in the page with <PageTitle> so the wordmark never gets replaced.
//
// `showBack` swaps the left side for a back chevron on pushed screens.
// `showMenu` (on by default) adds the menu button next to Search. It opens the full screen glass menu.
// `onHero` (on by default) draws the bar on the navy hero: hero navy fill, cream icons, no line. Pass
// onHero={false} for the old cream bar.
export default function AppHeader({
  navigation,
  unreadCount = 0,
  showBack = false,
  showMenu = true,
  onHero = true,
  onSearch,
  onCalendar,
  onBell,
  style,
}) {
  const insets = useSafeAreaInsets()
  const { colors } = useTheme()
  const safeGoBack = useSafeGoBack(navigation)
  const { width } = useWindowDimensions()
  // Two icons sit on each side, so the sides stay equal and the wordmark is truly centred. Phone widths get a slightly tighter button so the
  // wordmark never truncates at 360px.
  // Looks audit: at 320 wide the wordmark still clipped ('UniBlue...'), so the
  // narrowest phones get a smaller wordmark and tighter buttons.
  const btn = width >= 380 ? 40 : width >= 340 ? 36 : 34
  const side = btn * 2
  const wordSize = width >= 380 ? 22 : width >= 340 ? 20 : 17

  const search = onSearch || (() => openInHomeStack(navigation, 'Search'))
  const calendar = onCalendar || (() => openInHomeStack(navigation, 'Calendar'))
  const bell = onBell || (() => openInHomeStack(navigation, 'Notifications'))

  const ink = onHero ? colors.chromeFg : colors.textPrimary
  const barBg = onHero ? colors.chromeBg : colors.surface

  return (
    <View style={[s.bar, { paddingTop: insets.top + 6, backgroundColor: barBg, borderBottomColor: colors.border, borderBottomWidth: onHero ? 0 : StyleSheet.hairlineWidth }, style]}>
      <View style={[s.side, { width: side }]}>
        {showBack ? (
          <IconBtn btn={btn} back label="Go back" onPress={safeGoBack}><ChevronLeft size={24} color={ink} strokeWidth={1.8} /></IconBtn>
        ) : (
          <>
            {showMenu && <IconBtn btn={btn} label="Menu" onPress={() => openMenu(navigation)}><Menu size={22} color={ink} strokeWidth={1.8} /></IconBtn>}
            <IconBtn btn={btn} label="Search" onPress={search}><Search size={20} color={ink} strokeWidth={1.8} /></IconBtn>
          </>
        )}
      </View>

      <TouchableOpacity
        style={s.center}
        activeOpacity={0.7}
        onPress={() => goToHome(navigation)}
        accessibilityRole="button"
        accessibilityLabel="UniBlueprint, go to Home"
      >
        <Text style={[s.wordmark, { color: ink, fontSize: wordSize }]} numberOfLines={1} adjustsFontSizeToFit minimumFontScale={0.8}>UniBlueprint</Text>
      </TouchableOpacity>

      <View style={[s.side, s.right, { width: side }]}>
        <IconBtn btn={btn} label="Calendar" onPress={calendar}><CalendarDays size={20} color={ink} strokeWidth={1.8} /></IconBtn>
        <IconBtn btn={btn} label={unreadCount > 0 ? `Notifications, ${unreadCount} unread` : 'Notifications'} onPress={bell}>
          <Bell size={20} color={ink} strokeWidth={1.8} />
          {unreadCount > 0 && <View style={[s.dot, { borderColor: barBg }]} />}
        </IconBtn>
      </View>
    </View>
  )
}

// The visible button is 34 to 40 wide so the wordmark never clips on small phones.
// The touch area is still at least 44 high, and the back button is 44 wide too.
function IconBtn({ children, onPress, label, btn = 40, back = false }) {
  const v = Math.max(0, Math.ceil((44 - btn) / 2))
  return (
    <TouchableOpacity
      style={[s.btn, { width: btn, height: btn }]}
      onPress={onPress}
      activeOpacity={0.7}
      hitSlop={{ top: v, bottom: v, left: back ? v : 0, right: back ? v : 0 }}
      accessibilityRole="button"
      accessibilityLabel={label}
    >
      {children}
    </TouchableOpacity>
  )
}

// Large serif page title that sits under the header, e.g. "Ad Board". It is the navy hero of the
// page: the blueprint grid, a soft rounded bottom edge, a serif title and a quiet subtitle. Anything
// passed as `right` was styled for the page colour, so in light mode it sits on a small cream chip to
// keep it readable on the navy (in dark mode the page and the hero are both navy already).
export function PageTitle({ title, subtitle, right, style }) {
  const { colors, isDark } = useTheme()
  const bg = colors.chromeBg
  // Always the full width of the screen, even inside a list with side padding. Without this
  // the navy sat in from the edges as a loose box under the header.
  const { width } = useWindowDimensions()
  return (
    <View style={[s.hero, { backgroundColor: bg, width, alignSelf: 'center' }, smooth, style]}>
      <HeroGrid bg={bg} id="titleGrid" />
      <View style={s.titleRow}>
        <View style={{ flex: 1, minWidth: 0 }}>
          <Text style={[s.title, { color: colors.chromeFg }]} numberOfLines={1} adjustsFontSizeToFit minimumFontScale={0.7} accessibilityRole="header">{title}</Text>
          {!!subtitle && <Text style={[s.subtitle, { color: 'rgba(245,240,232,0.72)' }]}>{subtitle}</Text>}
        </View>
        {right ? (isDark ? right : <View style={[s.rightChip, smooth]}>{right}</View>) : null}
      </View>
    </View>
  )
}

const s = StyleSheet.create({
  bar: {
    flexDirection: 'row', alignItems: 'center',
    paddingHorizontal: 6, paddingBottom: 8,
    borderBottomWidth: StyleSheet.hairlineWidth,
  },
  side: { flexDirection: 'row', alignItems: 'center' },
  right: { justifyContent: 'flex-end' },
  center: { flex: 1, alignItems: 'center', justifyContent: 'center', minHeight: 44 },
  wordmark: { fontFamily: fonts.serif, fontSize: 22, letterSpacing: -0.2, includeFontPadding: false },
  btn: { width: 44, height: 44, alignItems: 'center', justifyContent: 'center' },
  dot: {
    position: 'absolute', top: 7, right: 7, width: 9, height: 9, borderRadius: 6,
    backgroundColor: '#E5484D', borderWidth: 1.5,
  },
  hero: { borderBottomLeftRadius: 24, borderBottomRightRadius: 24, overflow: 'hidden', marginBottom: 14 },
  rightChip: { backgroundColor: '#F5F0E8', borderRadius: 24, padding: 4, alignItems: 'center', justifyContent: 'center' },
  titleRow: { flexDirection: 'row', alignItems: 'flex-end', gap: 12, paddingHorizontal: 16, paddingTop: 6, paddingBottom: 18 },
  title: { fontFamily: fonts.serif, fontSize: 28, lineHeight: 32, includeFontPadding: false },
  subtitle: { fontFamily: fonts.sans, fontSize: 14, marginTop: 3 },
})
