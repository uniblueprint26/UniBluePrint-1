import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import { View, Text, Modal, Animated, Easing, StyleSheet, TouchableOpacity, Pressable, PanResponder, useWindowDimensions } from 'react-native'
import { useSafeAreaInsets } from 'react-native-safe-area-context'
import { LinearGradient } from 'expo-linear-gradient'
import { Gesture, GestureDetector } from 'react-native-gesture-handler'
import Reanimated, { useSharedValue, useAnimatedStyle, withSpring, runOnJS } from 'react-native-reanimated'
import AsyncStorage from '@react-native-async-storage/async-storage'
import { FileText, TrendingUp, Heart, Building2 } from 'lucide-react-native'
import { fonts } from '../../constants/theme'
import { useAuth } from '../../context/AuthContext'
import { useUserType } from '../../hooks/useUserType'
import { useFoundationEnabled } from '../../hooks/useAppFlags'
import { useMenuRoles } from '../../hooks/useMenuRoles'
import { useMenuShortcuts } from '../../hooks/useMenuShortcuts'
import { useReducedMotion } from '../../hooks/useReducedMotion'
import { buildMenu } from '../../constants/blueprintMenu'
import { openSearchResult } from '../../constants/searchIndex'
import { press, tap } from '../../lib/haptics'
import GlassMenu from './GlassMenu'

const SIZE = 58
const EDGE = 10
const NAVY = '#10213A'

// The movable Blueprint button (bottom right to start with) and the quick access
// sheet it opens. Placement A: a round button with four little icon cells.
//
// Open motion, "sweep": a navy veil with the UBP mark and its underline drawing,
// then the glass sheet rises and the list fades in one by one. Closing is quick.
// With reduced motion the veil is skipped and the sheet just fades in.
export default function BlueprintButton({ navigation }) {
  const insets = useSafeAreaInsets()
  const { user } = useAuth()
  const { userType } = useUserType()
  const { enabled: foundationOpen } = useFoundationEnabled()
  const roles = useMenuRoles()
  const shortcuts = useMenuShortcuts()
  const reduced = useReducedMotion()
  const { height: winH } = useWindowDimensions()
  const [box, setBox] = useState(null) // size of the area the button may live in
  const [open, setOpen] = useState(false)
  const posKey = `ubp_blueprint_button_${user?.id || 'guest'}`

  // Position lives in shared values so dragging never touches React state.
  const x = useSharedValue(-1)
  const y = useSharedValue(-1)
  const sx = useSharedValue(0)
  const sy = useSharedValue(0)
  const dragging = useSharedValue(0)
  const savedPos = useRef(null)

  const bounds = useMemo(() => {
    if (!box) return null
    return { minX: EDGE, maxX: box.w - SIZE - EDGE, minY: EDGE, maxY: box.h - SIZE - EDGE }
  }, [box])

  // Place it: the saved spot if there is one, otherwise bottom right.
  useEffect(() => {
    if (!bounds) return
    let alive = true
    AsyncStorage.getItem(posKey).then(raw => {
      if (!alive) return
      let side = 'right'
      let fy = null
      try { const v = raw && JSON.parse(raw); if (v) { side = v.side === 'left' ? 'left' : 'right'; fy = typeof v.fy === 'number' ? v.fy : null } } catch { /* default */ }
      x.value = side === 'left' ? bounds.minX : bounds.maxX
      const range = bounds.maxY - bounds.minY
      y.value = fy == null ? bounds.maxY - 8 : Math.min(bounds.maxY, Math.max(bounds.minY, bounds.minY + fy * range))
      savedPos.current = { side, fy }
    }).catch(() => {
      x.value = bounds.maxX
      y.value = bounds.maxY - 8
    })
    return () => { alive = false }
  }, [bounds, posKey, x, y])

  const savePos = useCallback((side, fy) => {
    savedPos.current = { side, fy }
    AsyncStorage.setItem(posKey, JSON.stringify({ side, fy })).catch(() => {})
  }, [posKey])

  const openMenu = useCallback(() => { press(); setOpen(true) }, [])

  const gesture = useMemo(() => {
    if (!bounds) return Gesture.Tap()
    const pan = Gesture.Pan()
      .minDistance(6)
      .shouldCancelWhenOutside(false)
        .onStart(() => { sx.value = x.value; sy.value = y.value; dragging.value = 1 })
      .onUpdate(e => {
        x.value = Math.min(bounds.maxX, Math.max(bounds.minX, sx.value + e.translationX))
        y.value = Math.min(bounds.maxY, Math.max(bounds.minY, sy.value + e.translationY))
      })
      .onEnd(() => {
        const side = x.value + SIZE / 2 < (bounds.maxX + bounds.minX + SIZE) / 2 ? 'left' : 'right'
        x.value = withSpring(side === 'left' ? bounds.minX : bounds.maxX, { damping: 18, stiffness: 220 })
        dragging.value = 0
        const range = Math.max(1, bounds.maxY - bounds.minY)
        runOnJS(savePos)(side, (y.value - bounds.minY) / range)
      })
    const tapG = Gesture.Tap().maxDuration(400).onEnd((_e, ok) => { if (ok) runOnJS(openMenu)() })
    return Gesture.Race(pan, tapG)
  }, [bounds, x, y, sx, sy, dragging, savePos, openMenu])

  const fabStyle = useAnimatedStyle(() => ({
    opacity: x.value < 0 ? 0 : 1,
    transform: [{ translateX: x.value }, { translateY: y.value }, { scale: withSpring(dragging.value ? 1.1 : 1, { damping: 15, stiffness: 240 }) }],
  }))

  const sections = useMemo(() => buildMenu(userType, { foundationOpen, roles }), [userType, foundationOpen, roles])

  const onOpenItem = useCallback((item) => {
    tap()
    // The menu always goes through MainTabs, so it works from any screen.
    openSearchResult(navigation, item, { fromDrawer: true })
    setOpen(false)
  }, [navigation])

  return (
    <View
      pointerEvents="box-none"
      style={StyleSheet.absoluteFill}
      onLayout={e => setBox({ w: e.nativeEvent.layout.width, h: e.nativeEvent.layout.height })}
    >
      {!!bounds && (
        <GestureDetector gesture={gesture}>
          <Reanimated.View
            style={[styles.fab, fabStyle]}
            accessible
            accessibilityRole="button"
            accessibilityLabel="Blueprint menu"
            accessibilityHint="Opens your shortcuts and every section. You can drag this button to a better spot."
            accessibilityActions={[{ name: 'activate', label: 'Open menu' }]}
            onAccessibilityAction={openMenu}
          >
            <FabFace />
          </Reanimated.View>
        </GestureDetector>
      )}

      <SweepSheet
        visible={open}
        reduced={reduced}
        winH={winH}
        topInset={insets.top}
        bottomInset={insets.bottom}
        onClose={() => setOpen(false)}
      >
        <GlassMenu
          sections={sections}
          shortcuts={shortcuts}
          onOpen={onOpenItem}
          bottomPad={insets.bottom + 24}
          onPullDown={() => setOpen(false)}
        />
      </SweepSheet>
    </View>
  )
}

function FabFace() {
  const c = (Icon, color) => (
    <View style={styles.cell}><Icon size={15} color={color} strokeWidth={2} /></View>
  )
  return (
    <View style={styles.face}>
      <View style={styles.grid}>
        {c(FileText, '#9DB9E3')}
        {c(TrendingUp, '#C3B4F5')}
        {c(Heart, '#F2909F')}
        {c(Building2, '#EBA07C')}
      </View>
    </View>
  )
}

// The sweep: veil with the UBP mark, then the glass sheet. Built on the core
// Animated API with the native driver, so it stays smooth.
function SweepSheet({ visible, reduced, winH, topInset, bottomInset, onClose, children }) {
  const [mounted, setMounted] = useState(false)
  const veil = useRef(new Animated.Value(0)).current
  const line = useRef(new Animated.Value(0)).current
  const sheet = useRef(new Animated.Value(0)).current
  const dim = useRef(new Animated.Value(0)).current
  const running = useRef(null)
  const drag = useRef(new Animated.Value(0)).current
  const closeRef = useRef(onClose)
  closeRef.current = onClose
  const heightRef = useRef(600)
  heightRef.current = Math.min(winH - topInset - 24, winH * 0.9)

  // Swipe down on the top of the sheet to close it. The sheet follows the finger, then either
  // slides away (far enough or fast enough) or springs back.
  const pan = useMemo(() => PanResponder.create({
    onStartShouldSetPanResponder: () => false,
    onMoveShouldSetPanResponderCapture: (_e, g) => g.dy > 6 && Math.abs(g.dy) > Math.abs(g.dx) * 1.2,
    onPanResponderTerminationRequest: () => false,
    onPanResponderMove: (_e, g) => { drag.setValue(Math.max(0, g.dy)) },
    onPanResponderRelease: (_e, g) => {
      if (g.dy > 90 || g.vy > 0.9) {
        Animated.timing(drag, { toValue: heightRef.current, duration: 180, easing: Easing.out(Easing.cubic), useNativeDriver: true }).start()
        closeRef.current?.()
      } else {
        Animated.spring(drag, { toValue: 0, damping: 18, stiffness: 220, mass: 1, useNativeDriver: true }).start()
      }
    },
    onPanResponderTerminate: () => {
      Animated.spring(drag, { toValue: 0, damping: 18, stiffness: 220, mass: 1, useNativeDriver: true }).start()
    },
  }), [drag])

  useEffect(() => {
    running.current?.stop?.()
    if (visible) {
      setMounted(true)
      drag.setValue(0)
      veil.setValue(0); line.setValue(0); sheet.setValue(0); dim.setValue(0)
      if (reduced) {
        running.current = Animated.parallel([
          Animated.timing(dim, { toValue: 1, duration: 120, useNativeDriver: true }),
          Animated.timing(sheet, { toValue: 1, duration: 120, useNativeDriver: true }),
        ])
      } else {
        const ease = Easing.out(Easing.cubic)
        running.current = Animated.parallel([
          Animated.timing(dim, { toValue: 1, duration: 160, useNativeDriver: true }),
          Animated.sequence([
            Animated.timing(veil, { toValue: 1, duration: 140, useNativeDriver: true }),
            Animated.delay(480),
            Animated.timing(veil, { toValue: 0, duration: 220, useNativeDriver: true }),
          ]),
          Animated.sequence([
            Animated.delay(140),
            Animated.timing(line, { toValue: 1, duration: 450, easing: Easing.inOut(Easing.cubic), useNativeDriver: true }),
          ]),
          Animated.sequence([
            Animated.delay(560),
            Animated.timing(sheet, { toValue: 1, duration: 320, easing: ease, useNativeDriver: true }),
          ]),
        ])
      }
      running.current.start()
    } else if (mounted) {
      running.current = Animated.parallel([
        Animated.timing(sheet, { toValue: 0, duration: 200, easing: Easing.in(Easing.cubic), useNativeDriver: true }),
        Animated.timing(dim, { toValue: 0, duration: 200, useNativeDriver: true }),
        Animated.timing(veil, { toValue: 0, duration: 120, useNativeDriver: true }),
      ])
      running.current.start(({ finished }) => { if (finished) setMounted(false) })
    }
    return () => running.current?.stop?.()
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [visible, reduced])

  if (!mounted) return null
  const sheetH = Math.min(winH - topInset - 24, winH * 0.9)
  const translateY = sheet.interpolate({ inputRange: [0, 1], outputRange: [reduced ? 24 : sheetH, 0] })
  const lineScale = line.interpolate({ inputRange: [0, 1], outputRange: [0.001, 1] })

  return (
    <Modal visible transparent animationType="none" onRequestClose={onClose} statusBarTranslucent>
      <Animated.View style={[StyleSheet.absoluteFill, { backgroundColor: 'rgba(6,12,24,0.6)', opacity: dim }]}>
        <Pressable style={StyleSheet.absoluteFill} onPress={onClose} accessibilityRole="button" accessibilityLabel="Close menu" />
      </Animated.View>

      <Animated.View
        style={[styles.sheet, { height: sheetH, opacity: reduced ? sheet : 1, transform: [{ translateY }, { translateY: drag }] }]}
        accessibilityViewIsModal
      >
        <LinearGradient colors={['rgba(24,44,78,0.97)', 'rgba(14,28,52,0.97)']} style={StyleSheet.absoluteFill} />
        <View style={styles.sheetEdge} pointerEvents="none" />
        <View {...pan.panHandlers}>
          <TouchableOpacity onPress={onClose} style={styles.grabber} accessibilityRole="button" accessibilityLabel="Close menu" hitSlop={{ top: 8, bottom: 8, left: 40, right: 40 }}>
            <View style={styles.grabberBar} />
          </TouchableOpacity>
        </View>
        <View style={{ flex: 1, paddingTop: 6 }}>{children}</View>
      </Animated.View>

      {!reduced && (
        <Animated.View pointerEvents="none" style={[StyleSheet.absoluteFill, styles.veil, { opacity: veil }]}>
          <Text style={styles.veilMark} allowFontScaling={false}>UBP</Text>
          <Animated.View style={[styles.veilLine, { transform: [{ scaleX: lineScale }] }]} />
        </Animated.View>
      )}
    </Modal>
  )
}

const styles = StyleSheet.create({
  fab: {
    position: 'absolute', left: 0, top: 0, width: SIZE, height: SIZE, borderRadius: SIZE / 2,
    backgroundColor: NAVY, borderWidth: 1.5, borderColor: 'rgba(245,240,232,0.32)',
    alignItems: 'center', justifyContent: 'center',
    shadowColor: '#000', shadowOpacity: 0.28, shadowRadius: 10, shadowOffset: { width: 0, height: 5 }, elevation: 8,
  },
  face: { width: SIZE, height: SIZE, alignItems: 'center', justifyContent: 'center' },
  grid: { width: 36, flexDirection: 'row', flexWrap: 'wrap', gap: 2 },
  cell: { width: 17, height: 17, alignItems: 'center', justifyContent: 'center' },
  sheet: { position: 'absolute', left: 0, right: 0, bottom: 0, borderTopLeftRadius: 28, borderTopRightRadius: 28, overflow: 'hidden' },
  sheetEdge: { ...StyleSheet.absoluteFillObject, borderTopLeftRadius: 28, borderTopRightRadius: 28, borderWidth: 1, borderBottomWidth: 0, borderColor: 'rgba(245,240,232,0.16)' },
  grabber: { alignItems: 'center', paddingTop: 12, paddingBottom: 14 },
  grabberBar: { width: 40, height: 4, borderRadius: 2, backgroundColor: 'rgba(245,240,232,0.3)' },
  veil: { backgroundColor: NAVY, alignItems: 'center', justifyContent: 'center' },
  veilMark: { fontFamily: fonts.serif, fontSize: 64, color: '#F5F0E8', includeFontPadding: false },
  veilLine: { width: 92, height: 3, borderRadius: 2, backgroundColor: '#F5F0E8', marginTop: 6 },
})
