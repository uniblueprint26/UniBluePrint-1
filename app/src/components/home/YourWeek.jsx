import { useEffect, useState } from 'react'
import { View, Text, TouchableOpacity, StyleSheet } from 'react-native'
import AsyncStorage from '@react-native-async-storage/async-storage'
import { fonts } from '../../constants/theme'
import { useTheme } from '../../context/ThemeContext'
import { supabase } from '../../lib/supabase'

// Your week in UBP: a small recap on Sunday and Monday. How many posts you made, how many
// reactions they got, what you saved. Only shown when there is something to say, and hidden for
// the rest of the week once you close it. Private to you.
function weekKey(d = new Date()) {
  const x = new Date(Date.UTC(d.getFullYear(), d.getMonth(), d.getDate()))
  x.setUTCDate(x.getUTCDate() - ((x.getUTCDay() + 6) % 7))
  return x.toISOString().slice(0, 10)
}

export default function YourWeek({ userId }) {
  const { colors } = useTheme()
  const [stats, setStats] = useState(null)
  const key = `ubp.yourWeek.${userId}.${weekKey()}`

  useEffect(() => {
    if (!userId) return undefined
    const day = new Date().getDay() // 0 Sunday, 1 Monday
    if (day !== 0 && day !== 1) return undefined
    let alive = true
    ;(async () => {
      try {
        if (await AsyncStorage.getItem(key)) return
        const since = new Date(Date.now() - 7 * 86400000).toISOString()
        const [posts, saves] = await Promise.all([
          supabase.from('feed_posts').select('id, reaction_count').eq('user_id', userId).gte('created_at', since).limit(100),
          supabase.from('feed_saved_posts').select('post_id', { count: 'exact', head: true }).eq('user_id', userId).gte('created_at', since),
        ])
        const rows = posts.data || []
        const out = { posts: rows.length, reactions: rows.reduce((n, r) => n + (r.reaction_count || 0), 0), saves: saves.count || 0 }
        if (alive && (out.posts || out.saves)) setStats(out)
      } catch { /* a recap is never worth an error */ }
    })()
    return () => { alive = false }
  }, [userId, key])

  if (!stats) return null
  const hide = async () => { setStats(null); try { await AsyncStorage.setItem(key, '1') } catch { /* ignore */ } }
  const cells = [['Posts', stats.posts], ['Reactions', stats.reactions], ['Saved', stats.saves]]
  return (
    <View style={[s.card, { backgroundColor: colors.surface, borderColor: colors.border }]} accessibilityLabel={`Your week. ${stats.posts} posts, ${stats.reactions} reactions, ${stats.saves} saved.`}>
      <View style={s.head}>
        <Text style={[s.title, { color: colors.textPrimary }]}>Your week in UBP</Text>
        <TouchableOpacity onPress={hide} accessibilityRole="button" hitSlop={10}><Text style={[s.close, { color: colors.textSecondary }]}>Close</Text></TouchableOpacity>
      </View>
      <View style={s.row}>
        {cells.map(([label, n]) => (
          <View key={label} style={s.cell}>
            <Text style={[s.num, { color: colors.textPrimary }]}>{n}</Text>
            <Text style={[s.label, { color: colors.textSecondary }]}>{label}</Text>
          </View>
        ))}
      </View>
    </View>
  )
}

const s = StyleSheet.create({
  card: { padding: 14, borderRadius: 16, borderWidth: 1, marginBottom: 12 },
  head: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  title: { fontFamily: fonts.serif, fontSize: 18 },
  close: { fontFamily: fonts.sansMedium, fontSize: 13 },
  row: { flexDirection: 'row', marginTop: 10 },
  cell: { flex: 1, alignItems: 'center' },
  num: { fontFamily: fonts.serif, fontSize: 28 },
  label: { fontFamily: fonts.sansMedium, fontSize: 12, marginTop: 2 },
})
