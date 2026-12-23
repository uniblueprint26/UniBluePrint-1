import { useEffect, useRef, useState } from 'react'
import { Animated, Image, StyleSheet, Text, TouchableOpacity, View } from 'react-native'
import { LinearGradient } from 'expo-linear-gradient'
import Svg, { Path, Rect } from 'react-native-svg'
import Reanimated, { useAnimatedStyle, useSharedValue } from 'react-native-reanimated'
import { useTheme } from '../../context/ThemeContext'
import { fonts } from '../../constants/theme'

// The book object around the Weekly Blueprint pages, as decided in the magazine mockups:
// a navy room with the issue photos blurred behind it, the book floating up when it opens,
// a hardback edge, a stack of paper at the right and bottom, the shadow in the gutter and a
// ribbon bookmark. The pages keep their own full width and paper colour underneath. Only the
// frame is drawn over them, so nothing about how a page lays out changes.

export const BOOK_NAVY = '#0E1C34'
const INSET_L = 34       // desk and the cloth spine at the left of the page
const INSET_R = 22       // desk showing at the right, beside the stack of paper
const TOP = 24           // desk above the page
const BOTTOM = 42        // desk under the page, with the stack of paper
const SPINE_W = 18       // the cloth spine the leaves are bound to
const PAPER = ['#EFE8D6', '#D9D0BA', '#EFE8D6', '#CFC5AC', '#EFE8D6', '#D9D0BA', '#EFE8D6', '#CFC5AC']
const DESK_LIGHT = '#D3C6AC' // the warm desk the book rests on in light mode, as in the mockup
const DESK_DARK = '#0B1626'

export default function BookFrame({ children, photoUrl, bookmarked, reduce, turnX, pageW, progress = 0, tabs, current = 0, onTab }) {
  const { isDark } = useTheme()
  const desk = isDark ? DESK_DARK : DESK_LIGHT
  const [size, setSize] = useState({ w: 0, h: 0 })
  const lift = useRef(new Animated.Value(reduce ? 1 : 0)).current
  useEffect(() => {
    if (reduce) { lift.setValue(1); return undefined }
    const run = Animated.spring(lift, { toValue: 1, friction: 9, tension: 38, useNativeDriver: true })
    run.start()
    return () => run.stop()
  }, [reduce, lift])

  // How far a leaf is lifted (0 at rest, 1 half way): deepens the shadow in the gutter while it turns.
  const idle = useSharedValue(0)
  const tx = turnX || idle
  const gutterTurn = useAnimatedStyle(() => {
    const u = pageW ? tx.value / pageW : 0
    return { opacity: Math.min(1, Math.abs(u - Math.round(u)) * 2.4) }
  })

  // The whole book leans back a little under a camera, and sways toward the leaf while it turns.
  const tilt = useAnimatedStyle(() => {
    const u = pageW ? tx.value / pageW : 0
    const f = u - Math.round(u)
    return { transform: [{ perspective: 1300 }, { rotateX: '5deg' }, { rotateY: `${(-f * 6).toFixed(2)}deg` }] }
  })
  const restStyle = useAnimatedStyle(() => {
    const u = pageW ? tx.value / pageW : 0
    return { opacity: Math.max(0, 1 - Math.abs(u - Math.round(u)) * 7) }
  })

  const { w, h } = size
  // The page is a card on the desk: the pages are drawn at their full width and scaled down a touch so a
  // margin of desk shows all round, with rounded corners, a heavy shadow and the paper stack beside it.
  const cardW = Math.max(0, w - INSET_L - INSET_R)
  const cardH = Math.max(0, h - TOP - BOTTOM)
  const k = w ? cardW / w : 1
  const innerH = w && h ? cardH / k : undefined
  const paper = isDark ? '#1B2F4F' : '#FAF5EC'

  return (
    <View style={[s.room, { backgroundColor: desk }]} onLayout={e => setSize({ w: e.nativeEvent.layout.width, h: e.nativeEvent.layout.height })}>
      {photoUrl ? <Image source={{ uri: photoUrl }} blurRadius={22} resizeMode="cover" style={[StyleSheet.absoluteFill, { opacity: 0.55 }]} accessibilityElementsHidden importantForAccessibility="no" /> : null}
      <View style={[StyleSheet.absoluteFill, { backgroundColor: desk, opacity: photoUrl ? 0.72 : 1 }]} pointerEvents="none" />

      <Reanimated.View style={[StyleSheet.absoluteFill, tilt]} pointerEvents="box-none">
      <Animated.View
        style={[
          StyleSheet.absoluteFill,
          {
            opacity: lift,
            transform: [
              { translateY: lift.interpolate({ inputRange: [0, 1], outputRange: [44, 0] }) },
              { scale: lift.interpolate({ inputRange: [0, 1], outputRange: [0.94, 1] }) },
            ],
          },
        ]}
      >
        {w && h ? (
          <>
            {/* The stack of paper under the page, on the right and along the bottom. */}
            <Svg width={w} height={h} style={StyleSheet.absoluteFill} pointerEvents="none">
              {/* The back board of the hardback, a little larger than the pages, so the book has thickness. */}
              <Rect x={INSET_L - 3} y={TOP - 3} width={cardW + 12} height={cardH + 11} rx={7} fill={isDark ? '#24426B' : '#16294A'} />
              <Rect x={INSET_L - 3} y={TOP + cardH + 5} width={cardW + 12} height={3} rx={1.5} fill="rgba(0,0,0,0.28)" />
              {/* The stack of unread pages thins as the reader gets further in. */}
              {PAPER.slice(0, 3 + Math.round(5 * (1 - Math.min(1, Math.max(0, progress))))).map((c, i) => (
                <Rect key={`r${i}`} x={INSET_L + cardW + i} y={TOP + 8 + i} width={1} height={Math.max(0, cardH - 14 - i * 2)} fill={c} />
              ))}
              {PAPER.slice(0, 2 + Math.round(4 * (1 - Math.min(1, Math.max(0, progress))))).map((c, i) => (
                <Rect key={`b${i}`} x={INSET_L + 10 + i} y={TOP + cardH + i} width={Math.max(0, cardW - 20 - i * 2)} height={1} fill={c} />
              ))}
              {/* A ribbon marker hanging from the foot of the book. */}
              <Path d={`M${INSET_L + 40} ${TOP + cardH + 6} h11 v30 l-5.5 -6 l-5.5 6 Z`} fill="#8A2B40" />
              <Rect x={INSET_L + 40} y={TOP + cardH + 6} width={2.5} height={30} fill="rgba(255,255,255,0.14)" />
            </Svg>
            <View pointerEvents="none" style={[s.shadow, { left: INSET_L - 3, top: TOP - 3, width: cardW + 12, height: cardH + 11, backgroundColor: isDark ? '#24426B' : '#16294A' }]} />
          </>
        ) : null}

        <View style={w && h ? { position: 'absolute', left: INSET_L, top: TOP, width: cardW, height: cardH, borderRadius: 7, overflow: 'hidden' } : { flex: 1 }}>
          <View style={w && h ? { width: w, height: innerH, transformOrigin: '0 0', transform: [{ scale: k }] } : { flex: 1 }}>
            {children}
          </View>
          {w && h ? (
            <View style={StyleSheet.absoluteFill} pointerEvents="none">
              {/* The gutter: the page curves away into the spine on the left, and a little at the right. */}
              <LinearGradient colors={['rgba(0,0,0,0.2)', 'rgba(0,0,0,0)']} start={{ x: 0, y: 0 }} end={{ x: 1, y: 0 }} style={{ position: 'absolute', left: 0, top: 0, bottom: 0, width: 30 }} />
              <Reanimated.View style={[{ position: 'absolute', left: 0, top: 0, bottom: 0, width: 56 }, gutterTurn]}>
                <LinearGradient colors={['rgba(0,0,0,0.34)', 'rgba(0,0,0,0)']} start={{ x: 0, y: 0 }} end={{ x: 1, y: 0 }} style={StyleSheet.absoluteFill} />
              </Reanimated.View>
              <LinearGradient colors={['rgba(0,0,0,0)', 'rgba(0,0,0,0.10)']} start={{ x: 0, y: 0 }} end={{ x: 1, y: 0 }} style={{ position: 'absolute', right: 0, top: 0, bottom: 0, width: 12 }} />
              <LinearGradient colors={isDark ? ['rgba(255,255,255,0.06)', 'rgba(255,255,255,0)', 'rgba(0,0,0,0.12)'] : ['rgba(255,255,255,0.28)', 'rgba(255,255,255,0)', 'rgba(60,40,10,0.07)']} locations={[0, 0.45, 1]} start={{ x: 0, y: 0 }} end={{ x: 1, y: 1 }} style={StyleSheet.absoluteFill} />
              {/* The paper catches the light along its top edge and falls into shade at the foot. */}
              <View style={{ position: 'absolute', left: 0, right: 0, top: 0, height: 1, backgroundColor: 'rgba(255,255,255,0.55)' }} />
              <LinearGradient colors={['rgba(0,0,0,0)', 'rgba(0,0,0,0.07)']} style={{ position: 'absolute', left: 0, right: 0, bottom: 0, height: 28 }} />
            </View>
          ) : null}
        </View>

        {w && h ? (
          // The cloth spine the leaves are bound to, with a seam where the pages meet it.
          <View pointerEvents="none" style={{ position: 'absolute', left: INSET_L - SPINE_W + 3, top: TOP - 2, width: SPINE_W, height: cardH + 4, borderTopLeftRadius: 7, borderBottomLeftRadius: 7, overflow: 'hidden' }}>
            <LinearGradient
              colors={isDark ? ['#1A2D4A', '#33527F', '#233B5F', '#142238'] : ['#0A1424', '#1E3A5F', '#152C4A', '#09111F']}
              locations={[0, 0.35, 0.75, 1]}
              start={{ x: 0, y: 0 }} end={{ x: 1, y: 0 }}
              style={StyleSheet.absoluteFill}
            />
            <View style={{ position: 'absolute', left: 5, top: 0, bottom: 0, width: 1, backgroundColor: 'rgba(245,240,232,0.16)' }} />
            <View style={{ position: 'absolute', left: 9, top: 0, bottom: 0, width: 1, backgroundColor: 'rgba(0,0,0,0.25)' }} />
            <View style={{ position: 'absolute', right: 0, top: 0, bottom: 0, width: 2, backgroundColor: 'rgba(0,0,0,0.45)' }} />
            {/* Raised bands across the cloth. */}
            {[0.17, 0.83].map(at => (
              <View key={at} style={{ position: 'absolute', left: 0, right: 2, top: `${at * 100}%`, height: 4 }}>
                <View style={{ height: 1, backgroundColor: 'rgba(245,240,232,0.22)' }} />
                <View style={{ height: 2, backgroundColor: 'rgba(0,0,0,0.18)' }} />
                <View style={{ height: 1, backgroundColor: 'rgba(0,0,0,0.38)' }} />
              </View>
            ))}
            {/* Woven headbands at the head and tail of the spine. */}
            {[0, 1].map(end => (
              <View key={end} style={{ position: 'absolute', left: 0, right: 2, height: 6, [end ? 'bottom' : 'top']: 0, flexDirection: 'row', backgroundColor: '#E9E0CB' }}>
                {Array.from({ length: 9 }).map((_, i) => <View key={i} style={{ flex: 1, backgroundColor: i % 2 ? '#8A2B40' : '#E9E0CB', marginVertical: 0 }} />)}
              </View>
            ))}
            {/* The title on the spine, reading downwards. */}
            <View style={{ position: 'absolute', left: 0, top: 0, width: SPINE_W - 2, height: cardH + 4, alignItems: 'center', justifyContent: 'center' }}>
              <Text numberOfLines={1} style={{ width: cardH - 60, textAlign: 'center', transform: [{ rotate: '90deg' }], fontFamily: fonts.sansSemiBold, fontSize: 7.5, letterSpacing: 2.4, color: 'rgba(245,240,232,0.62)' }}>THE WEEKLY BLUEPRINT</Text>
            </View>
          </View>
        ) : null}

        {w && h ? (
          // A turned-down corner at the foot of the page, the place to take hold of it.
          <Reanimated.View pointerEvents="none" style={[StyleSheet.absoluteFill, restStyle]}>
            <Svg width={w} height={h}>
              <Path d={`M${INSET_L + cardW - 22} ${TOP + cardH} H${INSET_L + cardW} V${TOP + cardH - 22} Z`} fill={desk} />
              <Path d={`M${INSET_L + cardW - 22} ${TOP + cardH} L${INSET_L + cardW} ${TOP + cardH - 22} L${INSET_L + cardW - 22} ${TOP + cardH - 22} Z`} fill={isDark ? '#2A4670' : '#E7DDC6'} />
              <Path d={`M${INSET_L + cardW - 22} ${TOP + cardH - 22} L${INSET_L + cardW - 22} ${TOP + cardH} L${INSET_L + cardW - 29} ${TOP + cardH - 2} L${INSET_L + cardW - 2} ${TOP + cardH - 29} Z`} fill="rgba(0,0,0,0.13)" />
              <Path d={`M${INSET_L + cardW - 22} ${TOP + cardH} L${INSET_L + cardW} ${TOP + cardH - 22}`} stroke="rgba(0,0,0,0.22)" strokeWidth={0.8} />
            </Svg>
          </Reanimated.View>
        ) : null}

        {w && h && tabs && tabs.length > 1 ? (
          // Index tabs along the edge of the book, one for each section, like a reference book.
          // Tap one to go to that section. The tab for the section you are in sticks out further.
          tabs.slice(0, 14).map((t, i, all) => {
            const slot = (cardH - 28) / all.length
            const next = all[i + 1]
            const active = current >= t.index && (!next || current < next.index)
            return (
              <TouchableOpacity
                key={`${t.label}-${i}`}
                onPress={() => onTab && onTab(t.index)}
                activeOpacity={0.7}
                hitSlop={{ top: 2, bottom: 2, left: 6, right: 10 }}
                accessibilityRole="button"
                accessibilityLabel={`Go to ${t.label}`}
                accessibilityState={{ selected: active }}
                style={{
                  position: 'absolute', left: INSET_L + cardW + 1, top: TOP + 14 + i * slot + 1, width: active ? 17 : 12, height: Math.max(10, Math.min(26, slot - 3)),
                  backgroundColor: t.color, borderTopRightRadius: 4, borderBottomRightRadius: 4,
                  borderWidth: active ? 1 : 0, borderColor: 'rgba(255,255,255,0.7)',
                  shadowColor: '#000', shadowOpacity: 0.3, shadowRadius: 2, shadowOffset: { width: 1, height: 1 }, elevation: 2,
                }}
              />
            )
          })
        ) : null}

        {w && h && bookmarked ? (
          <Svg width={w} height={h} style={StyleSheet.absoluteFill} pointerEvents="none">
            <Path d={`M${INSET_L + cardW - 40} ${TOP} h14 v44 l-7 -7 l-7 7 Z`} fill="#A61E3A" />
          </Svg>
        ) : null}
      </Animated.View>
      </Reanimated.View>
    </View>
  )
}

const s = StyleSheet.create({
  room: { flex: 1, overflow: 'hidden' },
  shadow: {
    position: 'absolute', borderRadius: 7,
    shadowColor: '#000', shadowOpacity: 0.5, shadowRadius: 26, shadowOffset: { width: 0, height: 18 },
    elevation: 12,
  },
})
