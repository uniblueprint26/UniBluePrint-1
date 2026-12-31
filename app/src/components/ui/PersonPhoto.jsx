import { useState } from 'react'
import { StyleSheet } from 'react-native'
import Img from './Img'
import { useProfileAvatar } from '../../lib/profileAvatar'

// A person's photo, laid over the circle that already shows their initials.
//
//   <View style={s.avatar}><Text>DY</Text><PersonPhoto userId={post.user_id} name={name} /></View>
//
// It draws nothing until there is a photo, and nothing if the photo cannot be
// loaded, so the initials underneath are always the fallback. Pass `url` when
// the screen already has the photo, otherwise it is looked up from userId.
export default function PersonPhoto({ userId, url, name, style }) {
  const looked = useProfileAvatar(url ? null : userId)
  const [broken, setBroken] = useState(null)
  const src = url || looked
  if (!src || broken === src) return null
  return (
    <Img
      source={{ uri: src }}
      style={[StyleSheet.absoluteFill, { borderRadius: 999 }, style]}
      resizeMode="cover"
      transition={120}
      onError={() => setBroken(src)}
      accessibilityIgnoresInvertColors
      accessibilityLabel={name ? `${name}, profile photo` : undefined}
    />
  )
}
