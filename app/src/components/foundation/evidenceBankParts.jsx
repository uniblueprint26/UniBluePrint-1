import { Text, TouchableOpacity, View } from 'react-native'
import { useTheme } from '../../context/ThemeContext'
import { envelopePaper } from './envelopePaper'
import { getStyles } from './evidenceBankStyles'

/** Vertical list of radio rows — a real radio control (circle + fill), not a
 *  pill grid, for the "Where?" step: Work / College / Leadership / Project /
 *  Challenge / Achievement, single-select. */
export function RadioOptions({ options, value, onChange }) {
  const { colors } = useTheme()
  const { isDark } = useTheme()
  const paper = envelopePaper(isDark)
  const styles = getStyles(colors)
  return (
    <View style={{ gap: 10 }}>
      {options.map(opt => {
        const active = value === opt.value
        const Icon = opt.icon
        return (
          <TouchableOpacity
            key={opt.value}
            activeOpacity={0.8}
            onPress={() => onChange(opt.value)}
            style={[styles.radioRow, { backgroundColor: paper.letter, borderColor: paper.edge }, active && { borderColor: colors.accentBg, borderWidth: 2 }]}
            accessibilityRole="radio"
            accessibilityState={{ checked: active }}
          >
            {!!Icon && (
              <View style={[styles.radioSeal, { backgroundColor: active ? paper.sealBg : paper.body, borderColor: paper.edge }]}>
                <Icon size={14} color={active ? paper.sealFg : colors.textPrimary} strokeWidth={2} />
              </View>
            )}
            <Text style={[styles.radioLabel, active && styles.radioLabelActive]}>{opt.label}</Text>
          </TouchableOpacity>
        )
      })}
    </View>
  )
}
