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
const INSET = 12         // desk showing at each side of the page
const TOP = 12           // desk above the page
const BOTTOM = 26        // desk under the page, with the stack of paper
const PAPER = ['#EFE8D6', '#D9D0BA', '#EFE8D6', '#CFC5AC', '#EFE8D6', '#D9D0BA', '#EFE8D6', '#CFC5AC']
const DESK_LIGHT = '#D3C6AC' // the warm desk the book rests on in light mode, as in the mockup
const DESK_DARK = '#0B1626'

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
  // The page is a card on the desk: the pages are drawn at their full width and scaled down a touch so a
  // margin of desk shows all round, with rounded corners, a heavy shadow and the paper stack beside it.
  const cardW = Math.max(0, w - INSET * 2)
  const cardH = Math.max(0, h - TOP - BOTTOM)
  const k = w ? cardW / w : 1
  const innerH = w && h ? cardH / k : undefined
  const paper = isDark ? '#E9E2D2' : '#F3EDE0'

  return (
    <View style={[s.room, { backgroundColor: desk }]} onLayout={e => setSize({ w: e.nativeEvent.layout.width, h: e.nativeEvent.layout.height })}>
      {photoUrl ? <Image source={{ uri: photoUrl }} blurRadius={22} resizeMode="cover" style={[StyleSheet.absoluteFill, { opacity: 0.55 }]} accessibilityElementsHidden importantForAccessibility="no" /> : null}
      <View style={[StyleSheet.absoluteFill, { backgroundColor: desk, opacity: photoUrl ? 0.72 : 1 }]} pointerEvents="none" />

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
              {PAPER.map((c, i) => (
                <Rect key={`r${i}`} x={INSET + cardW + i} y={TOP + 8 + i} width={1} height={Math.max(0, cardH - 14 - i * 2)} fill={c} />
              ))}
              {PAPER.slice(0, 6).map((c, i) => (
                <Rect key={`b${i}`} x={INSET + 10 + i} y={TOP + cardH + i} width={Math.max(0, cardW - 20 - i * 2)} height={1} fill={c} />
              ))}
            </Svg>
            <View pointerEvents="none" style={[s.shadow, { left: INSET, top: TOP, width: cardW, height: cardH, backgroundColor: paper }]} />
          </>
        ) : null}

        <View style={w && h ? { position: 'absolute', left: INSET, top: TOP, width: cardW, height: cardH, borderRadius: 7, overflow: 'hidden' } : { flex: 1 }}>
          <View style={w && h ? { width: w, height: innerH, transformOrigin: '0 0', transform: [{ scale: k }] } : { flex: 1 }}>
            {children}
          </View>
          {w && h ? (
            <View style={StyleSheet.absoluteFill} pointerEvents="none">
              {/* The gutter: the page curves away into the spine on the left, and a little at the right. */}
              <LinearGradient colors={['rgba(0,0,0,0.15)', 'rgba(0,0,0,0)']} start={{ x: 0, y: 0 }} end={{ x: 1, y: 0 }} style={{ position: 'absolute', left: 0, top: 0, bottom: 0, width: 24 }} />
              <LinearGradient colors={['rgba(0,0,0,0)', 'rgba(0,0,0,0.10)']} start={{ x: 0, y: 0 }} end={{ x: 1, y: 0 }} style={{ position: 'absolute', right: 0, top: 0, bottom: 0, width: 12 }} />
            </View>
          ) : null}
        </View>

        {w && h && bookmarked ? (
          <Svg width={w} height={h} style={StyleSheet.absoluteFill} pointerEvents="none">
            <Path d={`M${INSET + cardW - 40} ${TOP} h14 v44 l-7 -7 l-7 7 Z`} fill="#A61E3A" />
          </Svg>
        ) : null}
      </Animated.View>
    </View>
  )
}

const s = StyleSheet.create({
  room: { flex: 1, overflow: 'hidden' },
  shadow: {
    position: 'absolute', borderRadius: 7,
    shadowColor: '#000', shadowOpacity: 0.42, shadowRadius: 20, shadowOffset: { width: 0, height: 12 },
    elevation: 12,
  },
})
