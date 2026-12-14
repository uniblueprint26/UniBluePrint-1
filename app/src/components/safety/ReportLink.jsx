import { TouchableOpacity, Text } from 'react-native'
import { Flag } from 'lucide-react-native'
import { fonts } from '../../constants/theme'
import { useTheme } from '../../context/ThemeContext'
import { useReport } from './ReportProvider'

// A quiet "Report this ..." line for the foot of a profile (a coach or a partner).
// Opens the shared report sheet. `target` is the same object openReport() takes:
// { contentType, contentId, noun }. Coaches and partners can edit their own text
// and photos, so every profile has a report path (Apple 1.2, Google UGC policy).
export default function ReportLink({ target, label = 'Report this profile' }) {
  const { colors } = useTheme()
  const { openReport } = useReport()
  if (!target || target.contentId == null) return null
  return (
    <TouchableOpacity
      onPress={() => openReport(target)}
      activeOpacity={0.7}
      hitSlop={{ top: 14, bottom: 14, left: 14, right: 14 }}
      accessibilityRole="button"
      accessibilityLabel={label}
      style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 6, minHeight: 44, marginTop: 8 }}
    >
      <Flag size={14} color={colors.textSecondary} strokeWidth={1.8} />
      <Text style={{ fontFamily: fonts.sansMedium, fontSize: 13, color: colors.textSecondary }}>{label}</Text>
    </TouchableOpacity>
  )
}
