import { RefreshControl } from 'react-native'
import { useTheme } from '../../context/ThemeContext'
import { PILLARS } from '../../constants/pillars'

// Pull to refresh in the UBP colours: the spinner takes the pillar blue on iPhone and cycles the
// five pillar colours on Android. Same props as the system RefreshControl.
const KEYS = ['foundation', 'elevation', 'lifestyle', 'campus', 'course']
const DARK = ['#8FB0E8', '#B3A3EE', '#F28A98', '#EC9A74', '#62C5B3']

export default function BrandRefresh(props) {
  const { isDark, colors } = useTheme()
  const cycle = KEYS.map((k, i) => (isDark ? DARK[i] : PILLARS[k].color))
  return (
    <RefreshControl
      {...props}
      tintColor={isDark ? DARK[0] : PILLARS.foundation.color}
      colors={cycle}
      progressBackgroundColor={colors.surface}
    />
  )
}
