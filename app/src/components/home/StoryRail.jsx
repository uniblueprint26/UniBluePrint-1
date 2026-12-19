import { View, Text, TouchableOpacity, ScrollView, StyleSheet } from 'react-native'
import { fonts } from '../../constants/theme'
import { useTheme } from '../../context/ThemeContext'
import { PILLARS } from '../../constants/pillars'
import { usePillarOrder } from '../../hooks/usePillarOrder'

// The row of words under the page title: the blueprints, written across the top
// (Foundation, Elevation, Lifestyle, Campus, Course). It replaced the circles.
// Everything else is one tap away on the Blueprint button and the menu. Names,
// colours and routes all come from PILLARS, so a pillar looks the same here as
// everywhere else in the app.

// The Foundation colour is navy, which vanishes on the dark page, so in dark mode
// it falls back to the text colour. Other colours are lifted toward white.
const NAVY_PILLARS = new Set(['foundation', 'compass'])
function lighten(hex, amt) {
  const n = parseInt(hex.slice(1), 16)
  const mix = c => Math.round(c + (255 - c) * amt)
  const r = mix((n >> 16) & 255), g = mix((n >> 8) & 255), b = mix(n & 255)
  return '#' + [r, g, b].map(v => v.toString(16).padStart(2, '0')).join('')
}
function accentFor(pillar, colors, isDark) {
  if (!isDark) return pillar.color
  return NAVY_PILLARS.has(pillar.key) ? colors.textPrimary : lighten(pillar.color, pillar.key === 'elevation' ? 0.55 : 0.35)
}

export default function StoryRail({ navigation }) {
  const { colors, isDark } = useTheme()
  // Foundation is left out while it is closed on iOS and Android.
  const pillarKeys = usePillarOrder(['compass'])
  const s = getStyles(colors)

  return (
    <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={s.row}>
      {pillarKeys.map(key => {
        const p = PILLARS[key]
        const c = accentFor(p, colors, isDark)
        return (
          <TouchableOpacity
            key={key}
            style={s.item}
            activeOpacity={0.7}
            onPress={() => navigation.navigate(p.route)}
            accessibilityRole="button"
            accessibilityLabel={p.label}
          >
            <Text style={s.label} numberOfLines={1} maxFontSizeMultiplier={1.3}>{p.short ?? p.label}</Text>
            <View style={[s.bar, { backgroundColor: c }]} />
          </TouchableOpacity>
        )
      })}
    </ScrollView>
  )
}

function getStyles(colors) {
  return StyleSheet.create({
    row: { paddingHorizontal: 16, gap: 14 },
    item: { minHeight: 44, justifyContent: 'center', alignItems: 'flex-start' },
    label: { fontFamily: fonts.sansSemiBold, fontSize: 14, color: colors.textPrimary },
    bar: { height: 3, width: '100%', borderRadius: 2, marginTop: 5, opacity: 0.85 },
  })
}
