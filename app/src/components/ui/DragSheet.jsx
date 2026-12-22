import { useRef, useMemo, useCallback } from 'react'
import { Animated, PanResponder } from 'react-native'
import { tap } from '../../lib/haptics'

// The panel of a bottom sheet. Drag it down by the handle or the title row and
// it closes, like any iPhone sheet. Drags that start lower down are left alone,
// so lists and forms inside still scroll. Use it in place of the View (or the
// Pressable) that holds the sheet's content, and pass the close function.
const ZONE = 84
const CLOSE_DISTANCE = 90
const CLOSE_SPEED = 0.9

export default function DragSheet({ onClose, style, children, zone = ZONE, ...rest }) {
  const y = useRef(new Animated.Value(0)).current
  const top = useRef(0)
  const grabbed = useRef(false)
  const closeRef = useRef(onClose)
  closeRef.current = onClose

  const pan = useMemo(() => PanResponder.create({
    // Claims a tap on empty sheet background so it never reaches the backdrop and closes the sheet.
    onStartShouldSetPanResponder: () => true,
    onMoveShouldSetPanResponder: (_e, g) => g.y0 - top.current < zone && g.dy > 6 && g.dy > Math.abs(g.dx) * 1.2,
    onPanResponderGrant: (_e, g) => { grabbed.current = g.y0 - top.current < zone },
    onPanResponderMove: (_e, g) => { if (grabbed.current) y.setValue(Math.max(0, g.dy)) },
    onPanResponderRelease: (_e, g) => {
      if (grabbed.current && (g.dy > CLOSE_DISTANCE || g.vy > CLOSE_SPEED)) {
        tap()
        Animated.timing(y, { toValue: 600, duration: 160, useNativeDriver: true }).start(() => {
          closeRef.current?.()
          y.setValue(0)
        })
      } else {
        Animated.spring(y, { toValue: 0, useNativeDriver: true, bounciness: 0 }).start()
      }
    },
    onPanResponderTerminate: () => Animated.spring(y, { toValue: 0, useNativeDriver: true, bounciness: 0 }).start(),
  }), [y, zone])

  const onLayout = useCallback(e => { top.current = e.nativeEvent.layout.y }, [])

  return (
    <Animated.View {...rest} {...pan.panHandlers} onLayout={onLayout} style={[style, { transform: [{ translateY: y }] }]}>
      {children}
    </Animated.View>
  )
}
