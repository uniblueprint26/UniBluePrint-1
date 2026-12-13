import { useState, useEffect, useRef, useMemo } from 'react'
import { View, Text, ScrollView, TouchableOpacity, Animated, AccessibilityInfo } from 'react-native'
import Reanimated, { useSharedValue, useAnimatedScrollHandler, runOnJS } from 'react-native-reanimated'
import { useSafeAreaInsets } from 'react-native-safe-area-context'
import { Plus, ChevronRight, ChevronLeft, Menu } from 'lucide-react-native'
import UBPLogo from '../components/ui/UBPLogo'
import PostAdModal from '../components/ads/PostAdModal'
import { COACHES } from './ElevationScreen'
import { supabase } from '../lib/supabase'
import { useTheme } from '../context/ThemeContext'
import { openMenu } from '../navigation/helpers'
import { useLightBackgroundStatusBar } from '../hooks/useStatusBarStyle'
import { useAuth } from '../context/AuthContext'
import { useFoundationEnabled } from '../hooks/useAppFlags'
import { PARTNERS } from '../data/lifestylePartners'
import { useRoster } from '../lib/rosterStore'
import { isRealDeal } from '../lib/adBoard'
import { getPartnerDeals, isListedPartner } from '../lib/partnerDeals'
import { CURATED_ADS } from '../data/adBoardAds'
import { normaliseWrapped } from '../lib/wrapped'
import { cleanStandardContent } from '../lib/weekly/standard'
import { FOUNDATION_TOPICS, SCREEN_W, NEAR, TURN_OK, buildPages } from '../components/weeklyBlueprint/weeklyData'
import { MagazinePage, TurnPage } from '../components/weeklyBlueprint/weeklyParts'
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

export default function WeeklyBlueprintScreen({ navigation }) {
  const { colors } = useTheme()
  const styles = weeklyStyles(colors)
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
  const [screenData, setScreenData] = useState({
    issue: null, content: {}, wrapped: null, deals: [], coaches: [], foundationTopics: FOUNDATION_TOPICS.slice(0, 2),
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
      coaches: picked.filter(Boolean),
      lifestylePartners: PARTNERS.filter(p => p.filterKey === 'fashion' && p.status === 'live'),
      deals: [
        ...getPartnerDeals(),
        ...screenData.deals.filter(d => !String(d.key).startsWith('partner-deal:')),
      ],
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps -- rosterVersion changes when COACHES and PARTNERS are merged in place
  }, [screenData, rosterVersion])
  const PAGES = useMemo(
    () => buildPages(foundationOpen, screenData.content, screenData.wrapped),
    [foundationOpen, screenData.content, screenData.wrapped],
  )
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
  // The scroll handler runs every frame of a swipe. It only calls back into the JS side when the
  // page number actually changes, which cuts about 60 calls a second down to one per page.
  const lastTurnPage = useSharedValue(-1)
  const turnScroll = useAnimatedScrollHandler(e => {
    turnX.value = e.contentOffset.x
    const pg = Math.round(e.contentOffset.x / SCREEN_W)
    if (pg !== lastTurnPage.value) {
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
        supabase.rpc('get_current_weekly_issue'),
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
      // Ireland Wrapped pages (issue.content.wrapped). Absent or empty means the magazine is as it always was.
      const wrapped = normaliseWrapped(content.wrapped)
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
        const total = buildPages(foundationOpen, content, wrapped).length
        startPage = Math.min(Math.max(progress.last_page, 0), total - 1)
      }
      setPageIndex(startPage)
      setLoading(false)
      requestAnimationFrame(() => {
        requestAnimationFrame(() => {
          scrollRef.current?.scrollTo({ x: startPage * SCREEN_W, animated: false })
          setProgressReady(true)
        })
      })
    }
    load()
    return () => { cancelled = true }
  }, [user?.id])

  // Persist the reading position, debounced, once the initial restore above
  // has actually happened — otherwise this would immediately overwrite a
  // saved position with 0 before the jump-to-saved-page runs.
  useEffect(() => {
    if (!progressReady || !user?.id || !screenData.issue?.id) return
    const t = setTimeout(() => {
      supabase.rpc('save_weekly_reading_progress', {
        p_issue_id: screenData.issue.id,
        p_last_page: pageIndex,
      }).then(({ error }) => { if (error) console.warn('save_weekly_reading_progress failed', error) })
    }, 600)
    return () => clearTimeout(t)
  }, [pageIndex, progressReady, user?.id, screenData.issue?.id])

  function jumpTo(rawIndex) {
    // Page numbers in Wrapped data can be wrong, so the target is kept in range.
    const last = Math.max(0, PAGES.length - 1)
    const n = Math.floor(Number(rawIndex))
    const index = Number.isFinite(n) ? Math.max(0, Math.min(last, n)) : 0
    // A long jump (say from the contents page into the middle of Wrapped) goes
    // straight there, so the pages in between are not mounted on the way.
    const far = Math.abs(index - pageIndex) > NEAR
    scrollRef.current?.scrollTo({ x: index * SCREEN_W, animated: !far })
    if (far) setPageIndex(index)
  }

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
        <TouchableOpacity style={styles.postBtn} activeOpacity={0.8} onPress={() => setModalVisible(true)}>
          <Plus size={14} color={colors.chromeBg} strokeWidth={2.5} />
          <Text style={styles.postBtnText}>Post a listing</Text>
        </TouchableOpacity>
      </View>

      {loading ? (
        <View style={{ flex: 1, alignItems: 'center', justifyContent: 'center' }}>
          <UBPLogo height={26} color={colors.textPrimary} />
        </View>
      ) : (
        <>
          {reduce ? (
            <ScrollView
              ref={scrollRef}
              horizontal
              pagingEnabled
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
                  active={i === pageIndex}
                  near={Math.abs(i - pageIndex) <= NEAR}
                  scrollX={scrollX}
                  navigation={navigation}
                  onJump={jumpTo}
                  onOpenPost={() => { setModalVisible(true) }}
                  data={screenView}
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
                  data={screenView}
                  isPro={isPro}
                />
              ))}
            </Reanimated.ScrollView>
          ) : (
          <Animated.ScrollView
            ref={scrollRef}
            horizontal
            pagingEnabled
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
                active={i === pageIndex}
                near={Math.abs(i - pageIndex) <= NEAR}
                scrollX={scrollX}
                navigation={navigation}
                onJump={jumpTo}
                onOpenPost={() => { setModalVisible(true) }}
                data={screenView}
                isPro={isPro}
              />
            ))}
          </Animated.ScrollView>
          )}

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
              <View style={[styles.pagerFill, { width: `${((pageIndex + 1) / PAGES.length) * 100}%` }]} />
            </View>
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

