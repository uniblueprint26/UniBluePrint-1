import { View, Text } from 'react-native'
import { useTheme } from '../../context/ThemeContext'
import { dotStyles, signupStyles } from './signupStyles'

export function StepDots({ current, total }) {
  const { colors } = useTheme()
  const dot = dotStyles(colors)
  return (
    <View
      style={dot.row}
      accessibilityRole="progressbar"
      accessibilityLabel={`Step ${current} of ${total}`}
      accessibilityValue={{ min: 1, max: total, now: current }}
    >
      {Array.from({ length: total }).map((_, i) => (
        <View key={i} style={[dot.pip, i + 1 <= current && dot.pipDone]} />
      ))}
    </View>
  )
}

export function Field({ label, icon: Icon, children }) {
  const { colors } = useTheme()
  const styles = signupStyles(colors)
  return (
    <View style={styles.field}>
      <Text style={styles.label}>{label}</Text>
      <View style={styles.inputWrap}>
        <Icon size={16} color={colors.muted} style={{ marginRight: 10, flexShrink: 0 }} />
        {children}
      </View>
    </View>
  )
}

// ── Main screen ───────────────────────────────────────────────────────────────

