import { useEffect, useRef, useState } from 'react'
import { Animated, Image, StyleSheet, View } from 'react-native'
import { LinearGradient } from 'expo-linear-gradient'
import Svg, { Path, Rect } from 'react-native-svg'
import { useTheme } from '../../context/ThemeContext'

// The book object around the Weekly Blueprint pages, as decided in the magazine mockups:
// a navy room with the issue photos blurred behind it, the book floating up when it opens,
// a hardback edge, a stack of paper at the right and bottom, the shadow in the gutter and a
// ribbon bookmark. The pages keep their own full width and paper colour underneath. Only the
// frame is drawn over them, so nothing about how a page lays out changes.

export const BOOK_NAVY = '#0E1C34'
const EDGE = 14          // the hardback edge on each side
const TOP = 12            // a little cloth above the page
const STACK = 6          // thickness of the paper stack on the right
const BOTTOM = 16        // room under the page for the bottom stack
const PAPER = ['#EFE8D6', '#D9D0BA', '#EFE8D6', '#CFC5AC', '#EFE8D6', '#D9D0BA', '#EFE8D6', '#CFC5AC']
const DESK_LIGHT = '#D3C6AC' // the warm desk the book rests on in light mode, as in the mockup
const DESK_DARK = '#0B1626'

function roundedRect(x, y, w, h, r) {
  return `M${x + r} ${y} H${x + w - r} Q${x + w} ${y} ${x + w} ${y + r} V${y + h - r} Q${x + w} ${y + h} ${x + w - r} ${y + h} H${x + r} Q${x} ${y + h} ${x} ${y + h - r} V${y + r} Q${x} ${y} ${x + r} ${y} Z`
}

export default function BookFrame({ children, photoUrl, bookmarked, reduce }) {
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

  const { w, h } = size
  const innerW = Math.max(0, w - EDGE * 2)
  const innerH = Math.max(0, h - TOP - BOTTOM)

  // Everything outside the page is navy. An even-odd path leaves a rounded hole where the page shows.
  const frame = w && h
    ? `M0 0 H${w} V${h} H0 Z ${roundedRect(EDGE, TOP, innerW, innerH, 5)}`
    : ''

  return (
    <View style={[s.room, { backgroundColor: desk }]} onLayout={e => setSize({ w: e.nativeEvent.layout.width, h: e.nativeEvent.layout.height })}>
      {photoUrl ? <Image source={{ uri: photoUrl }} blurRadius={22} resizeMode="cover" style={[StyleSheet.absoluteFill, { opacity: 0.55 }]} accessibilityElementsHidden importantForAccessibility="no" /> : null}
      <View style={[StyleSheet.absoluteFill, { backgroundColor: desk, opacity: photoUrl ? 0.72 : 1 }]} pointerEvents="none" />

      <Animated.View
        style={[
          s.book,
          {
            opacity: lift,
            transform: [
              { translateY: lift.interpolate({ inputRange: [0, 1], outputRange: [44, 0] }) },
              { scale: lift.interpolate({ inputRange: [0, 1], outputRange: [0.94, 1] }) },
            ],
          },
        ]}
      >
        {children}

        {w && h ? (
          <View style={StyleSheet.absoluteFill} pointerEvents="none">
            {/* The gutter: the page curves away into the spine on the left, and a little at the right. */}
            <LinearGradient colors={['rgba(0,0,0,0.16)', 'rgba(0,0,0,0)']} start={{ x: 0, y: 0 }} end={{ x: 1, y: 0 }} style={{ position: 'absolute', left: EDGE, top: TOP, bottom: BOTTOM, width: 26 }} />
            <LinearGradient colors={['rgba(0,0,0,0)', 'rgba(0,0,0,0.12)']} start={{ x: 0, y: 0 }} end={{ x: 1, y: 0 }} style={{ position: 'absolute', right: EDGE, top: TOP, bottom: BOTTOM, width: 14 }} />
            <Svg width={w} height={h}>
              <Path d={frame} fill={desk} fillRule="evenodd" />
              {/* The stack of paper under the page, on the right and along the bottom. */}
              {PAPER.map((c, i) => (
                <Rect key={`r${i}`} x={w - EDGE + i} y={TOP + 4 + i} width={1} height={Math.max(0, innerH - 8 - i * 2)} fill={c} opacity={0.9} />
              ))}
              {PAPER.slice(0, 5).map((c, i) => (
                <Rect key={`b${i}`} x={EDGE + 6 + i} y={h - BOTTOM + i + 1} width={Math.max(0, innerW - 12 - i * 2)} height={1} fill={c} opacity={0.9} />
              ))}
              {/* The cloth edge on the left. */}
              <Rect x={EDGE - 1.5} y={TOP + 3} width={1.5} height={Math.max(0, innerH - 6)} fill="rgba(245,240,232,0.22)" />
              {/* Ribbon bookmark, shown while this page is saved. */}
              {bookmarked ? (
                <Path d={`M${w - EDGE - 34} ${TOP} h14 v44 l-7 -7 l-7 7 Z`} fill="#A61E3A" />
              ) : null}
            </Svg>
          </View>
        ) : null}
      </Animated.View>
    </View>
  )
}

const s = StyleSheet.create({
  room: { flex: 1, overflow: 'hidden' },
  book: {
    flex: 1,
    shadowColor: '#000', shadowOpacity: 0.38, shadowRadius: 22, shadowOffset: { width: 0, height: 12 },
    elevation: 10,
  },
})
