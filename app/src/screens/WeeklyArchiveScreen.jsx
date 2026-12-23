/**
 * WeeklyArchiveScreen: past issues of The Weekly Blueprint, and the pages a member saved.
 *
 * "All issues" lists every live issue, newest first, with its cover picture. "Saved pages" lists
 * the pages the member bookmarked while reading. Both open the reader on the right issue and page.
 * If the database update is not applied yet, or the network fails, the screen says so calmly and
 * never crashes.
 */
import { tap as pullTap } from '../lib/haptics'
import { useState, useEffect, useCallback } from 'react'
import { View, Text, ScrollView, TouchableOpacity, StyleSheet } from 'react-native'
import RefreshControl from '../components/ui/BrandRefresh'
import { Image } from 'expo-image'
import { useSafeAreaInsets } from 'react-native-safe-area-context'
import { Bookmark, ChevronRight } from 'lucide-react-native'
import AppHeader, { PageTitle } from '../components/ui/AppHeader'
import { useAdTokens } from '../components/ads/adTheme'
import { fonts, radius } from '../constants/theme'
import { fetchArchive, listSavedPages } from '../lib/weeklyApi'
import { formatDublin } from '../lib/weekly/publish'

const isHttps = u => typeof u === 'string' && /^https:\/\//i.test(u)

function dateText(value) {
  if (!value) return ''
  try {
    const d = new Date(`${String(value).slice(0, 10)}T12:00:00Z`)
    if (Number.isNaN(d.getTime())) return ''
    return d.toLocaleDateString('en-IE', { day: 'numeric', month: 'long', year: 'numeric', timeZone: 'Europe/Dublin' })
  } catch { return '' }
}

export default function WeeklyArchiveScreen({ navigation }) {
  const t = useAdTokens()
  const { colors } = t
  const insets = useSafeAreaInsets()
  const [tab, setTab] = useState('issues')
  const [issues, setIssues] = useState(null)
  const [saved, setSaved] = useState(null)
  const [refreshing, setRefreshing] = useState(false)

  const load = useCallback(async () => {
    const [a, b] = await Promise.all([fetchArchive().catch(() => []), listSavedPages().catch(() => [])])
    setIssues(a)
    setSaved(b)
    setRefreshing(false)
  }, [])

  useEffect(() => { load() }, [load])

  const open = (issueId, page) => navigation.navigate('WeeklyBlueprint', { issueId, ...(Number.isInteger(page) ? { page } : {}) })

  const Tab = ({ id, label }) => {
    const on = tab === id
    return (
      <TouchableOpacity
        onPress={() => setTab(id)}
        activeOpacity={0.8}
        accessibilityRole="tab"
        accessibilityState={{ selected: on }}
        style={[s.tab, { backgroundColor: on ? colors.accentBg : colors.surface, borderColor: on ? colors.accentBg : colors.border }]}
      >
        <Text style={[s.tabText, { color: on ? colors.accentFg : colors.textPrimary }]}>{label}</Text>
      </TouchableOpacity>
    )
  }

  return (
    <View style={[s.screen, { backgroundColor: colors.background }]}>
      <AppHeader navigation={navigation} showBack />
      <ScrollView
        contentContainerStyle={[s.content, { paddingBottom: insets.bottom + 40 }]}
        showsVerticalScrollIndicator={false}
        refreshControl={<RefreshControl refreshing={refreshing} onRefresh={() => { pullTap(); setRefreshing(true); load() }} tintColor={t.accent} colors={[t.accent]} />}
      >
        <PageTitle title="The Weekly Blueprint" subtitle="Every issue, in one place" />
        <View style={s.tabs} accessibilityRole="tablist">
          <Tab id="issues" label="All issues" />
          <Tab id="saved" label={saved && saved.length ? `Saved pages (${saved.length})` : 'Saved pages'} />
        </View>

        {tab === 'issues' && (
          issues === null ? <Text style={[s.note, { color: colors.muted }]}>Loading</Text>
          : issues.length === 0 ? <Text style={[s.note, { color: colors.muted }]}>No issues to show yet. Pull down to try again.</Text>
          : issues.map(it => (
            <TouchableOpacity
              key={it.id}
              activeOpacity={0.8}
              onPress={() => open(it.id)}
              accessibilityRole="button"
              accessibilityLabel={`Open issue ${it.issue_number ?? ''}${it.theme ? `, ${it.theme}` : ''}`}
              style={[s.card, { backgroundColor: colors.surface, borderColor: colors.border }]}
            >
              <View style={[s.thumb, { backgroundColor: '#14294A' }]}>
                {isHttps(it.cover_url) ? <Image source={{ uri: it.cover_url }} style={StyleSheet.absoluteFill} contentFit="cover" accessible={false} /> : null}
                {it.issue_number != null && <Text style={s.thumbNum}>{it.issue_number}</Text>}
              </View>
              <View style={s.cardBody}>
                <Text style={[s.cardTitle, { color: colors.textPrimary }]} numberOfLines={2}>
                  {it.issue_number != null ? `Issue ${it.issue_number}` : 'Issue'}
                </Text>
                {!!it.theme && <Text style={[s.cardSub, { color: colors.textSecondary || colors.muted }]} numberOfLines={2}>{it.theme}</Text>}
                <Text style={[s.cardMeta, { color: colors.muted }]}>
                  {[dateText(it.week_of || it.published_at), Number(it.reading_minutes) > 0 ? `${Math.round(Number(it.reading_minutes))} min read` : ''].filter(Boolean).join(' · ')}
                </Text>
              </View>
              <ChevronRight size={18} color={colors.muted} strokeWidth={2} />
            </TouchableOpacity>
          ))
        )}

        {tab === 'saved' && (
          saved === null ? <Text style={[s.note, { color: colors.muted }]}>Loading</Text>
          : saved.length === 0 ? (
            <View style={s.empty}>
              <Bookmark size={28} color={colors.muted} strokeWidth={1.6} />
              <Text style={[s.note, { color: colors.muted }]}>Nothing saved yet. Tap the bookmark on any page to keep it here.</Text>
            </View>
          ) : saved.map(it => (
            <TouchableOpacity
              key={`${it.issue_id}-${it.page_id}`}
              activeOpacity={0.8}
              onPress={() => open(it.issue_id, it.page_index)}
              accessibilityRole="button"
              accessibilityLabel={`Open saved page ${it.title || ''}`}
              style={[s.card, s.cardSlim, { backgroundColor: colors.surface, borderColor: colors.border }]}
            >
              <Bookmark size={20} color={colors.textPrimary} strokeWidth={1.8} />
              <View style={s.cardBody}>
                <Text style={[s.cardTitle, { color: colors.textPrimary }]} numberOfLines={2}>{it.title || 'Saved page'}</Text>
                <Text style={[s.cardMeta, { color: colors.muted }]}>
                  {[it.issue_number != null ? `Issue ${it.issue_number}` : '', it.saved_at ? `Saved ${formatDublin(it.saved_at, { dateOnly: true })}` : ''].filter(Boolean).join(' · ')}
                </Text>
              </View>
              <ChevronRight size={18} color={colors.muted} strokeWidth={2} />
            </TouchableOpacity>
          ))
        )}
      </ScrollView>
    </View>
  )
}

const s = StyleSheet.create({
  screen: { flex: 1 },
  content: { paddingHorizontal: 16 },
  tabs: { flexDirection: 'row', gap: 8, marginTop: 14, marginBottom: 16 },
  tab: { minHeight: 44, paddingHorizontal: 16, borderRadius: radius.pill, borderWidth: 1, alignItems: 'center', justifyContent: 'center' },
  tabText: { fontFamily: fonts.sansSemiBold, fontSize: 14 },
  note: { fontFamily: fonts.sans, fontSize: 14, lineHeight: 21, textAlign: 'center', marginTop: 12 },
  empty: { alignItems: 'center', paddingTop: 30, gap: 4 },
  card: { flexDirection: 'row', alignItems: 'center', gap: 14, padding: 12, borderRadius: radius.card, borderWidth: 1, marginBottom: 12 },
  cardSlim: { paddingVertical: 14 },
  thumb: { width: 64, height: 84, borderRadius: 8, overflow: 'hidden', alignItems: 'center', justifyContent: 'center' },
  thumbNum: { fontFamily: fonts.serif, fontSize: 28, color: '#F5F0E8' },
  cardBody: { flex: 1 },
  cardTitle: { fontFamily: fonts.sansSemiBold, fontSize: 16, lineHeight: 21 },
  cardSub: { fontFamily: fonts.sans, fontSize: 13.5, lineHeight: 19, marginTop: 2 },
  cardMeta: { fontFamily: fonts.sans, fontSize: 12.5, marginTop: 4 },
})
