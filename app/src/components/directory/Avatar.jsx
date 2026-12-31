import { View, Text } from 'react-native'
import PersonPhoto from '../ui/PersonPhoto'
import { fonts, photoEdge } from '../../constants/theme'
import { useTheme } from '../../context/ThemeContext'
import { avatarColorFor, initialsFor } from './helpers'

// Round avatar: the person's photo when they have one, otherwise initials on
// a colour that is stable for that person. The initials sit underneath the
// photo, so they also show if the photo cannot be loaded.
export default function Avatar({ person, size = 48, style }) {
  const { isDark } = useTheme()
  const name = person?.full_name || person?.name
  return (
    <View
      accessible
      accessibilityLabel={name ? `${name}, profile photo` : 'Profile photo'}
      style={[
        { width: size, height: size, borderRadius: size / 2, backgroundColor: avatarColorFor(person?.id), alignItems: 'center', justifyContent: 'center' },
        style,
      ]}
    >
      <Text style={{ fontFamily: fonts.serif, fontSize: Math.round(size * 0.36), color: '#FFFFFF' }}>{initialsFor(name)}</Text>
      <PersonPhoto userId={person?.id} url={person?.avatar_url} style={photoEdge(isDark)} />
    </View>
  )
}
