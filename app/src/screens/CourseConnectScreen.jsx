import { useState, useEffect, useMemo } from 'react'
import { tap } from '../lib/haptics'
import { ScrollView, View, Text, TouchableOpacity, StyleSheet } from 'react-native'
import RefreshControl from '../components/ui/BrandRefresh'
import { useSafeAreaInsets } from 'react-native-safe-area-context'
import {
  FileText, Users, BookMarked, Star, Briefcase, GraduationCap, Lightbulb,
  Plus, Heart, HelpCircle, Cpu, HeartPulse, Landmark, Scale, Wrench, Palette, HardHat, Library,
} from 'lucide-react-native'

import AppHeader, { PageTitle } from '../components/ui/AppHeader'
import IrishFlag from '../components/ui/IrishFlag'
import ErrorState from '../components/ui/ErrorState'
import SlowLoad from '../components/ui/SlowLoad'
import PulseQuestions from '../components/campusConnect/PulseQuestions'
import { Card, Pill, SectionRow, TileGrid, EmptyNote, PrimaryButton, useTone } from '../components/campusConnect/CampusKit'
import CourseBoardPickerModal from '../components/courseConnect/CourseBoardPickerModal'
import InterestsModal from '../components/profile/InterestsModal'
import { POST_TYPES } from '../components/feed/PostTypeTiles'
import { MoodPulse } from '../components/feed/FeedKit'
import LiveRail from '../components/live/LiveRail'
import { fetchMoodPulse, DEFAULT_BUZZ_WINDOW } from '../lib/feed'
import { fonts } from '../constants/theme'
import { useComingSoonEnabled, COMING_SOON_COPY, COMING_SOON_TITLE } from '../constants/comingSoon'
import { COURSE_TOOLS_SOON, ACROSS_IRELAND_SOON } from '../constants/courseConnectSoon'
import { useInterests } from '../hooks/useInterests'
import { useUserType } from '../hooks/useUserType'
import { GOAL_SPACES, rightNowFor, goalSpaceParams } from '../constants/goalSpaces'
import { supabase } from '../lib/supabase'

// Course Connect hub. Course Connect is the nationwide network. Everyone on it is
// on the same course of life, whether they are students, apprentices or workers,
// so nothing here names a subject, a degree or a module.
//
// Order: share row (Take, Post, Clip, Live), your interests, what is right now for
// you, goal spaces, Ask and answer, Groups, Resources across Ireland, the weekly
// Course Pulse, popular things, then Course Mood.
// Every route the old hub opened still opens from here (see GROUPS, LEARNING,
// the Ask and answer card and openCourseFeature).

// Real tables behind the activity lines. Counts are for the last 30 days.
const ACTIVITY_TABLE = {
  course_boards: 'course_boards_posts',
  groups: 'course_connect_study_groups',
  industry: 'industry_discussions',
  cross_projects: 'cross_ireland_projects',
  notes: 'shared_notes',
  exams: 'past_papers',
  college_reviews: 'college_reviews',
}
const POPULARITY_WINDOW_DAYS = 30
const POPULAR_NOTES_LIMIT = 4

// Groups: places to talk with people on the same path.
const GROUPS = [
  { key: 'course_boards', title: 'Boards', Icon: GraduationCap, note: 'By goal, trade or workplace' },
  { key: 'groups', title: 'Study groups', Icon: Users, note: 'Learn together' },
  { key: 'industry', title: 'Ask someone ahead', Icon: Briefcase, note: 'Industry talk, with people in the field' },
  { key: 'cross_projects', title: 'Projects', Icon: Lightbulb, note: 'Find teammates' },
]

// The National Library is sorted by industry. These are the first six tiles; the rest are one tap
// away inside the library. Industry names match INDUSTRY_CATEGORIES.
const LIBRARY_INDUSTRIES = [
  { key: 'Technology', title: 'Technology', Icon: Cpu },
  { key: 'Healthcare', title: 'Healthcare', Icon: HeartPulse },
  { key: 'Construction', title: 'Construction and trades', Icon: HardHat },
  { key: 'Engineering', title: 'Engineering', Icon: Wrench },
  { key: 'Finance', title: 'Finance', Icon: Landmark },
  { key: 'Law', title: 'Law', Icon: Scale },
  { key: 'Creative', title: 'Creative', Icon: Palette },
  { key: 'all', title: 'All industries', Icon: Library },
]

// The national library is one row: notes, past papers and reviews side by side.
const LEARNING = [
  { key: 'notes', title: 'Notes', Icon: FileText },
  { key: 'exams', title: 'Past papers', Icon: BookMarked },
  { key: 'college_reviews', title: 'Reviews', Icon: Star },
]

async function countRecentRows(table, cutoffIso) {
  try {
    const { count } = await supabase
      .from(table)
      .select('id', { count: 'exact', head: true })
      .gte('created_at', cutoffIso)
    return count || 0
  } catch {
    return 0
  }
}

// Where each hub item goes. Every key from the old hub is still handled.
function openCourseFeature(navigation, key) {
  const boardRoute = k => navigation.navigate('BoardDetail', { boardKey: k, registry: 'course' })
  if (key === 'course_boards') return boardRoute('course-boards')
  if (key === 'notes') return navigation.navigate('StudyResources', { scope: 'course', type: 'note' })
  if (key === 'groups') return boardRoute('study-groups')
  if (key === 'qa') return navigation.navigate('ModuleQA')
  if (key === 'exams') return navigation.navigate('StudyResources', { scope: 'course', type: 'paper' })
  if (key === 'resources') return navigation.navigate('StudyResources', { scope: 'course' })
  if (key === 'industry') return boardRoute('industry')
  if (key === 'college_reviews') return boardRoute('course-reviews')
  if (key === 'cross_projects') return boardRoute('projects')
}

// Groups the courses people posted about in the last 30 days, busiest first.
// `course` is free text a member types ("Computer Science, UCD", "Electrical
// apprenticeship, ETB"), so students, apprentices and workers sit side by side.
function groupPopularCourses(rows) {
  const counts = {}
  rows.forEach(row => {
    const raw = (row.course || '').trim()
    if (!raw) return
    const key = raw.toLowerCase()
    if (!counts[key]) counts[key] = { label: raw, count: 0 }
    counts[key].count += 1
  })
  return Object.values(counts).sort((a, b) => b.count - a.count).slice(0, 8)
}

export default function CourseConnectScreen({ navigation }) {
  const { colors, accent, tint } = useTone('course')
  const comingSoonOn = useComingSoonEnabled()
  const insets = useSafeAreaInsets()
  const [pickerOpen, setPickerOpen] = useState(false)
  const [interestsModalOpen, setInterestsModalOpen] = useState(false)

  const [moodPulse, setMoodPulse] = useState({ total: 0, counts: {} })
  const [pulseState, setPulseState] = useState('loading')
  const [pulseTries, setPulseTries] = useState(0)
  // Pull down to reload everything on this screen.
  const [tick, setTick] = useState(0)
  const [pulling, setPulling] = useState(false)
  function onPull() { tap(); setPulling(true); setTick(t => t + 1); setTimeout(() => setPulling(false), 900) }
  useEffect(() => {
    setPulseState('loading')
    fetchMoodPulse(DEFAULT_BUZZ_WINDOW).then(v => { setMoodPulse(v); setPulseState('ok') }).catch(() => setPulseState('failed'))
  }, [pulseTries, tick])
  const { interests } = useInterests()
  const { userType } = useUserType()
  const rightNow = useMemo(() => rightNowFor(userType), [userType])

  // Real activity counts for the group and learning lines (last 30 days).
  const [featureCounts, setFeatureCounts] = useState({})
  useEffect(() => {
    let cancelled = false
    const cutoff = new Date(Date.now() - POPULARITY_WINDOW_DAYS * 86400000).toISOString()
    ;(async () => {
      const entries = Object.entries(ACTIVITY_TABLE)
      const results = await Promise.all(entries.map(async ([key, table]) => [key, await countRecentRows(table, cutoff)]))
      if (!cancelled) setFeatureCounts(Object.fromEntries(results))
    })()
    return () => { cancelled = true }
  }, [tick])

  // Busiest right now: real post counts per course over 30 days.
  const [popularCourses, setPopularCourses] = useState([])
  useEffect(() => {
    let cancelled = false
    const cutoff = new Date(Date.now() - POPULARITY_WINDOW_DAYS * 86400000).toISOString()
    ;(async () => {
      try {
        const { data } = await supabase.from('course_boards_posts').select('course, created_at').gte('created_at', cutoff).limit(2000)
        if (!cancelled) setPopularCourses(groupPopularCourses(data || []))
      } catch { /* optional */ }
    })()
    return () => { cancelled = true }
  }, [tick])

  // Popular notes: real downloads.
  const [popularNotes, setPopularNotes] = useState([])
  useEffect(() => {
    let cancelled = false
    ;(async () => {
      try {
        const { data } = await supabase.rpc('get_popular_notes', { limit_count: POPULAR_NOTES_LIMIT })
        if (!cancelled) setPopularNotes(data || [])
      } catch { /* optional */ }
    })()
    return () => { cancelled = true }
  }, [tick])

  // Recent questions: the latest real questions, with how many answers each has.
  const [recent, setRecent] = useState([])
  useEffect(() => {
    let cancelled = false
    ;(async () => {
      try {
        const { data: qs } = await supabase.from('module_questions').select('id, question_text, course, module, created_at').order('created_at', { ascending: false }).limit(3)
        if (cancelled || !qs?.length) { if (!cancelled) setRecent([]); return }
        const { data: ans } = await supabase.from('module_answers').select('question_id').in('question_id', qs.map(q => q.id))
        const counts = {}
        ;(ans || []).forEach(a => { counts[a.question_id] = (counts[a.question_id] || 0) + 1 })
        if (!cancelled) setRecent(qs.map(q => ({ ...q, answers: counts[q.id] || 0 })))
      } catch { /* optional */ }
    })()
    return () => { cancelled = true }
  }, [tick])

  const groupTiles = useMemo(() => GROUPS.map(g => ({
    ...g,
    sub: featureCounts[g.key] > 0 ? `${featureCounts[g.key]} new this month` : g.note,
  })), [featureCounts])

  // The share row opens the Post sheet already set to Course Connect. Live opens the camera.
  function share(type) {
    if (type === 'live') { navigation.navigate('LiveCapture'); return }
    navigation.navigate('Composer', { initialTab: type, initialAudience: 'course' })
  }

  const showSoon = comingSoonOn && (COURSE_TOOLS_SOON.length > 0 || ACROSS_IRELAND_SOON.length > 0)

  return (
    <View style={[s.screen, { backgroundColor: colors.background }]}>
      <AppHeader navigation={navigation} showBack />
      <SlowLoad loading={pulseState === 'loading'} />
      <ScrollView contentContainerStyle={{ paddingBottom: insets.bottom + 120 }} showsVerticalScrollIndicator={false} refreshControl={<RefreshControl refreshing={pulling} onRefresh={onPull} tintColor={colors.textPrimary} />}>
        <PageTitle title="Course Connect" />

        {pulseState === 'failed' && (
          <ErrorState title="Could not load Course Connect" body="Activity counts may be missing. Check your connection and try again." onRetry={() => setPulseTries(n => n + 1)} style={{ paddingVertical: 8 }} />
        )}
        <View style={s.sub}>
          <IrishFlag size={14} />
          <Text style={[s.subText, { color: colors.textSecondary }]}>Everyone in Ireland, on the same course of life.</Text>
        </View>

        <LiveRail audience="course" navigation={navigation} />

        <View style={s.body}>
          {/* Share row */}
          <View style={s.shareRow}>
            {POST_TYPES.map(({ type, label, Icon }) => (
              <TouchableOpacity
                key={type}
                style={[s.shareBtn, { backgroundColor: colors.surface, borderColor: colors.border }]}
                onPress={() => share(type)}
                activeOpacity={0.8}
                accessibilityRole="button"
                accessibilityLabel={type === 'live' ? 'Live. Open the camera' : `${label} to Course Connect`}
              >
                <View style={[s.shareIcon, { backgroundColor: tint }]}><Icon size={18} color={accent} strokeWidth={1.8} /></View>
                <Text style={[s.shareLabel, { color: colors.textPrimary }]}>{label}</Text>
              </TouchableOpacity>
            ))}
          </View>

          <Card onPress={() => setInterestsModalOpen(true)} accessibilityLabel="Your interests. Edit" style={{ marginTop: 14 }}>
            <View style={s.interests}>
              <View style={[s.iconBox, { backgroundColor: tint }]}><Heart size={22} color={accent} strokeWidth={1.8} /></View>
              <View style={{ flex: 1 }}>
                <Text style={[s.cardTitle, { color: colors.textPrimary }]}>Your interests</Text>
                <Text style={[s.small, { color: colors.textSecondary }]} numberOfLines={2}>
                  {interests.length
                    ? `Matched on ${interests.slice(0, 3).join(', ')}${interests.length > 3 ? ' and more' : ''}`
                    : 'Add what you are into and meet people who share it.'}
                </Text>
              </View>
              <Text style={[s.edit, { color: accent }]}>{interests.length ? 'Edit' : 'Add'}</Text>
            </View>
          </Card>

          {/* Right now: the goal spaces that fit where you are */}
          <SectionRow title="For you right now" kind="course" />
          <View style={s.wrap}>
            {rightNow.map(g => (
              <TouchableOpacity
                key={g.key}
                onPress={() => navigation.navigate('BoardDetail', goalSpaceParams(g))}
                style={[s.chip, { backgroundColor: colors.surface, borderColor: colors.border, minHeight: 44 }]}
                accessibilityRole="button"
                accessibilityLabel={`${g.title}. ${g.sub}`}
              >
                <g.Icon size={14} color={accent} strokeWidth={1.8} />
                <Text style={[s.chipText, { color: colors.textPrimary }]} numberOfLines={1}>{g.title}</Text>
              </TouchableOpacity>
            ))}
          </View>

          {/* Goal spaces */}
          <SectionRow title="Goal spaces" kind="course" />
          <Text style={[s.small, { color: colors.textSecondary, marginBottom: 10 }]}>
            Pick a goal. Meet people anywhere in Ireland who are working on the same thing.
          </Text>
          <TileGrid kind="course" items={GOAL_SPACES} onPress={g => navigation.navigate('BoardDetail', goalSpaceParams(g))} />

          {/* Ask and answer */}
          <SectionRow title="Ask and answer" kind="course" action="See all" onAction={() => openCourseFeature(navigation, 'qa')} />
          {recent.length === 0 ? (
            <EmptyNote kind="course" Icon={HelpCircle} title="No questions yet" body="Ask the first one. Anyone on the course of life can answer.">
              <PrimaryButton label="Ask a question" onPress={() => navigation.navigate('ModuleQA', { openAsk: true })} />
            </EmptyNote>
          ) : (
            <>
              {recent.map(q => (
                <Card key={q.id} style={{ marginBottom: 10 }} onPress={() => navigation.navigate('ModuleQA', { openQuestionId: q.id })} accessibilityLabel={q.question_text}>
                  <View style={s.qRow}>
                    <Pill kind="course" tone="accent" label={q.answers ? `${q.answers} answer${q.answers === 1 ? '' : 's'}` : 'Unanswered'} />
                    <Text style={[s.q, { color: colors.textPrimary }]} numberOfLines={3}>{q.question_text}</Text>
                  </View>
                </Card>
              ))}
              <PrimaryButton label="Ask a question" Icon={Plus} onPress={() => navigation.navigate('ModuleQA', { openAsk: true })} style={{ marginTop: 4 }} />
            </>
          )}

          {/* Groups */}
          <SectionRow title="Groups" kind="course" />
          <TileGrid kind="course" items={groupTiles} onPress={t => openCourseFeature(navigation, t.key)} />

          {/* National library: notes, past papers and reviews in one row */}
          <SectionRow title="National Library" kind="course" action="Open" onAction={() => openCourseFeature(navigation, 'resources')} />
          <Text style={[s.small, { color: colors.textSecondary, marginBottom: 10 }]}>
            Notes, past papers, guides and links that members chose to share with everyone in Ireland. Pick your industry to start. What you share only with your own community stays there.
          </Text>
          <TileGrid
            kind="course"
            items={LIBRARY_INDUSTRIES}
            onPress={t => navigation.navigate('StudyResources', { scope: 'course', ...(t.key === 'all' ? {} : { industry: t.key }) })}
          />
          <View style={{ height: 12 }} />
          <Card style={s.learning}>
            {LEARNING.map((l, i) => (
              <TouchableOpacity
                key={l.key}
                style={[s.learnBtn, i > 0 && { borderLeftWidth: StyleSheet.hairlineWidth, borderLeftColor: colors.border }]}
                onPress={() => openCourseFeature(navigation, l.key)}
                activeOpacity={0.8}
                accessibilityRole="button"
                accessibilityLabel={featureCounts[l.key] > 0 ? `${l.title}. ${featureCounts[l.key]} new this month` : l.title}
              >
                <View style={[s.learnIcon, { backgroundColor: tint }]}><l.Icon size={20} color={accent} strokeWidth={1.8} /></View>
                <Text style={[s.learnLabel, { color: colors.textPrimary }]} numberOfLines={1}>{l.title}</Text>
                {featureCounts[l.key] > 0 && <Text style={[s.learnSub, { color: colors.textSecondary }]}>{featureCounts[l.key]} new</Text>}
              </TouchableOpacity>
            ))}
          </Card>

          <View style={{ marginTop: 24 }}>
            <PulseQuestions navigation={navigation} audience="course" />
          </View>

          {popularCourses.length > 0 && (
            <>
              <SectionRow title="Busiest right now" kind="course" />
              <View style={s.wrap}>
                {popularCourses.map(c => (
                  <TouchableOpacity key={c.label} onPress={() => navigation.navigate('BoardDetail', { boardKey: 'course-boards', registry: 'course', presetFilter: { course: c.label } })}
                    style={[s.chip, { backgroundColor: colors.surface, borderColor: colors.border }]} accessibilityRole="button">
                    <Text style={[s.chipText, { color: colors.textPrimary }]} numberOfLines={1}>{c.label}</Text>
                    <Text style={[s.chipCount, { color: accent }]}>{c.count}</Text>
                  </TouchableOpacity>
                ))}
              </View>
            </>
          )}

          {popularNotes.length > 0 && (
            <>
              <SectionRow title="Popular notes" kind="course" action="Open" onAction={() => openCourseFeature(navigation, 'notes')} />
              <Card style={{ padding: 4 }}>
                {popularNotes.map((n, i) => (
                  <TouchableOpacity key={n.id} onPress={() => openCourseFeature(navigation, 'notes')}
                    style={[s.noteRow, i > 0 && { borderTopWidth: StyleSheet.hairlineWidth, borderTopColor: colors.divider }]} accessibilityRole="button">
                    <FileText size={18} color={accent} strokeWidth={1.8} />
                    <View style={{ flex: 1 }}>
                      <Text style={[s.cardTitle, { color: colors.textPrimary, fontSize: 15 }]} numberOfLines={1}>{n.title}</Text>
                      <Text style={[s.small, { color: colors.textSecondary }]} numberOfLines={1}>{[n.subject, n.course].filter(Boolean).join(', ')}</Text>
                    </View>
                    <Text style={[s.small, { color: colors.textSecondary }]}>{n.download_count || 0} downloads</Text>
                  </TouchableOpacity>
                ))}
              </Card>
            </>
          )}

          {/* Only while the remote switch coming_soon_tiles is on. */}
          {showSoon && (
            <>
              <SectionRow title={COMING_SOON_TITLE} kind="course" />
              <Text style={[s.small, { color: colors.textSecondary, marginBottom: 10 }]}>{COMING_SOON_COPY}</Text>
              <Text style={[s.soonLabel, { color: colors.textSecondary }]}>Course tools</Text>
              <View style={s.wrap}>
                {COURSE_TOOLS_SOON.map(c => (
                  <View key={c.key} style={[s.chip, { backgroundColor: colors.surface, borderColor: colors.border }]} accessibilityLabel={`${c.label}. Coming soon`}>
                    <c.Icon size={14} color={accent} strokeWidth={1.8} />
                    <Text style={[s.chipText, { color: colors.textPrimary }]} numberOfLines={1}>{c.label}</Text>
                  </View>
                ))}
              </View>
              <Text style={[s.soonLabel, { color: colors.textSecondary, marginTop: 14 }]}>Across Ireland</Text>
              <View style={s.wrap}>
                {ACROSS_IRELAND_SOON.map(c => (
                  <View key={c.key} style={[s.chip, { backgroundColor: colors.surface, borderColor: colors.border }]} accessibilityLabel={`${c.label}. Coming soon`}>
                    <c.Icon size={14} color={accent} strokeWidth={1.8} />
                    <Text style={[s.chipText, { color: colors.textPrimary }]} numberOfLines={1}>{c.label}</Text>
                  </View>
                ))}
              </View>
            </>
          )}

          <View style={{ marginTop: 24 }}>
            <MoodPulse pulse={moodPulse} title="Course Mood" />
          </View>
        </View>
      </ScrollView>

      <View style={[s.fabWrap, { paddingBottom: insets.bottom + 12 }]} pointerEvents="box-none">
        <PrimaryButton label="Post to a board" Icon={Plus} onPress={() => setPickerOpen(true)} style={{ marginTop: 0 }} />
      </View>

      <CourseBoardPickerModal
        visible={pickerOpen}
        onClose={() => setPickerOpen(false)}
        onPick={board => {
          setPickerOpen(false)
          // Q and A is not a flat board, it has its own ask a question sheet.
          if (board.key === 'module-qa') { navigation.navigate('ModuleQA', { openAsk: true }); return }
          navigation.navigate('BoardDetail', { boardKey: board.key, registry: 'course', openPostForm: true })
        }}
      />
      <InterestsModal visible={interestsModalOpen} onClose={() => setInterestsModalOpen(false)} />
    </View>
  )
}

const s = StyleSheet.create({
  screen: { flex: 1 },
  sub: { flexDirection: 'row', alignItems: 'center', gap: 8, paddingHorizontal: 16, paddingBottom: 12 },
  subText: { fontFamily: fonts.sans, fontSize: 14, flexShrink: 1 },
  body: { paddingHorizontal: 16, paddingTop: 8 },
  shareRow: { flexDirection: 'row', gap: 10 },
  shareBtn: { flex: 1, alignItems: 'center', gap: 8, paddingVertical: 12, borderRadius: 16, borderWidth: 1, minHeight: 72 },
  shareIcon: { width: 36, height: 36, borderRadius: 12, alignItems: 'center', justifyContent: 'center' },
  shareLabel: { fontFamily: fonts.sansSemiBold, fontSize: 13 },
  interests: { flexDirection: 'row', alignItems: 'center', gap: 14 },
  iconBox: { width: 52, height: 52, borderRadius: 16, alignItems: 'center', justifyContent: 'center' },
  cardTitle: { fontFamily: fonts.sansSemiBold, fontSize: 17, lineHeight: 22 },
  small: { fontFamily: fonts.sans, fontSize: 13.5, lineHeight: 19 },
  edit: { fontFamily: fonts.sansSemiBold, fontSize: 15 },
  qRow: { flexDirection: 'row', alignItems: 'flex-start', gap: 12 },
  q: { flex: 1, fontFamily: fonts.sansMedium, fontSize: 16, lineHeight: 23 },
  learning: { flexDirection: 'row', padding: 0, overflow: 'hidden' },
  learnBtn: { flex: 1, alignItems: 'center', gap: 6, paddingVertical: 16, paddingHorizontal: 6, minHeight: 96 },
  learnIcon: { width: 40, height: 40, borderRadius: 12, alignItems: 'center', justifyContent: 'center' },
  learnLabel: { fontFamily: fonts.sansSemiBold, fontSize: 14 },
  learnSub: { fontFamily: fonts.sans, fontSize: 12 },
  wrap: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  chip: { flexDirection: 'row', alignItems: 'center', gap: 8, borderWidth: 1, borderRadius: 999, paddingHorizontal: 14, paddingVertical: 9, maxWidth: '100%' },
  chipText: { fontFamily: fonts.sansMedium, fontSize: 14, flexShrink: 1 },
  chipCount: { fontFamily: fonts.sansBold, fontSize: 13 },
  soonLabel: { fontFamily: fonts.sansSemiBold, fontSize: 13, marginBottom: 8 },
  noteRow: { flexDirection: 'row', alignItems: 'center', gap: 12, padding: 12 },
  fabWrap: { position: 'absolute', left: 16, right: 16, bottom: 0, alignItems: 'flex-end' },
})
