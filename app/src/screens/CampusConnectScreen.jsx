import { useState, useEffect } from 'react'
import { ScrollView, View, Text, TouchableOpacity, StyleSheet } from 'react-native'
import RefreshControl from '../components/ui/BrandRefresh'
import { tap } from '../lib/haptics'
import { useSafeAreaInsets } from 'react-native-safe-area-context'
import {
  Armchair, Car, CalendarDays, GraduationCap, Search, Users, Plus, Ticket, ChevronRight,
  Building2, MapPin, DoorOpen, Footprints, CloudSun, Bus, Trophy, MessageCircle, FileText, ShieldCheck, ExternalLink, LifeBuoy, Briefcase, BookMarked, Library,
} from 'lucide-react-native'

import { ComposerBar } from '../components/home/FeedControls'
import AppHeader, { PageTitle } from '../components/ui/AppHeader'
import BoardPickerModal from '../components/campusConnect/BoardPickerModal'
import PulseQuestions from '../components/campusConnect/PulseQuestions'
import { Card, SectionRow, TileGrid, useTone } from '../components/campusConnect/CampusKit'
import LiveRail from '../components/live/LiveRail'
import { MoodPulse } from '../components/feed/FeedKit'
import { fetchMoodPulse, DEFAULT_BUZZ_WINDOW } from '../lib/feed'
import { useCampus, useBoardCounts, countLine, useCampusMemberCount } from '../lib/campus'
import { STARTER_POSTS } from '../constants/starterPosts'
import ErrorState from '../components/ui/ErrorState'
import SlowLoad from '../components/ui/SlowLoad'
import { communityBoardsFor } from '../constants/communityBoards'
import { useUserType } from '../hooks/useUserType'
import { communityWords } from '../constants/userTypes'
import { CAMPUS_BOARDS } from '../constants/campusBoards'
import { useComingSoonEnabled } from '../constants/comingSoon'
import { usePriorityEnabled, useAppFlag } from '../hooks/useAppFlags'
import { fonts } from '../constants/theme'
import { supportFor, topSupportLink } from '../constants/supportLinks'
import { openLink } from '../components/explore/ToolBits'
import { priorityColors, priorityFonts } from '../constants/priorityTheme'
import { useAuth } from '../context/AuthContext'

// Campus Connect hub (founder pick r3-11 A). Your own community in the same
// situation: for college students that is their campus, for apprentices and
// workers it is their own group. The weekly Pulse comes first, then the boards,
// then the campus toolkit.

const PRIORITY_GOLD = priorityColors.gold
const PRIORITY_BG = priorityColors.bg

// The boards on the hub, by kind of member. Every key is a real board in
// constants/campusBoards.js. Nothing here assumes college for people who are not.
const BOARD_TILE = {
  accommodation: { title: 'Accommodation', Icon: Armchair },
  carpool: { title: 'Ride shares', Icon: Car },
  events: { title: 'Events', Icon: CalendarDays },
  'study-groups': { title: 'Study groups', Icon: GraduationCap },
  'lost-found': { title: 'Lost and found', Icon: Search },
  clubs: { title: 'Clubs and societies', Icon: Users },
  problems: { title: 'Problems and solutions', Icon: LifeBuoy },
  opportunities: { title: 'Opportunities', Icon: Briefcase },
  conversations: { title: 'Conversations', Icon: MessageCircle },
}

const HUB_KEYS_BY_TYPE = {
  student: ['accommodation', 'carpool', 'events', 'study-groups', 'lost-found', 'clubs'],
  apprentice: ['carpool', 'events', 'problems', 'opportunities', 'conversations', 'lost-found'],
  worker: ['carpool', 'events', 'opportunities', 'problems', 'conversations', 'lost-found'],
  gap_year: ['events', 'opportunities', 'conversations', 'carpool', 'problems', 'lost-found'],
}

function hubBoardsFor(userType) {
  const keys = HUB_KEYS_BY_TYPE[userType] || HUB_KEYS_BY_TYPE.student
  return keys.map(key => ({ key, ...BOARD_TILE[key] }))
}

const TOOLKIT = [
  { key: 'busy', title: 'Busy spots', sub: 'Where is quiet right now', Icon: MapPin, route: 'BusySpots' },
  { key: 'rooms', title: 'Study rooms', sub: 'Share a booked slot', Icon: DoorOpen, route: 'StudyRooms' },
  { key: 'buddy', title: 'Commute buddy', sub: 'Travel with someone', Icon: Footprints, route: 'CommuteBuddy' },
  { key: 'weather', title: 'Weather', sub: 'And what to wear', Icon: CloudSun, route: 'CampusToolkit', params: { view: 'weather' } },
  { key: 'transport', title: 'Transport', sub: 'Official links', Icon: Bus, route: 'CampusToolkit', params: { view: 'transport' } },
  { key: 'ranked', title: 'Campus ranked', sub: 'Colleges compared', Icon: Trophy, route: 'CampusRanked' },
]

export default function CampusConnectScreen({ navigation }) {
  const { colors, accent, tint } = useTone('campus')
  const insets = useSafeAreaInsets()
  const campus = useCampus()
  const priorityOn = usePriorityEnabled()
  const { userType } = useUserType()
  const { user } = useAuth()
  const counts = useBoardCounts()
  const [pulling, setPulling] = useState(false)
  const members = useCampusMemberCount(campus.institution)
  const [pickerOpen, setPickerOpen] = useState(false)
  const [moodPulse, setMoodPulse] = useState({ total: 0, counts: {} })
  useEffect(() => {
    fetchMoodPulse(DEFAULT_BUZZ_WINDOW).then(setMoodPulse).catch(() => {})
  }, [])

  // The wording never assumes everyone is in college.
  // One helper (constants/userTypes.js) decides the words for every Campus Connect screen.
  const words = communityWords(userType)
  const communityName = words.isCollege ? (campus.short || null) : words.Yours
  const comingOn = useComingSoonEnabled()
  const boardCount = CAMPUS_BOARDS.filter(b => comingOn || !b.coming).length

  // With the community boards switch on, apprentices, workers and a gap year see their own four
  // boards first, then two shared ones. Students always see the college boards.
  const communityOn = useAppFlag('community_boards_enabled').value
  const own = communityBoardsFor(userType, communityOn).slice(0, 4).map(b => ({ key: b.key, title: b.title, Icon: b.Icon, sub: b.sub }))
  const shared = hubBoardsFor(userType).map(b => ({ ...b, sub: countLine(counts[b.key], !!STARTER_POSTS[b.key]) }))
  // Notes, past papers and study resources are boards too. The words change with who you are, so
  // an apprentice or a worker never sees "past papers" they do not have.
  const libraryTiles = words.place === 'campus' ? [
    { key: 'lib-notes', title: 'Shared notes', sub: 'From your campus', Icon: FileText, route: 'StudyResources', params: { scope: 'campus', type: 'note' } },
    { key: 'lib-papers', title: 'Past papers', sub: 'Exams to practise on', Icon: BookMarked, route: 'StudyResources', params: { scope: 'campus', type: 'paper' } },
    { key: 'lib-resources', title: 'Study resources', sub: 'Links and guides', Icon: Library, route: 'StudyResources', params: { scope: 'campus' } },
  ] : words.place === 'apprentice group' ? [
    { key: 'lib-notes', title: 'Course notes', sub: 'From your apprentice group', Icon: FileText, route: 'StudyResources', params: { scope: 'campus', type: 'note' } },
    { key: 'lib-papers', title: 'Exam prep', sub: 'Papers and practice', Icon: BookMarked, route: 'StudyResources', params: { scope: 'campus', type: 'paper' } },
    { key: 'lib-resources', title: 'Trade guides', sub: 'Links, tips and how-tos', Icon: Library, route: 'StudyResources', params: { scope: 'campus' } },
  ] : words.place === 'industry group' ? [
    { key: 'lib-notes', title: 'Industry notes', sub: 'Shared by your group', Icon: FileText, route: 'StudyResources', params: { scope: 'campus', type: 'note' } },
    { key: 'lib-resources', title: 'Training and guides', sub: 'Certs, links and templates', Icon: Library, route: 'StudyResources', params: { scope: 'campus' } },
  ] : [
    { key: 'lib-notes', title: 'Shared notes', sub: 'From people near you', Icon: FileText, route: 'StudyResources', params: { scope: 'campus', type: 'note' } },
    { key: 'lib-resources', title: 'Resources', sub: 'Links and guides', Icon: Library, route: 'StudyResources', params: { scope: 'campus' } },
  ]
  const boardTiles = [
    ...(own.length ? [...own, ...libraryTiles, ...shared.slice(0, 2)] : [...libraryTiles, ...shared]),
    // The last tile asks for ideas, so the boards grow with what people want.
    { key: 'suggest', title: 'Give your own suggestions', sub: 'Tell us what board to add', Icon: Plus },
  ]
  const support = supportFor(userType, campus.institution, campus.short)
  const topLink = topSupportLink(userType, campus.institution, campus.short)

  return (
    <View style={[s.screen, { backgroundColor: colors.background }]}>
      <AppHeader navigation={navigation} showBack />
      <SlowLoad loading={counts.__loading} />
      <ScrollView
        contentContainerStyle={{ paddingBottom: insets.bottom + 120 }}
        showsVerticalScrollIndicator={false}
        keyboardShouldPersistTaps="handled"
        refreshControl={<RefreshControl refreshing={pulling} tintColor={colors.textPrimary} onRefresh={async () => { tap(); setPulling(true); try { await counts.__reload?.() } finally { setPulling(false) } }} />}
      >
        <PageTitle title="Campus Connect" subtitle="Everyone in the same situation as you." />

        {counts.__failed && (
          <ErrorState title="Could not load Campus Connect" body="Board counts may be missing. Check your connection and try again." onRetry={counts.__reload} style={{ paddingVertical: 8 }} />
        )}

        <TouchableOpacity
          style={s.community}
          activeOpacity={topLink ? 0.8 : 1}
          disabled={!topLink}
          onPress={() => topLink && openLink(topLink.url)}
          accessibilityRole={topLink ? 'link' : 'text'}
          accessibilityLabel={topLink ? `${communityName || words.Yours}. ${topLink.label}. Opens in your browser.` : (communityName || words.Yours)}
        >
          <Building2 size={16} color={colors.textSecondary} strokeWidth={1.8} />
          {communityName ? (
            <Text style={[s.communityText, { color: colors.textSecondary }]}>
              <Text style={{ color: accent, fontFamily: fonts.sansBold }}>{communityName}</Text>
              {members ? `  ·  ${members.toLocaleString('en-IE')} member${members === 1 ? '' : 's'} here` : ''}
            </Text>
          ) : (
            <Text style={[s.communityText, { color: colors.textSecondary }]}>
              {words.place === 'campus' ? 'Add your campus in Settings to see your community.' : words.place === 'area' ? 'Your area' : 'Add where you train or work in Settings to see your community.'}
            </Text>
          )}
          {topLink && communityName && (
            <View style={s.communityLink}>
              <Text style={[s.communityLinkText, { color: accent }]} numberOfLines={1}>{topLink.label.replace(/ student services$/i, '')}</Text>
              <ExternalLink size={14} color={accent} strokeWidth={1.8} />
            </View>
          )}
        </TouchableOpacity>

        <ComposerBar userId={user?.id} onPress={() => setPickerOpen(true)} initial={(user?.user_metadata?.full_name || user?.email || 'U').trim()} />

        <View style={s.body}>
          <SectionRow title="Boards" action={`All ${boardCount}`} onAction={() => navigation.navigate('CampusBoards')} />
          <TileGrid items={boardTiles} onPress={t => (t.route ? navigation.navigate(t.route, t.params) : t.key === 'suggest' ? navigation.navigate('BoardDetail', { boardKey: 'suggestions', openPostForm: true }) : navigation.navigate('BoardDetail', { boardKey: t.key }))} />

        </View>
        <LiveRail audience="campus" navigation={navigation} style={{ marginTop: 8 }} />
        <View style={s.body}>
          <PulseQuestions navigation={navigation} audience="campus" />

          <Card style={s.supportCard}>
            <View style={s.supportHead}>
              <View style={[s.resIcon, { backgroundColor: tint }]}><ShieldCheck size={20} color={accent} strokeWidth={1.8} /></View>
              <View style={{ flex: 1 }}>
                <Text style={[s.resTitle, { color: colors.textPrimary }]}>Support services</Text>
                <Text style={[s.resSub, { color: colors.textSecondary }]}>{support.sub}</Text>
              </View>
            </View>
            {support.rows.map(r => (
              <TouchableOpacity
                key={r.key}
                style={[s.supportRow, { borderTopColor: colors.border }]}
                onPress={() => (r.route ? navigation.navigate(r.route) : openLink(r.url))}
                activeOpacity={0.8}
                accessibilityRole={r.route ? 'button' : 'link'}
                accessibilityLabel={r.route ? r.label : `${r.label}. Opens in your browser.`}
              >
                <View style={{ flex: 1 }}>
                  <Text style={[s.supportLabel, { color: colors.textPrimary }]}>{r.label}</Text>
                  {!!r.hint && <Text style={[s.resSub, { color: colors.textSecondary }]}>{r.hint}</Text>}
                </View>
                {r.route
                  ? <ChevronRight size={18} color={colors.textSecondary} strokeWidth={1.8} />
                  : <ExternalLink size={16} color={colors.textSecondary} strokeWidth={1.8} />}
              </TouchableOpacity>
            ))}
          </Card>

          <SectionRow title="Campus toolkit" />
          <TileGrid items={words.isCollege ? TOOLKIT : TOOLKIT.filter(t => t.key !== 'ranked')} onPress={t => navigation.navigate(t.route, t.params)} />

          <View style={{ marginTop: 24 }}>
            <MoodPulse pulse={moodPulse} title="Campus Mood" />
          </View>

          {priorityOn && (
          <TouchableOpacity
            style={pc.card}
            activeOpacity={0.8}
            onPress={() => navigation.navigate('Priorities')}
            accessibilityRole="button"
            accessibilityLabel="Open Priority events"
          >
            <View style={pc.topRow}>
              <View style={pc.iconBox}><Ticket size={20} color={PRIORITY_GOLD} strokeWidth={2} /></View>
              <View style={{ flex: 1, marginLeft: 12 }}>
                <Text style={pc.label}>PRIORITY EVENTS</Text>
                <Text style={pc.count}>by UniBlueprint</Text>
              </View>
              <ChevronRight size={18} color={PRIORITY_GOLD} />
            </View>
            <Text style={pc.headline}>House, Afrobeats and Folk nights</Text>
            <Text style={pc.sub}>Campus nightlife and live music across Ireland.</Text>
          </TouchableOpacity>
          )}
        </View>
      </ScrollView>

      <BoardPickerModal
        visible={pickerOpen}
        onClose={() => setPickerOpen(false)}
        onPick={board => {
          setPickerOpen(false)
          navigation.navigate('BoardDetail', { boardKey: board.key, openPostForm: true })
        }}
      />
    </View>
  )
}

const s = StyleSheet.create({
  screen: { flex: 1 },
  resIcon: { width: 44, height: 44, borderRadius: 12, alignItems: 'center', justifyContent: 'center' },
  resTitle: { fontFamily: fonts.sansSemiBold, fontSize: 16, lineHeight: 22 },
  resSub: { fontFamily: fonts.sans, fontSize: 13, lineHeight: 19, marginTop: 2 },
  supportCard: { marginTop: 10, paddingBottom: 4 },
  supportHead: { flexDirection: 'row', alignItems: 'center', gap: 14, paddingBottom: 12 },
  supportRow: { flexDirection: 'row', alignItems: 'center', gap: 10, paddingVertical: 12, borderTopWidth: StyleSheet.hairlineWidth },
  supportLabel: { fontFamily: fonts.sansSemiBold, fontSize: 15, lineHeight: 21 },
  community: { flexDirection: 'row', alignItems: 'center', gap: 8, paddingHorizontal: 16, paddingTop: 6, paddingBottom: 6, minHeight: 44 },
  communityText: { fontFamily: fonts.sans, fontSize: 14, flexShrink: 1 },
  communityLink: { flexDirection: 'row', alignItems: 'center', gap: 4, marginLeft: 'auto', flexShrink: 1, minHeight: 44, paddingLeft: 8 },
  communityLinkText: { fontFamily: fonts.sansSemiBold, fontSize: 13, flexShrink: 1 },
  body: { paddingHorizontal: 16 },
})

// Priority keeps its own black and silver look.
const pc = StyleSheet.create({
  card: { marginTop: 24, borderRadius: 18, padding: 18, backgroundColor: priorityColors.bg, borderWidth: 1, borderColor: priorityColors.borderStrong },
  topRow: { flexDirection: 'row', alignItems: 'center' },
  iconBox: { width: 44, height: 44, borderRadius: 10, alignItems: 'center', justifyContent: 'center', backgroundColor: 'rgba(185,185,180,0.14)' },
  label: { fontFamily: priorityFonts.sansSemiBold, fontSize: 11, letterSpacing: 0.8, color: PRIORITY_GOLD, marginBottom: 3 },
  count: { fontFamily: priorityFonts.sans, fontSize: 12, color: priorityColors.textMuted },
  headline: { fontFamily: priorityFonts.serif, fontSize: 20, marginTop: 14, lineHeight: 26, color: priorityColors.textPrimary },
  sub: { fontFamily: priorityFonts.sans, fontSize: 13, marginTop: 4, lineHeight: 19, color: priorityColors.textMuted },
})
