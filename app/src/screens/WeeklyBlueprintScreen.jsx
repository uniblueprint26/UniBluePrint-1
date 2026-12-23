import { useState, useEffect, useRef, useMemo, useCallback } from 'react'
import { View, Text, ScrollView, TouchableOpacity, Animated, AccessibilityInfo } from 'react-native'
import Reanimated, { useSharedValue, useAnimatedScrollHandler, useAnimatedReaction, withTiming, cancelAnimation, Easing, runOnJS } from 'react-native-reanimated'
import { Gesture, GestureDetector } from 'react-native-gesture-handler'
import { useSafeAreaInsets } from 'react-native-safe-area-context'
import { Plus, ChevronRight, ChevronLeft, Menu, Bookmark, Share2 } from 'lucide-react-native'
import UBPLogo from '../components/ui/UBPLogo'
import PostAdModal from '../components/ads/PostAdModal'
import { COACHES } from './ElevationScreen'
import { supabase } from '../lib/supabase'
import { useTheme } from '../context/ThemeContext'
import { openMenu } from '../navigation/helpers'
import { useLightBackgroundStatusBar } from '../hooks/useStatusBarStyle'
import { useAuth } from '../context/AuthContext'
import { useFoundationEnabled } from '../hooks/useAppFlags'
import { useComingSoonEnabled } from '../constants/comingSoon'
import { PARTNERS } from '../data/lifestylePartners'
import { useRoster } from '../lib/rosterStore'
import { isRealDeal } from '../lib/adBoard'
import { getPartnerDeals, isListedPartner } from '../lib/partnerDeals'
import { CURATED_ADS } from '../data/adBoardAds'
import { normaliseWrapped } from '../lib/wrapped'
import { cleanStandardContent } from '../lib/weekly/standard'
import { normaliseLayout, buildLayoutPages } from '../lib/weekly/layout'
import { sectionColour } from '../lib/weekly/sections'
import { fetchIssue, recordPageView, listSavedPages, savePage, unsavePage } from '../lib/weeklyApi'
import { shareWeeklyPage } from '../lib/weeklyShare'
import { FOUNDATION_TOPICS, SCREEN_W, NEAR, TURN_OK, buildPages, pageTitleOf, pageIdOf } from '../components/weeklyBlueprint/weeklyData'
import { MagazinePage, TurnPage } from '../components/weeklyBlueprint/weeklyParts'
import BookFrame from '../components/weeklyBlueprint/BookFrame'
import * as Haptics from 'expo-haptics'
import { press } from '../lib/haptics'
import { weeklyStyles } from '../components/weeklyBlueprint/weeklyStyles'

// ─── The Weekly Blueprint ───────────────────────────────────────────────────
// Issue 1 is the one time Ireland Wrapped look back: when issue.content.wrapped
// has pages (see docs/release/weekly-issue-1/wrapped-schema.md) they sit after
// the cover and contents, drawn by components/wrapped/WrappedPages.jsx. Only
// pages near the open one are mounted, so about 100 pages stay light. Standard
// editorial pages are left out when the issue has no content for them.
//
// A fixed 26-page structure (see the spec Desmond sent — same page order
// every week, content rotates). Most pages pull from data that's real
// elsewhere in the app already (coaches, Lifestyle partners, Foundation
// services, live deals, posted ads); the handful of genuinely one-off
// editorial pages (campus events, student spotlight, campus guide, team,
// coach board, UBP board, week ahead, blueprint feature, founders' note,
// money moves) come from weekly_issue_content, written by Operations/Founder
// through WeeklyIssueEditorScreen.jsx — never fabricated here.
//
// Reached from AdBoardScreen's "Open This Week's Issue" button, not scrolled
// into the Ad Board page itself. Reading position (which page the reader was
// on) is synced to their account via weekly_issue_reading_progress so
// reopening the magazine resumes where they left off, on any device.

export default function WeeklyBlueprintScreen({ navigation, route }) {
  const { colors, isDark } = useTheme()
  const styles = weeklyStyles(colors)
  const comingSoonOn = useComingSoonEnabled()
  // Cream strip under the status bar — the global light icons are invisible
  // here without this (L3).
  useLightBackgroundStatusBar()
  const insets = useSafeAreaInsets()
  const { user, isPro } = useAuth()
  const { enabled: foundationOpen } = useFoundationEnabled()
  const [modalVisible, setModalVisible] = useState(false)
  const [pageIndex, setPageIndex] = useState(0)
  const [loading, setLoading] = useState(true)
  const [progressReady, setProgressReady] = useState(false)
  // The team can open any issue in the app (a draft or a preview only issue) with route.params.issueId.
  // The archive opens past issues the same way. Without it, the current live issue is shown.
  const wantedIssueId = route && route.params && typeof route.params.issueId === 'string' ? route.params.issueId : null
  const wantedPage = route && route.params ? Math.floor(Number(route.params.page)) : NaN
  const [saved, setSaved] = useState({})
  const [shareNote, setShareNote] = useState('')
  const shotRefs = useRef({})
  const sharePageRef = useRef(() => {})
  const [screenData, setScreenData] = useState({
    issue: null, content: {}, wrapped: null, layout: null, deals: [], coaches: [], foundationTopics: FOUNDATION_TOPICS.slice(0, 2),
    lifestylePartners: [], marketplaceAds: [], curatedAds: CURATED_ADS, liveBoardAds: [],
  })
  // Coaches and partners come from COACHES and PARTNERS, which the roster store
  // merges in place when the team changes them in the portal. Worked out here at
  // render time so a late roster still shows.
  const rosterVersion = useRoster()
  const screenView = useMemo(() => {
    const issueNumber = screenData.issue?.issue_number ?? 1
    const eligible = COACHES.filter(c => !c.shell && c.bio)
    const picked = eligible.length
      ? [eligible[issueNumber % eligible.length], eligible[(issueNumber + 1) % eligible.length]]
      : []
    return {
      ...screenData,
      accent: screenData.layout ? screenData.layout.accent : null,
      registerShot: (i, el) => { shotRefs.current[i] = el },
      sharePage: () => sharePageRef.current(),
      coaches: picked.filter(Boolean),
      lifestylePartners: PARTNERS.filter(p => p.filterKey === 'fashion' && p.status === 'live'),
      deals: [
        ...getPartnerDeals(),
        ...screenData.deals.filter(d => !String(d.key).startsWith('partner-deal:')),
      ],
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps -- rosterVersion changes when COACHES and PARTNERS are merged in place
  }, [screenData, rosterVersion])
  // An issue with a layout (written by the website editor) decides its own page order. Without one, or
  // if the layout has nothing drawable, the classic page list is used exactly as before.
  const PAGES = useMemo(() => {
    let list = null
    if (screenData.layout) {
      const fromLayout = buildLayoutPages(screenData.layout, { content: screenData.content, foundationOpen })
      if (fromLayout.length > 0) list = fromLayout
    }
    if (!list) list = buildPages(foundationOpen, screenData.content, screenData.wrapped)
    return list
  }, [foundationOpen, screenData.content, screenData.wrapped, screenData.layout])
  // The first cover photo of the issue, for the blurred backdrop and the contents page.
  const coverPhoto = useMemo(() => {
    const cp = PAGES.find(p => p.type === 'cover-v2')
    const list = cp && cp.cover && Array.isArray(cp.cover.photos) ? cp.cover.photos : []
    const hit = list.find(ph => ph && typeof ph.url === 'string' && ph.url)
    return hit ? hit.url : null
  }, [PAGES])
  const bookView = useMemo(() => ({ ...screenView, coverPhoto }), [screenView, coverPhoto])
  // The issue cut into its sections, for the coloured progress bar. Pages before the first section share one segment.
  const segments = useMemo(() => {
    const out = []
    PAGES.forEach((p, i) => {
      const no = p.sec ? p.sec.no : 0
      const last = out[out.length - 1]
      if (last && last.no === no) last.count += 1
      else out.push({ no, from: i, count: 1 })
    })
    return out.some(x => x.no) ? out : []
  }, [PAGES])
  const scrollRef = useRef(null)
  const scrollX = useRef(new Animated.Value(0)).current
  const turnX = useSharedValue(0)
  const [reduce, setReduce] = useState(false)
  useEffect(() => {
    let alive = true
    AccessibilityInfo.isReduceMotionEnabled?.().then(v => { if (alive) setReduce(!!v) }).catch(() => {})
    const sub = AccessibilityInfo.addEventListener?.('reduceMotionChanged', v => setReduce(!!v))
    return () => { alive = false; sub?.remove?.() }
  }, [])
  // The page turn is driven by a drag and a timed animation, not by the scroll view's own paging, so a
  // turn always takes the same unhurried time and can start from either corner. With reduced motion
  // (or without reanimated) the old scroll view reader is used.
  const dragMode = TURN_OK && !reduce
  const sgSV = useSharedValue(1)
  const startX = useSharedValue(0)
  const areaH = useSharedValue(600)
  const lastSV = useSharedValue(0)
  const dragSV = useSharedValue(false)
  useEffect(() => { dragSV.value = dragMode }, [dragMode, dragSV])
  useAnimatedReaction(
    () => Math.round(turnX.value / SCREEN_W),
    (pg, prev) => { if (dragSV.value && pg !== prev && pg >= 0) runOnJS(setPageIndex)(pg) },
  )
  const TURN_MS = 1050
  const liftTick = useCallback(() => { press() }, [])
  const panGesture = useMemo(() => Gesture.Pan()
    .enabled(dragMode)
    .activeOffsetX([-10, 10])
    .failOffsetY([-26, 26])
    .onStart(e => {
      cancelAnimation(turnX)
      runOnJS(liftTick)()
      startX.value = turnX.value
      sgSV.value = e.y > areaH.value / 2 ? 1 : -1
    })
    .onUpdate(e => {
      const next = startX.value - e.translationX * 1.1
      turnX.value = Math.min(lastSV.value * SCREEN_W, Math.max(0, next))
    })
    .onEnd(e => {
      const W = SCREEN_W
      const s0 = Math.round(startX.value / W)
      const moved = (turnX.value - s0 * W) / W
      let target = s0
      if (moved > 0.28 || (e.velocityX < -600 && moved > 0.02)) target = s0 + 1
      else if (moved < -0.28 || (e.velocityX > 600 && moved < -0.02)) target = s0 - 1
      target = Math.min(lastSV.value, Math.max(0, target))
      const remaining = Math.abs(target * W - turnX.value) / W
      turnX.value = withTiming(target * W, { duration: 380 + (TURN_MS - 380) * Math.min(1, remaining), easing: Easing.out(Easing.quad) })
    }), [dragMode, turnX, startX, sgSV, areaH, lastSV, liftTick])
  useEffect(() => { lastSV.value = Math.max(0, PAGES.length - 1) }, [PAGES.length, lastSV])
  // If the reader changes kind after the page is open (reduced motion read late), keep the page the member is on.
  useEffect(() => {
    if (loading) return
    if (dragMode) turnX.value = pageIndex * SCREEN_W
    else requestAnimationFrame(() => scrollRef.current?.scrollTo({ x: pageIndex * SCREEN_W, animated: false }))
    // eslint-disable-next-line react-hooks/exhaustive-deps -- only when the kind of reader changes
  }, [dragMode, loading])
  // A light tick as each page lands, like a page settling.
  const lastTick = useRef(pageIndex)
  useEffect(() => {
    if (lastTick.current === pageIndex) return
    lastTick.current = pageIndex
    if (!loading && !reduce) { try { Haptics.selectionAsync() } catch { /* no haptics here */ } }
  }, [pageIndex, loading, reduce])
  // The scroll handler runs every frame of a swipe. It only calls back into the JS side when the
  // page number actually changes, which cuts about 60 calls a second down to one per page.
  const lastTurnPage = useSharedValue(-1)
  const turnScroll = useAnimatedScrollHandler(e => {
    turnX.value = e.contentOffset.x
    const pg = Math.round(e.contentOffset.x / SCREEN_W)
    if (pg >= 0 && pg !== lastTurnPage.value) {
      lastTurnPage.value = pg
      runOnJS(setPageIndex)(pg)
    }
  })

  useEffect(() => {
    let cancelled = false
    async function load() {
      // Promise.allSettled, not Promise.all: a network hiccup on any one of
      // these must not leave the whole screen stuck on the loading spinner
      // forever — each query degrades to empty data on its own, the rest
      // still render.
      const [issueRes, dealsRes, marketplaceRes, liveAdsRes, progressRes] = await Promise.allSettled([
        wantedIssueId
          ? fetchIssue(wantedIssueId).then(row => ({ data: row ? [row] : [] }))
          : supabase.rpc('get_current_weekly_issue'),
        supabase.from('deals').select('*, partners(*)').eq('active', true),
        supabase.from('ads').select('*').eq('active', true).contains('boards', ['marketplace']),
        supabase.from('ads').select('*').eq('active', true).overlaps('boards', ['cross-ireland', 'campus', 'course']),
        user?.id
          ? supabase.from('weekly_issue_reading_progress').select('issue_id, last_page').eq('user_id', user.id).maybeSingle()
          : Promise.resolve({ data: null }),
      ])
      if (cancelled) return

      let issue = (issueRes.status === 'fulfilled' ? issueRes.value.data?.[0] : null) || null
      // Every editorial row is given a safe shape first, so bad data in one row can never crash a page.
      let content = cleanStandardContent(issue && issue.content && typeof issue.content === 'object' ? issue.content : {})
      // Development only: EXPO_PUBLIC_WRAPPED_FIXTURE=1 loads sample Wrapped pages.
      if (__DEV__ && process.env.EXPO_PUBLIC_WRAPPED_FIXTURE === '1') {
        const fx = require('../dev/wrappedFixture.json')
        content = { ...content, wrapped: fx.wrapped }
        issue = issue || { id: 'fixture', issue_number: 1, theme: fx.theme, content }
      }
      // The issue layout (content.layout), written by the website editor. Absent or unusable means the
      // classic page list is used. Wrapped style pages inside a layout share its sections.
      const layout = normaliseLayout(content.layout)
      // Ireland Wrapped pages (issue.content.wrapped). Absent or empty means the magazine is as it always was.
      const wrapped = layout
        ? { sections: layout.sections, pages: layout.pages.filter(p => p.kind === 'wrapped' && p.w).map(p => p.w), cover: { title: '', byline: '' } }
        : normaliseWrapped(content.wrapped)
      const issueNumber = issue?.issue_number ?? 1

      const eligibleCoaches = COACHES.filter(c => !c.shell && c.bio)
      const c1 = eligibleCoaches[issueNumber % eligibleCoaches.length]
      const c2 = eligibleCoaches[(issueNumber + 1) % eligibleCoaches.length]

      const fTopics = [
        FOUNDATION_TOPICS[issueNumber % FOUNDATION_TOPICS.length],
        FOUNDATION_TOPICS[(issueNumber + 1) % FOUNDATION_TOPICS.length],
      ]

      setScreenData({
        issue,
        content,
        wrapped,
        layout,
        // Real partner deals from the roster first, then any real database rows for partners not already listed.
        deals: [
          ...getPartnerDeals(),
          ...((dealsRes.status === 'fulfilled' ? dealsRes.value.data : null) || [])
            .filter(r => isRealDeal(r) && !isListedPartner(r.partners))
            .map(r => ({
              key: `db-deal:${r.id}`, brand: r.partners?.name || 'UniBlueprint Partner', text: r.title,
              description: r.description || null, percent: r.discount_percent || 0, code: null, logo: null,
            })),
        ],
        coaches: [c1, c2].filter(Boolean),
        foundationTopics: fTopics,
        lifestylePartners: PARTNERS.filter(p => p.filterKey === 'fashion' && p.status === 'live'),
        marketplaceAds: (marketplaceRes.status === 'fulfilled' ? marketplaceRes.value.data : null) || [],
        curatedAds: CURATED_ADS,
        liveBoardAds: (liveAdsRes.status === 'fulfilled' ? liveAdsRes.value.data : null) || [],
      })

      // Continue-where-you-left-off: resume at the saved page only if it's
      // saved against this same issue — a stale position from a past issue
      // (or no saved position at all) falls back to page 1.
      const progress = progressRes.status === 'fulfilled' ? progressRes.value.data : null
      let startPage = 0
      if (progress && issue && progress.issue_id === issue.id) {
        const total = layout
          ? buildLayoutPages(layout, { content, foundationOpen }).length
          : buildPages(foundationOpen, content, wrapped).length
        startPage = Math.min(Math.max(progress.last_page, 0), Math.max(0, total - 1))
      }
      // A link or the archive can ask for a page: route.params.page is the page number as shown (1 is the cover).
      if (Number.isFinite(wantedPage) && wantedPage >= 1) startPage = wantedPage - 1
      setPageIndex(startPage)
      setLoading(false)
      requestAnimationFrame(() => {
        requestAnimationFrame(() => {
          turnX.value = startPage * SCREEN_W
          scrollRef.current?.scrollTo({ x: startPage * SCREEN_W, animated: false })
          setProgressReady(true)
        })
      })
    }
    load()
    return () => { cancelled = true }
    // Loads once per member and issue. The page asked for and the Foundation switch are read at that moment.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [user?.id, wantedIssueId])

  // Persist the reading position, debounced, once the initial restore above
  // has actually happened — otherwise this would immediately overwrite a
  // saved position with 0 before the jump-to-saved-page runs.
  useEffect(() => {
    if (!progressReady || !user?.id || !screenData.issue?.id || screenData.issue.is_live === false) return
    const t = setTimeout(() => {
      supabase.rpc('save_weekly_reading_progress', {
        p_issue_id: screenData.issue.id,
        p_last_page: pageIndex,
      }).then(({ error }) => { if (error) console.warn('save_weekly_reading_progress failed', error) })
    }, 600)
    return () => clearTimeout(t)
  }, [pageIndex, progressReady, user?.id, screenData.issue?.id, screenData.issue?.is_live])

  function jumpTo(rawIndex) {
    // Page numbers in Wrapped data can be wrong, so the target is kept in range.
    const last = Math.max(0, PAGES.length - 1)
    const n = Math.floor(Number(rawIndex))
    const index = Number.isFinite(n) ? Math.max(0, Math.min(last, n)) : 0
    // A long jump (say from the contents page into the middle of Wrapped) goes
    // straight there, so the pages in between are not mounted on the way.
    const far = Math.abs(index - pageIndex) > NEAR
    if (dragMode) {
      cancelAnimation(turnX)
      sgSV.value = 1
      if (far) { turnX.value = index * SCREEN_W; setPageIndex(index) }
      else turnX.value = withTiming(index * SCREEN_W, { duration: TURN_MS, easing: Easing.inOut(Easing.cubic) })
      return
    }
    scrollRef.current?.scrollTo({ x: index * SCREEN_W, animated: !far })
    if (far) setPageIndex(index)
  }


  // Page views: one anonymous row per member per page. A page counts as read when it stayed open for
  // a few seconds before the reader moved on. Only live issues are counted, never a preview.
  const countViews = !!(progressReady && user?.id && screenData.issue?.id && screenData.issue.id !== 'fixture' && screenData.issue.is_live !== false)
  const viewRef = useRef(null)
  const seenRef = useRef(new Set())
  useEffect(() => {
    if (!countViews || !PAGES[pageIndex]) return undefined
    const issueId = screenData.issue.id
    const prev = viewRef.current
    if (prev && prev.index !== pageIndex && Date.now() - prev.at >= 3000) recordPageView(issueId, prev.pageId, prev.index, true)
    const pageId = pageIdOf(PAGES[pageIndex], pageIndex)
    viewRef.current = { index: pageIndex, pageId, at: Date.now() }
    if (!seenRef.current.has(pageId)) { seenRef.current.add(pageId); recordPageView(issueId, pageId, pageIndex, false) }
    return undefined
  }, [pageIndex, countViews, PAGES, screenData.issue?.id])
  useEffect(() => () => {
    const prev = viewRef.current
    if (prev && Date.now() - prev.at >= 3000 && screenData.issue?.id) recordPageView(screenData.issue.id, prev.pageId, prev.index, true)
  // eslint-disable-next-line react-hooks/exhaustive-deps -- runs on leaving the screen
  }, [])

  // Saved pages: a small list a member can come back to (Past issues, Saved pages).
  useEffect(() => {
    let alive = true
    if (!user?.id) return undefined
    listSavedPages().then(rows => { if (alive) setSaved(Object.fromEntries(rows.map(r => [`${r.issue_id}:${r.page_id}`, true]))) })
    return () => { alive = false }
  }, [user?.id])
  const realIssue = !!(screenData.issue?.id && screenData.issue.id !== 'fixture')
  const currentPageId = PAGES[pageIndex] ? pageIdOf(PAGES[pageIndex], pageIndex) : ''
  const savedHere = !!saved[`${screenData.issue?.id}:${currentPageId}`]
  async function toggleSave() {
    if (!user?.id || !realIssue || !currentPageId) return
    const key = `${screenData.issue.id}:${currentPageId}`
    const next = !saved[key]
    setSaved(m => ({ ...m, [key]: next }))
    const ok = next
      ? await savePage({ user_id: user.id, issue_id: screenData.issue.id, page_id: currentPageId, page_index: pageIndex, title: pageTitleOf(PAGES[pageIndex]).slice(0, 120), issue_number: screenData.issue.issue_number ?? null })
      : await unsavePage(user.id, screenData.issue.id, currentPageId)
    if (!ok) setSaved(m => ({ ...m, [key]: !next }))
  }

  // Share the open page as a picture, with a short message and a link.
  async function sharePage() {
    const out = await shareWeeklyPage(shotRefs.current[pageIndex], screenData.issue, pageTitleOf(PAGES[pageIndex]))
    if (out === 'copied') { setShareNote('Copied. Paste it anywhere you like.'); setTimeout(() => setShareNote(''), 2600) }
  }
  sharePageRef.current = sharePage

  return (
    <View style={[styles.screen, { paddingTop: insets.top }]}>
      <View style={styles.topBar}>
        <TouchableOpacity
          style={styles.backBtn}
          onPress={() => (navigation.canGoBack() ? navigation.goBack() : navigation.getParent()?.navigate('AdBoard', { screen: 'AdBoardMain' }))}
          activeOpacity={0.7}
          accessibilityRole="button"
          accessibilityLabel="Go back"
        >
          <ChevronLeft size={19} color={colors.chromeFg} strokeWidth={2} />
          <Text style={styles.backBtnText}>Back</Text>
        </TouchableOpacity>
        <Text style={styles.topBarPageNum}>{pageIndex + 1} / {PAGES.length}</Text>
        <TouchableOpacity
          onPress={() => openMenu(navigation)}
          style={styles.menuBtn}
          activeOpacity={0.7}
          accessibilityRole="button"
          accessibilityLabel="Open menu"
        >
          <Menu size={19} color={colors.chromeFg} />
        </TouchableOpacity>
        <TouchableOpacity accessibilityRole="button" style={styles.postBtn} activeOpacity={0.8} onPress={() => setModalVisible(true)}>
          <Plus size={14} color={colors.chromeBg} strokeWidth={2.5} />
          <Text style={styles.postBtnText}>Post a listing</Text>
        </TouchableOpacity>
      </View>

      {!loading && screenData.issue && screenData.issue.is_live === false ? (
        <View style={styles.previewBanner} accessibilityRole="alert">
          <Text style={styles.previewBannerText}>Preview only. Members cannot see this issue yet.</Text>
        </View>
      ) : null}
      {comingSoonOn ? (
        <View style={styles.previewBanner} accessibilityRole="text">
          <Text style={styles.previewBannerText}>Listen to this issue. Coming soon.</Text>
        </View>
      ) : null}
      {shareNote ? <View style={styles.previewBanner} accessibilityLiveRegion="polite"><Text style={styles.previewBannerText}>{shareNote}</Text></View> : null}

      {loading ? (
        <View style={{ flex: 1, alignItems: 'center', justifyContent: 'center' }}>
          <UBPLogo height={26} color={colors.textPrimary} />
        </View>
      ) : (
        <>
          <BookFrame photoUrl={coverPhoto} bookmarked={savedHere} reduce={reduce} turnX={dragMode ? turnX : null} pageW={SCREEN_W} progress={PAGES.length > 1 ? pageIndex / (PAGES.length - 1) : 0}>
          {dragMode ? (
            <GestureDetector gesture={panGesture}>
              <View style={{ flex: 1 }} onLayout={e => { areaH.value = e.nativeEvent.layout.height }}>
                {PAGES.map((page, i) => (Math.abs(i - pageIndex) > NEAR ? null : (
                  <TurnPage
                    key={i}
                    page={page}
                    index={i}
                    total={PAGES.length}
                    active={i === pageIndex}
                    near
                    turnX={turnX}
                    flow={false}
                    sgSV={sgSV}
                    navigation={navigation}
                    onJump={jumpTo}
                    onOpenPost={() => { setModalVisible(true) }}
                    data={bookView}
                    isPro={isPro}
                  />
                )))}
              </View>
            </GestureDetector>
          ) : reduce ? (
            <ScrollView
              ref={scrollRef}
              horizontal
              pagingEnabled
              decelerationRate="normal"
              showsHorizontalScrollIndicator={false}
              scrollEventThrottle={16}
              style={{ flex: 1 }}
              onScroll={e => setPageIndex(Math.round(e.nativeEvent.contentOffset.x / SCREEN_W))}
            >
              {PAGES.map((page, i) => (
                <MagazinePage
                  key={i}
                  page={page}
                  index={i}
                  total={PAGES.length}
                  active={i === pageIndex}
                  near={Math.abs(i - pageIndex) <= NEAR}
                  scrollX={scrollX}
                  navigation={navigation}
                  onJump={jumpTo}
                  onOpenPost={() => { setModalVisible(true) }}
                  data={bookView}
                  isPro={isPro}
                  reduce
                />
              ))}
            </ScrollView>
          ) : TURN_OK ? (
            <Reanimated.ScrollView
              ref={scrollRef}
              horizontal
              pagingEnabled
              decelerationRate="normal"
              showsHorizontalScrollIndicator={false}
              scrollEventThrottle={16}
              style={{ flex: 1 }}
              onScroll={turnScroll}
            >
              {PAGES.map((page, i) => (
                <TurnPage
                  key={i}
                  page={page}
                  index={i}
                  total={PAGES.length}
                  active={i === pageIndex}
                  near={Math.abs(i - pageIndex) <= NEAR}
                  turnX={turnX}
                  navigation={navigation}
                  onJump={jumpTo}
                  onOpenPost={() => { setModalVisible(true) }}
                  data={bookView}
                  isPro={isPro}
                />
              ))}
            </Reanimated.ScrollView>
          ) : (
          <Animated.ScrollView
            ref={scrollRef}
            horizontal
            pagingEnabled
            decelerationRate="normal"
            showsHorizontalScrollIndicator={false}
            scrollEventThrottle={16}
            style={{ flex: 1 }}
            onScroll={Animated.event(
              [{ nativeEvent: { contentOffset: { x: scrollX } } }],
              { useNativeDriver: true, listener: e => setPageIndex(Math.round(e.nativeEvent.contentOffset.x / SCREEN_W)) },
            )}
          >
            {PAGES.map((page, i) => (
              <MagazinePage
                key={i}
                page={page}
                index={i}
                total={PAGES.length}
                active={i === pageIndex}
                near={Math.abs(i - pageIndex) <= NEAR}
                scrollX={scrollX}
                navigation={navigation}
                onJump={jumpTo}
                onOpenPost={() => { setModalVisible(true) }}
                data={bookView}
                isPro={isPro}
              />
            ))}
          </Animated.ScrollView>
          )}
          </BookFrame>

          <View style={[styles.pagerControls, { paddingBottom: insets.bottom + 12 }]}>
            <TouchableOpacity
              style={styles.pagerBtn}
              activeOpacity={0.7}
              onPress={() => jumpTo(Math.max(0, pageIndex - 1))}
              disabled={pageIndex === 0}
              hitSlop={{ top: 10, bottom: 10, left: 10, right: 10 }}
              accessibilityRole="button"
              accessibilityLabel="Previous page"
              accessibilityState={{ disabled: pageIndex === 0 }}
            >
              <ChevronLeft size={18} color={pageIndex === 0 ? colors.light : colors.textPrimary} />
            </TouchableOpacity>
            <View style={styles.pagerTrack}>
              {segments.length > 1 ? (
                // The bar is cut into the sections of the issue, each in its own colour, filling as you read.
                <View style={{ flexDirection: 'row', height: 4 }}>
                  {segments.map((seg, i) => {
                    const done = Math.min(1, Math.max(0, (pageIndex + 1 - seg.from) / seg.count))
                    const col = seg.no ? sectionColour(seg.no, isDark) : colors.accentBg
                    return (
                      <View key={i} style={{ flex: seg.count, height: 4, marginRight: i < segments.length - 1 ? 1.5 : 0, backgroundColor: `${col}38` }}>
                        <View style={{ width: `${done * 100}%`, height: 4, backgroundColor: col }} />
                      </View>
                    )
                  })}
                </View>
              ) : (
                <View style={[styles.pagerFill, { width: `${((pageIndex + 1) / PAGES.length) * 100}%` }]} />
              )}
            </View>
            {realIssue && user?.id ? (
              <TouchableOpacity
                style={styles.pagerBtn}
                activeOpacity={0.7}
                onPress={toggleSave}
                hitSlop={{ top: 4, bottom: 4, left: 4, right: 4 }}
                accessibilityRole="button"
                accessibilityLabel={savedHere ? 'Remove this page from saved pages' : 'Save this page for later'}
                accessibilityState={{ selected: savedHere }}
              >
                <Bookmark size={18} color={colors.textPrimary} fill={savedHere ? colors.textPrimary : 'transparent'} />
              </TouchableOpacity>
            ) : null}
            <TouchableOpacity
              style={styles.pagerBtn}
              activeOpacity={0.7}
              onPress={sharePage}
              hitSlop={{ top: 4, bottom: 4, left: 4, right: 4 }}
              accessibilityRole="button"
              accessibilityLabel="Share this page"
            >
              <Share2 size={18} color={colors.textPrimary} />
            </TouchableOpacity>
            <TouchableOpacity
              style={styles.pagerBtn}
              activeOpacity={0.7}
              onPress={() => jumpTo(Math.min(PAGES.length - 1, pageIndex + 1))}
              disabled={pageIndex === PAGES.length - 1}
              hitSlop={{ top: 10, bottom: 10, left: 10, right: 10 }}
              accessibilityRole="button"
              accessibilityLabel="Next page"
              accessibilityState={{ disabled: pageIndex === PAGES.length - 1 }}
            >
              <ChevronRight size={18} color={pageIndex === PAGES.length - 1 ? colors.light : colors.textPrimary} />
            </TouchableOpacity>
          </View>
        </>
      )}

      <PostAdModal visible={modalVisible} onClose={() => setModalVisible(false)} />
    </View>
  )
}

// ── Styles ────────────────────────────────────────────────────────────────────

