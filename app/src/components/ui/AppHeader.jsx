import { View, Text, TouchableOpacity, StyleSheet, useWindowDimensions } from 'react-native'
import { useSafeAreaInsets } from 'react-native-safe-area-context'
import { Search, CalendarDays, Wallet, Bell, ChevronLeft, Menu } from 'lucide-react-native'
import { fonts } from '../../constants/theme'
import { useTheme } from '../../context/ThemeContext'
import { goToHome, openInHomeStack, openMenu } from '../../navigation/helpers'
import { useSafeGoBack } from '../../hooks/useSafeGoBack'

// The one top bar for every main screen (founder decision 2026-11-17):
// "UniBlueprint" in the middle, Search on the left, Calendar, Budget and
// Notifications on the right (the Budget wallet opens Budgeting when that route
// exists, otherwise it does nothing). Live is not in the header. The screen's own name is NOT shown here: render it as a large
// serif title in the page with <PageTitle> so the wordmark never gets replaced.
//
// `showBack` swaps Search for a back chevron on pushed screens.
// `showMenu` adds the menu button next to Search (Home only). It opens the full screen glass menu.
export default function AppHeader({
  navigation,
  unreadCount = 0,
  showBack = false,
  showMenu = false,
  onSearch,
  onCalendar,
  onBudget,
  onBell,
  style,
}) {
  const insets = useSafeAreaInsets()
  const { colors } = useTheme()
  const safeGoBack = useSafeGoBack(navigation)
  const { width } = useWindowDimensions()
  // Three icons sit on the right, so the sides must stay equal to keep the
  // wordmark truly centred. Phone widths get a slightly tighter button so the
  // wordmark never truncates at 360px.
  // Looks audit: at 320 wide the wordmark still clipped ('UniBlue...'), so the
  // narrowest phones get a smaller wordmark and tighter buttons.
  const btn = width >= 380 ? 40 : width >= 340 ? 36 : 34
  const side = btn * 3
  const wordSize = width >= 380 ? 22 : width >= 340 ? 20 : 17

  const search = onSearch || (() => openInHomeStack(navigation, 'Search'))
  const calendar = onCalendar || (() => openInHomeStack(navigation, 'Calendar'))
  const budget = onBudget || (() => openInHomeStack(navigation, 'Budgeting'))
  const bell = onBell || (() => openInHomeStack(navigation, 'Notifications'))

  return (
    <View style={[s.bar, { paddingTop: insets.top + 6, backgroundColor: colors.surface, borderBottomColor: colors.border }, style]}>
      <View style={[s.side, { width: side }]}>
        {showBack ? (
          <IconBtn btn={btn} back label="Go back" onPress={safeGoBack}><ChevronLeft size={24} color={colors.textPrimary} strokeWidth={1.8} /></IconBtn>
        ) : (
          <>
            {showMenu && <IconBtn btn={btn} label="Menu" onPress={() => openMenu(navigation)}><Menu size={22} color={colors.textPrimary} strokeWidth={1.8} /></IconBtn>}
            <IconBtn btn={btn} label="Search" onPress={search}><Search size={20} color={colors.textPrimary} strokeWidth={1.8} /></IconBtn>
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
        <Text style={[s.wordmark, { color: colors.textPrimary, fontSize: wordSize }]} numberOfLines={1} adjustsFontSizeToFit minimumFontScale={0.8}>UniBlueprint</Text>
      </TouchableOpacity>

      <View style={[s.side, s.right, { width: side }]}>
        <IconBtn btn={btn} label="Calendar" onPress={calendar}><CalendarDays size={20} color={colors.textPrimary} strokeWidth={1.8} /></IconBtn>
        <IconBtn btn={btn} label="Budget" onPress={budget}><Wallet size={20} color={colors.textPrimary} strokeWidth={1.8} /></IconBtn>
        <IconBtn btn={btn} label={unreadCount > 0 ? `Notifications, ${unreadCount} unread` : 'Notifications'} onPress={bell}>
          <Bell size={20} color={colors.textPrimary} strokeWidth={1.8} />
          {unreadCount > 0 && <View style={[s.dot, { borderColor: colors.surface }]} />}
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

// Large serif page title that sits under the header, e.g. "Ad Board".
export function PageTitle({ title, subtitle, color, right, style }) {
  const { colors } = useTheme()
  return (
    <View style={[s.titleRow, style]}>
      <View style={{ flex: 1, minWidth: 0 }}>
        <Text style={[s.title, { color: color || colors.textPrimary }]} numberOfLines={1} adjustsFontSizeToFit minimumFontScale={0.7} accessibilityRole="header">{title}</Text>
        {!!subtitle && <Text style={[s.subtitle, { color: colors.textSecondary }]}>{subtitle}</Text>}
      </View>
      {right || null}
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
    position: 'absolute', top: 7, right: 7, width: 9, height: 9, borderRadius: 5,
    backgroundColor: '#E5484D', borderWidth: 1.5,
  },
  titleRow: { flexDirection: 'row', alignItems: 'flex-end', gap: 12, paddingHorizontal: 16, paddingTop: 14, paddingBottom: 6 },
  title: { fontFamily: fonts.serif, fontSize: 34, lineHeight: 38, includeFontPadding: false },
  subtitle: { fontFamily: fonts.sans, fontSize: 14, marginTop: 2 },
})
