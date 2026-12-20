import { View, StyleSheet } from 'react-native'
import Svg, { Defs, Pattern, Path, Rect } from 'react-native-svg'
import { LinearGradient } from 'expo-linear-gradient'

// The blueprint grid on the navy hero: faint lines every 28, fading out toward the bottom.
// `bg` is the hero colour the grid fades into. Draws nothing that can be tapped.
const LINE = 'rgba(245,240,232,0.06)'

export default function HeroGrid({ bg, id = 'heroGrid' }) {
  return (
    <View style={StyleSheet.absoluteFill} pointerEvents="none">
      <Svg style={StyleSheet.absoluteFill}>
        <Defs>
          <Pattern id={id} width={28} height={28} patternUnits="userSpaceOnUse">
            <Path d="M 28 0 L 0 0 0 28" fill="none" stroke={LINE} strokeWidth={1} />
          </Pattern>
        </Defs>
        <Rect x="0" y="0" width="100%" height="100%" fill={`url(#${id})`} />
      </Svg>
      <LinearGradient colors={['rgba(0,0,0,0)', bg]} locations={[0.1, 0.95]} style={StyleSheet.absoluteFill} />
    </View>
  )
}
