import { useState, useEffect, useMemo, useCallback } from 'react'
import { View, Text, TouchableOpacity, StyleSheet, LayoutAnimation, Platform, UIManager } from 'react-native'
import Animated, { useSharedValue, useAnimatedStyle, withTiming } from 'react-native-reanimated'
import HeroGrid from '../ui/HeroGrid'
import AsyncStorage from '@react-native-async-storage/async-storage'
import { ChevronDown, SlidersHorizontal } from 'lucide-react-native'
import { fonts, smooth, motion } from '../../constants/theme'
import { useTheme } from '../../context/ThemeContext'
import { PILLARS } from '../../constants/pillars'
import { usePillarOrder } from '../../hooks/usePillarOrder'
import { useReducedMotion } from '../../hooks/useReducedMotion'
import { tap } from '../../lib/haptics'
import { routeExists } from './routeExists'
import { openInHomeStack } from '../../navigation/helpers'

// The Home hero (founder decision 2026-12-20, "Home, my blend"):
//   greeting that follows the time of day, then the Next up bar, then the five
//   blueprints as icons in a frosted box. The arrow on the Next up bar drops the old
//   Today digest down (unread, deals live, goals, budget, one line from UBP) and fades the
//   blueprint names in under the icons. New people see the names for their first 14 days,
//   after that the names only show while Next up is open.
// The bar at the very top (menu, search, calendar, bell) is AppHeader with `onHero`.
// The hero is always the one deep navy, in light and dark mode, so it never changes shade.

if (Platform.OS === 'android' && UIManager.setLayoutAnimationEnabledExperimental) {
  try { UIManager.setLayoutAnimationEnabledExperimental(true) } catch { /* new architecture: not needed */ }
}

const NAMES_DAYS = 14
const DAY_MS = 24 * 60 * 60 * 1000
const firstKey = uid => `ubp_first_home_${uid || 'anon'}`

// Icon colours on the navy: the soft versions, so they read at once.
const HERO_ICON = {
  foundation: '#8FB0E8',
  elevation: '#B3A3EE',
  lifestyle: '#F28A98',
  campus: '#EC9A74',
  course: '#62C5B3',
}

function greetingFor(date = new Date()) {
  const h = date.getHours()
  return h < 12 ? 'Good morning' : h < 18 ? 'Good afternoon' : 'Good evening'
}

function dateLine(date = new Date()) {
  const weekday = date.toLocaleDateString('en-IE', { weekday: 'long' })
  const month = date.toLocaleDateString('en-IE', { month: 'long' })
  return `${weekday} ${date.getDate()} ${month}`
}

// True while the person is inside their first 14 days with the app. The first open is saved
// once on this phone.
function useNamesOn(userId) {
  const [on, setOn] = useState(true)
  useEffect(() => {
    let alive = true
    ;(async () => {
      try {
        const key = firstKey(userId)
        const raw = await AsyncStorage.getItem(key)
        if (!raw) {
          await AsyncStorage.setItem(key, String(Date.now()))
          if (alive) setOn(true)
          return
        }
        const first = Number(raw)
        if (alive) setOn(!Number.isFinite(first) || Date.now() - first < NAMES_DAYS * DAY_MS)
      } catch {
        if (alive) setOn(true)
      }
    })()
    return () => { alive = false }
  }, [userId])
  return on
}

function BlueprintName({ show, reduced, children, color }) {
  const v = useSharedValue(show ? 1 : 0)
  useEffect(() => {
    v.value = reduced ? (show ? 1 : 0) : withTiming(show ? 1 : 0, { duration: motion.base })
  }, [show, reduced, v])
  const style = useAnimatedStyle(() => ({
    opacity: v.value,
    height: 16 * v.value,
    marginTop: 8 * v.value,
  }))
  return (
    <Animated.View style={[{ overflow: 'hidden' }, style]} pointerEvents="none">
      <Text style={[styles.name, { color }]} numberOfLines={1} maxFontSizeMultiplier={1.2}>{children}</Text>
    </Animated.View>
  )
}

function StatTile({ value, label, onPress, color, tint }) {
  const Wrap = onPress ? TouchableOpacity : View
  return (
    <Wrap
      style={[styles.tile, { backgroundColor: tint }]}
      {...(onPress ? { onPress, activeOpacity: 0.75, accessibilityRole: 'button', accessibilityLabel: `${value} ${label}` } : {})}
    >
      <Text style={[styles.tileValue, { color }]}>{value}</Text>
      <Text style={[styles.tileLabel, { color }]}>{label}</Text>
    </Wrap>
  )
}

// A one-time hint on the Next up bar. It shows until the person opens the bar once (saved on the
// phone), and it fades on its own after a few seconds so it never nags.
function useOpenHint(userId) {
  const [show, setShow] = useState(false)
  const key = `ubp_nextup_hint_${userId || 'anon'}`
  useEffect(() => {
    let alive = true
    let timer
    AsyncStorage.getItem(key).then(v => {
      if (!alive || v) return
      setShow(true)
      timer = setTimeout(() => alive && setShow(false), 9000)
    }).catch(() => {})
    return () => { alive = false; clearTimeout(timer) }
  }, [key])
  const done = useCallback(() => {
    setShow(false)
    AsyncStorage.setItem(key, '1').catch(() => {})
  }, [key])
  return [show, done]
}

export default function HomeHero({
  navigation,
  userId,
  firstName,
  nextUp,
  unreadCount = 0,
  dealsCount = 0,
  goalSummary,
  budgetLeft,
  onUnread,
  onDeals,
  onEdit,
}) {
  const { colors } = useTheme()
  const reduced = useReducedMotion()
  const pillarKeys = usePillarOrder(['compass'])
  const namesOn = useNamesOn(userId)
  const [open, setOpen] = useState(false)
  const [hint, hintDone] = useOpenHint(userId)

  const bg = colors.chromeBg
  const ink = colors.chromeFg
  const soft = 'rgba(245,240,232,0.72)'
  const glass = 'rgba(255,255,255,0.07)'
  const hair = 'rgba(245,240,232,0.12)'

  const turn = useSharedValue(0)
  const chevStyle = useAnimatedStyle(() => ({ transform: [{ rotate: `${turn.value * 180}deg` }] }))

  function toggle() {
    tap()
    hintDone()
    if (!reduced) LayoutAnimation.configureNext(LayoutAnimation.create(motion.base, 'easeInEaseOut', 'opacity'))
    const next = !open
    setOpen(next)
    turn.value = reduced ? (next ? 1 : 0) : withTiming(next ? 1 : 0, { duration: motion.fast })
  }

  const greeting = useMemo(() => `${greetingFor()}${firstName ? `, ${firstName}` : ''}`, [firstName])
  const date = useMemo(() => dateLine(), [])
  const showNames = open || namesOn

  const goalsText = goalSummary && goalSummary.total > 0 ? `${goalSummary.done} of ${goalSummary.total} goals done` : null
  const goalsPct = goalSummary && goalSummary.total > 0 ? Math.round((goalSummary.done / goalSummary.total) * 100) : 0
  const canBudget = routeExists(navigation, 'Budgeting')
  const budgetText = budgetLeft !== null && budgetLeft !== undefined
    ? `${budgetLeft < 0 ? '-' : ''}€${Math.abs(Math.round(budgetLeft)).toLocaleString('en-IE')}`
    : null

  const barLabel = nextUp?.title
    ? `Next up. ${nextUp.title}${nextUp.timeLabel ? ` at ${nextUp.timeLabel}` : ''}. ${open ? 'Close' : 'Open'} today`
    : `Nothing coming up. ${open ? 'Close' : 'Open'} today`

  return (
    <View
      style={[styles.hero, smooth, { backgroundColor: bg }]}
    >
      <HeroGrid bg={bg} />

      <View style={styles.greetWrap}>
        <Text style={[styles.date, { color: soft }]} maxFontSizeMultiplier={1.2}>{date}</Text>
        <Text style={[styles.greeting, { color: ink }]} numberOfLines={1} adjustsFontSizeToFit minimumFontScale={0.75} accessibilityRole="header">{greeting}</Text>
      </View>

      <TouchableOpacity
        style={[styles.bar, smooth, { backgroundColor: glass, borderColor: hair }]}
        onPress={toggle}
        activeOpacity={0.8}
        accessibilityRole="button"
        accessibilityState={{ expanded: open }}
        accessibilityLabel={barLabel}
      >
        <View style={styles.barLeft}>
          <View style={[styles.dot, { backgroundColor: nextUp?.title ? '#62C5B3' : 'rgba(245,240,232,0.45)' }]} />
          {nextUp?.title ? (
            <Text style={[styles.barText, { color: ink }]} numberOfLines={1}>
              <Text style={styles.bold}>Next up</Text>{`  ·  ${nextUp.title}`}
            </Text>
          ) : (
            <Text style={[styles.barText, { color: ink }]} numberOfLines={1}>
              Nothing coming up. <Text style={styles.bold}>Add a goal</Text>
            </Text>
          )}
        </View>
        <View style={styles.barRight}>
          {!!nextUp?.timeLabel && <Text style={[styles.barTime, { color: soft }]}>{nextUp.inLabel || nextUp.timeLabel}</Text>}
          <Animated.View style={chevStyle}><ChevronDown size={20} color={ink} strokeWidth={1.8} /></Animated.View>
        </View>
      </TouchableOpacity>

      {hint && !open ? (
        <Text style={[styles.hint, { color: soft }]} maxFontSizeMultiplier={1.2}>Tap the bar to see your day</Text>
      ) : null}

      {open && (
        <View style={[styles.panel, smooth, { backgroundColor: glass, borderColor: hair }]}>
          <Text style={[styles.lab, { color: soft }]}>TODAY</Text>
          <View style={styles.tiles}>
            <StatTile value={unreadCount} label="unread" color={ink} tint="rgba(255,255,255,0.07)" onPress={onUnread} />
            <StatTile value={dealsCount} label="deals live" color={ink} tint="rgba(255,255,255,0.07)" onPress={onDeals} />
          </View>

          <Text style={[styles.lab, { color: soft, marginTop: 14 }]}>GOALS AND BUDGET</Text>
          <View style={styles.row}>
            <Text style={[styles.rowText, { color: ink }]}>{goalsText || 'No goals yet. Add one under Your goals.'}</Text>
            {goalsText ? <Text style={[styles.rowSide, { color: soft }]}>{goalsPct}%</Text> : null}
          </View>
          {goalsText ? (
            <View style={styles.track}><View style={[styles.fill, { width: `${goalsPct}%`, backgroundColor: '#62C5B3' }]} /></View>
          ) : null}

          {(budgetText || canBudget) && (
            <TouchableOpacity
              style={[styles.row, { marginTop: 12 }]}
              disabled={!canBudget}
              activeOpacity={0.75}
              onPress={() => navigation.navigate('Budgeting')}
              accessibilityRole="button"
              accessibilityLabel={budgetText ? `Budget left this month ${budgetText}. Open Budgeting` : 'Set a monthly budget. Open Budgeting'}
            >
              <Text style={[styles.rowText, { color: ink }]}>{budgetText ? 'Budget left this month' : 'Set a monthly budget'}</Text>
              {budgetText ? <Text style={[styles.rowSide, styles.money]}>{budgetText}</Text> : null}
            </TouchableOpacity>
          )}

          {nextUp?.title ? (
            <TouchableOpacity
              style={[styles.fromRow, { borderTopColor: hair }]}
              activeOpacity={0.75}
              onPress={() => openInHomeStack(navigation, 'Calendar')}
              accessibilityRole="button"
              accessibilityLabel="Open Calendar"
            >
              <Text style={[styles.fromText, { color: ink }]} numberOfLines={1}>
                <Text style={styles.bold}>{nextUp.title}</Text>{nextUp.timeLabel ? `  ·  ${nextUp.timeLabel}` : ''}{nextUp.inLabel ? `  ·  ${nextUp.inLabel}` : ''}
              </Text>
              <Text style={[styles.link, { color: soft }]}>Calendar</Text>
            </TouchableOpacity>
          ) : null}

          <View style={[styles.fromRow, { borderTopColor: hair }]}>
            <View style={[styles.dotSmall, { backgroundColor: '#B3A3EE' }]} />
            <Text style={[styles.fromText, { color: ink }]} numberOfLines={1}><Text style={styles.bold}>From UBP</Text>{'  ·  A new Weekly Blueprint every Friday'}</Text>
          </View>

          {onEdit ? (
            <TouchableOpacity
              style={styles.editRow}
              onPress={onEdit}
              activeOpacity={0.75}
              hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}
              accessibilityRole="button"
              accessibilityLabel="Edit Home"
            >
              <SlidersHorizontal size={14} color={soft} strokeWidth={1.8} />
              <Text style={[styles.link, { color: soft }]}>Edit Home</Text>
            </TouchableOpacity>
          ) : null}
        </View>
      )}

      <View style={[styles.box, smooth, { borderColor: 'rgba(245,240,232,0.13)' }]}>
        {pillarKeys.map(key => {
          const p = PILLARS[key]
          const Icon = p.Icon
          const c = HERO_ICON[key] || ink
          return (
            <TouchableOpacity
              key={key}
              style={styles.cell}
              activeOpacity={0.7}
              onPress={() => { tap(); navigation.navigate(p.route) }}
              accessibilityRole="button"
              accessibilityLabel={p.label}
            >
              <View style={styles.iconBox}><Icon size={24} color={c} strokeWidth={1.8} /></View>
              <BlueprintName show={showNames} reduced={reduced} color={ink}>{p.short ?? p.label}</BlueprintName>
            </TouchableOpacity>
          )
        })}
      </View>
    </View>
  )
}

const styles = StyleSheet.create({
  hero: {
    paddingBottom: 18,
    borderBottomLeftRadius: 24,
    borderBottomRightRadius: 24,
    overflow: 'hidden',
  },
  greetWrap: { paddingHorizontal: 16, paddingTop: 6 },
  date: { fontFamily: fonts.sans, fontSize: 12 },
  greeting: { fontFamily: fonts.serif, fontSize: 28, lineHeight: 32, marginTop: 3, includeFontPadding: false },
  bar: {
    marginHorizontal: 16, marginTop: 12, minHeight: 44, paddingHorizontal: 14, borderRadius: 12, borderWidth: 1,
    flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between',
  },
  hint: { fontFamily: fonts.sans, fontSize: 12, textAlign: 'right', marginTop: 6, marginRight: 4 },
  barLeft: { flex: 1, flexDirection: 'row', alignItems: 'center', gap: 8, minWidth: 0 },
  barRight: { flexDirection: 'row', alignItems: 'center', gap: 8, marginLeft: 8 },
  barText: { flexShrink: 1, fontFamily: fonts.sans, fontSize: 13 },
  barTime: { fontFamily: fonts.sans, fontSize: 13 },
  bold: { fontFamily: fonts.sansBold },
  dot: { width: 7, height: 7, borderRadius: 4 },
  dotSmall: { width: 7, height: 7, borderRadius: 4 },
  panel: { marginHorizontal: 16, marginTop: 8, padding: 14, borderRadius: 14, borderWidth: 1 },
  lab: { fontFamily: fonts.sansBold, fontSize: 11, letterSpacing: 0.9 },
  tiles: { flexDirection: 'row', gap: 10, marginTop: 8 },
  tile: { flex: 1, borderRadius: 10, paddingVertical: 8, paddingHorizontal: 10, minHeight: 44 },
  tileValue: { fontFamily: fonts.serif, fontSize: 24, lineHeight: 28, includeFontPadding: false },
  tileLabel: { fontFamily: fonts.sans, fontSize: 12, opacity: 0.8 },
  row: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', marginTop: 8, minHeight: 22 },
  rowText: { fontFamily: fonts.sans, fontSize: 13, flexShrink: 1 },
  rowSide: { fontFamily: fonts.sans, fontSize: 13 },
  money: { fontFamily: fonts.sansBold, color: '#E3C070' },
  track: { height: 5, borderRadius: 3, backgroundColor: 'rgba(255,255,255,0.14)', marginTop: 6, overflow: 'hidden' },
  fill: { height: '100%', borderRadius: 3 },
  fromRow: { flexDirection: 'row', alignItems: 'center', gap: 8, marginTop: 12, paddingTop: 10, borderTopWidth: StyleSheet.hairlineWidth },
  fromText: { flex: 1, fontFamily: fonts.sans, fontSize: 13 },
  link: { fontFamily: fonts.sansSemiBold, fontSize: 12 },
  editRow: { flexDirection: 'row', alignItems: 'center', gap: 6, alignSelf: 'flex-end', marginTop: 12, minHeight: 28 },
  box: {
    flexDirection: 'row', marginHorizontal: 16, marginTop: 14, paddingVertical: 14, borderRadius: 18, borderWidth: 1,
    backgroundColor: 'rgba(24,44,78,0.82)',
  },
  cell: { flex: 1, alignItems: 'center', minWidth: 0, minHeight: 44, justifyContent: 'center' },
  iconBox: { height: 24, justifyContent: 'center', alignItems: 'center' },
  name: { fontFamily: fonts.sansSemiBold, fontSize: 12, lineHeight: 14, textAlign: 'center' },
})
