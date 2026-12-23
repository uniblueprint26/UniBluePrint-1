import { useEffect, useState } from 'react'
import { View, Text, TouchableOpacity, StyleSheet } from 'react-native'
import AsyncStorage from '@react-native-async-storage/async-storage'
import { Camera, PenLine, Sparkles, X } from 'lucide-react-native'
import { fonts } from '../../constants/theme'
import { useTheme } from '../../context/ThemeContext'
import { supabase } from '../../lib/supabase'

// One gentle nudge at a time on Home: add a photo, then a short bio, then a few interests. Shows
// only when the thing is missing, never twice in a row, and "Not now" hides it for a week.
const SNOOZE_MS = 7 * 24 * 60 * 60 * 1000

export default function ProfileNudge({ userId, navigation }) {
  const { colors } = useTheme()
  const [nudge, setNudge] = useState(null)
  const key = `ubp.profileNudge.${userId}`

  useEffect(() => {
    if (!userId) return undefined
    let alive = true
    ;(async () => {
      try {
        const until = Number(await AsyncStorage.getItem(key)) || 0
        if (until > Date.now()) return
        const { data } = await supabase.from('profiles').select('avatar_url, bio, interests').eq('id', userId).maybeSingle()
        if (!alive || !data) return
        if (!data.avatar_url) setNudge({ Icon: Camera, title: 'Add a photo', text: 'People are more likely to say hello when they can see you.' })
        else if (!data.bio || !String(data.bio).trim()) setNudge({ Icon: PenLine, title: 'Say a line about you', text: 'One short sentence is plenty. It shows on your profile.' })
        else if (!Array.isArray(data.interests) || data.interests.length === 0) setNudge({ Icon: Sparkles, title: 'Pick a few interests', text: 'We use them to show you the posts you will care about.' })
      } catch { /* a nudge is never worth an error */ }
    })()
    return () => { alive = false }
  }, [userId, key])

  if (!nudge) return null
  const { Icon } = nudge
  const hide = async () => {
    setNudge(null)
    try { await AsyncStorage.setItem(key, String(Date.now() + SNOOZE_MS)) } catch { /* ignore */ }
  }
  return (
    <View style={[s.card, { backgroundColor: colors.surface, borderColor: colors.border }]}>
      <View style={[s.icon, { backgroundColor: colors.surfaceAlt }]}><Icon size={18} color={colors.textPrimary} strokeWidth={1.9} /></View>
      <View style={{ flex: 1 }}>
        <Text style={[s.title, { color: colors.textPrimary }]}>{nudge.title}</Text>
        <Text style={[s.text, { color: colors.textSecondary }]}>{nudge.text}</Text>
        <View style={s.row}>
          <TouchableOpacity accessibilityRole="button" onPress={() => navigation.getParent()?.navigate('Profile')} style={[s.btn, { backgroundColor: colors.accentBg }]}>
            <Text style={[s.btnText, { color: colors.accentFg }]}>Open my profile</Text>
          </TouchableOpacity>
          <TouchableOpacity accessibilityRole="button" onPress={hide} hitSlop={8}><Text style={[s.later, { color: colors.textSecondary }]}>Not now</Text></TouchableOpacity>
        </View>
      </View>
      <TouchableOpacity accessibilityRole="button" accessibilityLabel="Hide for a week" onPress={hide} hitSlop={10}><X size={16} color={colors.textTertiary} /></TouchableOpacity>
    </View>
  )
}

const s = StyleSheet.create({
  card: { flexDirection: 'row', gap: 12, padding: 14, borderRadius: 16, borderWidth: 1, marginBottom: 12, alignItems: 'flex-start' },
  icon: { width: 36, height: 36, borderRadius: 18, alignItems: 'center', justifyContent: 'center' },
  title: { fontFamily: fonts.sansSemiBold, fontSize: 15 },
  text: { fontFamily: fonts.sans, fontSize: 13, lineHeight: 19, marginTop: 2 },
  row: { flexDirection: 'row', alignItems: 'center', gap: 16, marginTop: 10 },
  btn: { paddingHorizontal: 14, paddingVertical: 9, borderRadius: 20 },
  btnText: { fontFamily: fonts.sansSemiBold, fontSize: 13 },
  later: { fontFamily: fonts.sansMedium, fontSize: 13 },
})
