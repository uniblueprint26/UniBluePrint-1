import { ScrollView, View, Text, TouchableOpacity, StyleSheet } from 'react-native'
import { fonts } from '../../constants/theme'
import { useTheme } from '../../context/ThemeContext'

// The four Handler-side Studio screens, in the order they appear here.
// `active` is the current screen's own name, so each screen just passes its
// own key and the row highlights itself correctly without extra state.
const TABS = [
  { key: 'StudioQueue',   label: 'Queue' },
  { key: 'PromptLibrary', label: 'Prompts' },
  { key: 'Availability',  label: 'Availability' },
  { key: 'Specialism',    label: 'Specialisms' },
]

/**
 * Sits under the header on every Handler Studio screen so a Handler can move
 * between Queue, Prompt Library, Availability, and Specialisms without going
 * back out to Home first. Uses navigation.replace() rather than navigate(),
 * so switching tabs swaps the current screen instead of stacking a new one
 * on top of it, matching how a tab bar should feel even though these are
 * plain stack screens, not a nested tab navigator.
 */
export default function StudioTabBar({ navigation, active }) {
  const { colors } = useTheme()
  const styles = __gs_styles(colors)
  return (
    <View style={styles.wrap}>
      <ScrollView
        horizontal
        showsHorizontalScrollIndicator={false}
        style={styles.scroll}
        contentContainerStyle={styles.row}
      >
        {TABS.map(tab => {
          const isActive = tab.key === active
          return (
            <TouchableOpacity accessibilityRole="tab" accessibilityState={{ selected: isActive }}
              key={tab.key}
              style={[styles.pill, isActive && styles.pillActive]}
              activeOpacity={0.7}
              onPress={() => !isActive && navigation.replace(tab.key)}
            >
              <Text style={[styles.pillText, isActive && styles.pillTextActive]}>{tab.label}</Text>
            </TouchableOpacity>
          )
        })}
      </ScrollView>
    </View>
  )
}

function __gs_styles(colors) {
  return StyleSheet.create({
  wrap: { marginHorizontal: -16, marginBottom: 16 },
  scroll: { flexGrow: 0 },
  row: { gap: 8, paddingHorizontal: 16 },
  pill: {
    minHeight: 40, paddingHorizontal: 16, borderRadius: 999, justifyContent: 'center',
    backgroundColor: colors.surface, borderWidth: 1, borderColor: colors.border,
  },
  pillActive: { backgroundColor: colors.accentBg, borderColor: colors.accentBg },
  pillText: { fontFamily: fonts.sansMedium, fontSize: 13.5, color: colors.textPrimary },
  pillTextActive: { color: colors.accentFg, fontFamily: fonts.sansSemiBold },
  })
}
