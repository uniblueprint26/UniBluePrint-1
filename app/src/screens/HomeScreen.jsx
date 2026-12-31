import { useState, useEffect, useCallback, useRef, useMemo } from 'react'
import { View, Text, TouchableOpacity, ScrollView, FlatList, Linking, Platform, useWindowDimensions, Share, ActivityIndicator, Alert } from 'react-native'
import RefreshControl from '../components/ui/BrandRefresh'
import { useSafeAreaInsets } from 'react-native-safe-area-context'
import { CheckCircle2 } from 'lucide-react-native'
import { useFocusEffect } from '@react-navigation/native'
import PortalSwitcher from '../components/ui/PortalSwitcher'
import UBPLogo from '../components/ui/UBPLogo'
import { showChoices } from '../components/ui/ChoiceSheet'
import AppHeader from '../components/ui/AppHeader'
import HomeHero from '../components/home/HomeHero'
import { AudienceTabs, ComposerBar } from '../components/home/FeedControls'
import { useGoalSummary, useBudgetLeft } from '../components/home/personalStats'
import { useCalendarSummary } from '../lib/calendar/useCalendarData'
import GoalsGrid from '../components/home/GoalsGrid'
import EditHomeSheet from '../components/home/EditHomeSheet'
import { useHomeLayout, splitLayout, POSTS_BEFORE_INLINE } from '../components/home/homeLayout'
import { BuzzStrip, FeedPostCard, BuzzingHighlightCard, AdCard, SuggestedProfilesCard } from '../components/feed/FeedKit'
import PartnerFeedCard from '../components/feed/PartnerFeedCard'
import { STRIP_PARTNERS } from '../constants/exploreCatalog'
import { usePriorityEnabled } from '../hooks/useAppFlags'
import { mixRealAndUbp, fetchFeedPage, fetchBuzzingHighlight, fetchActivePlacement, fetchMyReactions, setReaction, clearReaction, buildFeedRenderList, deleteOwnPost, fetchSuggestedProfiles, fetchSavedPostIds, savePost, unsavePost, DEFAULT_BUZZ_WINDOW } from '../lib/feed'
import { spacing } from '../constants/theme'
import { useTheme } from '../context/ThemeContext'
import { tap, press, success } from '../lib/haptics'
import { useAuth } from '../context/AuthContext'
import BlueprintButton from '../components/blueprint/BlueprintButton'
import { supabase } from '../lib/supabase'
import { useNotificationPrefs } from '../lib/notificationPrefs'
import { syncBudgetNudges } from '../lib/budgetNudges'
import { fetchRealDealCount } from '../lib/adBoard'
import { useConnect } from '../hooks/useConnect'
import ProfileNudge from '../components/home/ProfileNudge'
import YourWeek from '../components/home/YourWeek'
import { useBlockedIds } from '../lib/reporting'
import ErrorState from '../components/ui/ErrorState'
import Animated, { FadeInDown, useReducedMotion } from 'react-native-reanimated'
import StarterPosts from '../components/boards/StarterPosts'
import { STARTER_HOME } from '../constants/starterExplore'
import { PostSkeleton } from '../components/ui/Skeleton'
import SlowLoad from '../components/ui/SlowLoad'
import { FEED_PAGE_SIZE, NAV_GROUPS, getFirstName } from '../components/home/homeData'
import { homeStyles } from '../components/home/homeStyles'



export default function HomeScreen({ navigation }) {
  const { colors } = useTheme()
  const styles = homeStyles(colors)
  const insets = useSafeAreaInsets()
  const reduceMotion = useReducedMotion()
  // The full-navigation sidebar rail below is a desktop-web-only
  // convenience (a wide browser window has the horizontal room for a
  // persistent nav rail alongside the dashboard content). It duplicates
  // the bottom tab bar, which is the only navigation surface on native —
  // every real phone (Expo Go, dev/prod builds) is Platform.OS !== 'web',
  // so `showSidebar` is always false there regardless of screen width, and
  // on the web build it only appears once the viewport is wide enough to
  // actually be a desktop layout, never at phone width in a mobile browser.
  const { width: windowWidth } = useWindowDimensions()
  const showSidebar = Platform.OS === 'web' && windowWidth >= 900
  const {
    user, isAnyPortalEligible, isHandler, isCoach, isFounder, isOperations, isBusiness, isFinance,
    isOutreach, isMarketing, isTech, isLegal, isCoDirector,
    studioLabel, portalMode, setPortalMode,
  } = useAuth()

  // Profile row — full_name (canonical source of truth).
  const [profileRow, setProfileRow] = useState(null)
  useEffect(() => {
    if (!user?.id) return
    let cancelled = false
    supabase.from('profiles').select('full_name').eq('id', user.id).maybeSingle()
      .then(({ data }) => { if (!cancelled) setProfileRow(data || null) })
      .catch(() => {})
    return () => { cancelled = true }
  }, [user?.id])

  const fullName  = profileRow?.full_name || user?.user_metadata?.full_name || user?.email?.split('@')[0] || ''
  const firstName = getFirstName(fullName)

  // Dual portal — one tap in the top nav switches My Blueprint <-> the
  // internal-team professional workspace. Landing screen depends on role.
  // Everyone with more than one professional role gets a choice of workspace
  // (for example a coach who also owns a partner business). First match used
  // to win; now each role is offered.
  function portalChoices() {
    const list = []
    // Each dashboard matches the website. The older admin tools (switches, queue,
    // lookups, payouts) stay one tap away under "Tools".
    if (isFounder)    list.push({ label: 'Founder Dashboard',    route: 'Portal', params: { hub: 'founder' } })
    if (isFounder)    list.push({ label: 'Founder Tools',        route: 'FounderPortal' })
    if (isOperations) list.push({ label: 'Operations Dashboard', route: 'Portal', params: { hub: 'operations' } })
    if (isOperations) list.push({ label: 'Operations Tools',     route: 'OperationsPortal' })
    if (isFinance)    list.push({ label: 'Finance Dashboard',    route: 'Portal', params: { hub: 'finance' } })
    if (isFinance)    list.push({ label: 'Finance Tools',        route: 'FinancePortal' })
    if (isHandler)    list.push({ label: 'The Blueprint Studio', route: 'StudioQueue' })
    if (isCoach)      list.push({ label: 'The Elevation Studio', route: 'CoachStudio' })
    // A coach only ever sees the Elevation Studio. Their listing is edited there.
    if (isBusiness && !isCoach) list.push({ label: 'Partner Portal',       route: 'PartnerPortalApp' })
    // The same dashboards as the website, laid out for a phone.
    if (isOutreach)   list.push({ label: 'Outreach Dashboard',   route: 'Portal', params: { hub: 'outreach' } })
    if (isMarketing)  list.push({ label: 'Marketing Dashboard',  route: 'Portal', params: { hub: 'marketing' } })
    if (isTech)       list.push({ label: 'Tech Dashboard',       route: 'Portal', params: { hub: 'tech' } })
    if (isLegal)      list.push({ label: 'Legal Dashboard',      route: 'Portal', params: { hub: 'legal' } })
    if (isCoDirector) list.push({ label: 'Priority Dashboard', route: 'Portal', params: { hub: 'co_director' } })
    return list
  }

  function openChoice(c) {
    if (c.url) {
      setPortalMode('personal')
      Linking.openURL(c.url).catch(() => {})
      return
    }
    navigation.popTo(c.route, c.params)
  }

  function handlePortalSwitch(mode) {
    setPortalMode(mode)
    if (mode === 'studio') {
      const choices = portalChoices()
      // popTo, not navigate: React Navigation v7's navigate() pushes a new
      // instance even if the landing screen is already in the stack, growing
      // the stack every time. popTo pops back to it when present and pushes
      // it when it isn't.
      if (choices.length > 1) {
        showChoices('Choose a workspace', choices.map(c => ({ text: c.label, onPress: () => openChoice(c) })), { onCancel: () => setPortalMode('personal') })
        return
      }
      if (choices[0]) openChoice(choices[0])
      else navigation.popTo('CoachStudio')
    }
  }

  // Sidebar active key — reset to dashboard whenever this screen regains focus
  const [activeNavKey, setActiveNavKey] = useState('dashboard')
  useFocusEffect(useCallback(() => {
    setActiveNavKey('dashboard')
    // Back on Home means back on My Blueprint, however the person left their dashboard.
    setPortalMode('personal')
  }, [setPortalMode]))

  // ── Home feed state ────────────────────────────────────────────────────
  // feedPosts grows via real cursor pagination (fetchFeedPage's `before`),
  // never by repeating what's already loaded — see FEED_PAGE_SIZE above and
  // loadMoreFeed below. This replaces the old feedCycles/MAX_FEED_CYCLES
  // re-looping mechanism, which grew the rendered list unboundedly inside a
  // plain ScrollView and was the root cause of the out-of-memory crash after
  // a minute or two of scrolling.
  const [feedPosts, setFeedPosts]           = useState([])
  const [loadingFeed, setLoadingFeed]       = useState(true)
  // True when the last feed load failed. A failed load must not look like an
  // empty feed, so it shows a retry state instead of "No posts yet".
  const [feedFailed, setFeedFailed]         = useState(false)
  const [loadingMore, setLoadingMore]       = useState(false)
  const [hasMoreFeed, setHasMoreFeed]       = useState(true)
  const loadingMoreRef = useRef(false)
  // True once a feed is on screen. Coming back to Home then refreshes it quietly, without
  // swapping the list for a spinner. Swapping it threw away every post and picture each time.
  const hasPostsRef = useRef(false)
  const [buzzWindow, setBuzzWindow]         = useState(DEFAULT_BUZZ_WINDOW)
  const [buzzingHighlight, setBuzzingHighlight] = useState(null)
  const [placement, setPlacement]           = useState(null)
  const [myReactions, setMyReactions]       = useState({})
  const [savedPostIds, setSavedPostIds]     = useState(() => new Set())
  const [suggestedProfiles, setSuggestedProfiles] = useState([])

  // Load the feed + the one-off placement on mount, and again whenever Home
  // regains focus (so a post made in the Composer, a comment added, or a
  // save toggled elsewhere shows up on return).
  useFocusEffect(useCallback(() => {
    if (!user?.id) { setLoadingFeed(false); return }
    loadFeed()
    fetchActivePlacement().then(setPlacement).catch(() => {})
    fetchSuggestedProfiles(4).then(setSuggestedProfiles).catch(() => {})
  }, [user?.id]))

  // Buzz window changes drive the Buzzing highlight + Campus Pulse only —
  // the main feed itself stays reverse-chronological regardless of window.
  useEffect(() => {
    if (!user?.id) return
    loadBuzzContext(buzzWindow)
  }, [user?.id, buzzWindow])

  // Pull down to refresh the feed, with a light tap when it starts and when it lands.
  const [pulling, setPulling] = useState(false)
  async function onPullRefresh() {
    if (!user?.id) return
    tap()
    setPulling(true)
    try {
      await Promise.all([
        loadFeed(),
        fetchActivePlacement().then(setPlacement).catch(() => {}),
        fetchSuggestedProfiles(4).then(setSuggestedProfiles).catch(() => {}),
      ])
      success()
    } finally { setPulling(false) }
  }

  async function loadFeed() {
    if (!hasPostsRef.current) setLoadingFeed(true)
    setHasMoreFeed(true)
    setFeedFailed(false)
    try {
      const posts = await fetchFeedPage({ limit: FEED_PAGE_SIZE })
      setFeedPosts(posts)
      hasPostsRef.current = posts.length > 0
      setHasMoreFeed(posts.length >= FEED_PAGE_SIZE)
      const [reactions, savedIds] = await Promise.all([
        fetchMyReactions(posts.map(p => p.id), user.id),
        fetchSavedPostIds(user.id),
      ])
      setMyReactions(reactions)
      setSavedPostIds(new Set(savedIds))
    } catch { if (!hasPostsRef.current) setFeedFailed(true) }
    finally { setLoadingFeed(false) }
  }

  // Real onEndReached pagination — fetches posts strictly older than the
  // oldest post currently loaded (feed_posts.created_at, via fetchFeedPage's
  // `before`). Never re-shows anything already on screen.
  async function loadMoreFeed() {
    if (loadingMoreRef.current || !hasMoreFeed || loadingFeed || feedPosts.length === 0) return
    loadingMoreRef.current = true
    setLoadingMore(true)
    try {
      const oldest = feedPosts[feedPosts.length - 1]
      const nextPosts = await fetchFeedPage({ before: oldest.created_at, limit: FEED_PAGE_SIZE })
      if (nextPosts.length === 0) {
        setHasMoreFeed(false)
      } else {
        setFeedPosts(prev => [...prev, ...nextPosts])
        if (nextPosts.length < FEED_PAGE_SIZE) setHasMoreFeed(false)
        const moreReactions = await fetchMyReactions(nextPosts.map(p => p.id), user.id)
        setMyReactions(r => ({ ...r, ...moreReactions }))
      }
    } catch {
      // Leave hasMoreFeed as-is — a transient failure shouldn't permanently
      // show "you're all caught up"; the next onEndReached dwell retries.
    } finally {
      setLoadingMore(false)
      loadingMoreRef.current = false
    }
  }

  // Suggested profiles' Connect sends a connection request (see hooks/useConnect.js).
  const { connect: handleSuggestedConnect, connectingId: suggestedConnectingId } = useConnect(navigation)

  function handleViewSuggestedProfile(profile) {
    navigation.navigate('StudentProfile', { student: profile })
  }

  async function loadBuzzContext(windowId) {
    try {
      const highlight = await fetchBuzzingHighlight(windowId)
      setBuzzingHighlight(highlight)
    } catch {}
  }

  async function handleReact(postId, moodId) {
    if (!user?.id) return
    press()
    const prev = myReactions[postId] || null
    setMyReactions(r => ({ ...r, [postId]: moodId }))
    // Optimistic local count bump so the pill updates instantly.
    const delta = (moodId ? 1 : 0) - (prev ? 1 : 0)
    if (delta !== 0) {
      setFeedPosts(posts => posts.map(p => p.id === postId ? { ...p, reaction_count: Math.max(0, p.reaction_count + delta) } : p))
      setBuzzingHighlight(h => h && h.id === postId ? { ...h, reaction_count: Math.max(0, h.reaction_count + delta) } : h)
    }
    try {
      if (moodId) await setReaction(postId, user.id, moodId)
      else await clearReaction(postId, user.id)
    } catch {
      // Best-effort revert on failure
      setMyReactions(r => ({ ...r, [postId]: prev }))
      if (delta !== 0) {
        setFeedPosts(posts => posts.map(p => p.id === postId ? { ...p, reaction_count: Math.max(0, p.reaction_count - delta) } : p))
      }
    }
  }

  function handleCommentPost(post) {
    navigation.navigate('CommentThread', { postId: post.id })
  }

  async function handleSharePost(post) {
    try {
      const text = post.body || 'Check this out on UniBlueprint'
      await Share.share({ message: `${text}\n\nShared from UniBlueprint` })
    } catch { /* cancelled or unavailable, nothing to recover from */ }
  }

  // Delete your own Take, Post or Clip, after a check.
  function handleDeletePost(post) {
    Alert.alert('Delete this post?', 'It is removed for everyone.', [
      { text: 'Keep it', style: 'cancel' },
      {
        text: 'Delete', style: 'destructive',
        onPress: async () => {
          try {
            await deleteOwnPost(post)
            setFeedPosts(posts => posts.filter(p => p.id !== post.id))
          } catch {
            Alert.alert('Could not delete', 'Please try again.')
          }
        },
      },
    ])
  }

  async function handleToggleSave(postId) {
    if (!user?.id) return
    tap()
    const isSaved = savedPostIds.has(postId)
    setSavedPostIds(prev => {
      const next = new Set(prev)
      if (isSaved) next.delete(postId); else next.add(postId)
      return next
    })
    try {
      if (isSaved) await unsavePost(postId, user.id)
      else await savePost(postId, user.id)
    } catch {
      // Best-effort revert on failure
      setSavedPostIds(prev => {
        const next = new Set(prev)
        if (isSaved) next.add(postId); else next.delete(postId)
        return next
      })
    }
  }

  // Home layout (which sections show, in what order), saved per user.
  const { layout, setLayout } = useHomeLayout(user?.id)
  const [editOpen, setEditOpen] = useState(false)
  const { postsOn, above: aboveKeys, inline: inlineKeys } = useMemo(() => splitLayout(layout), [layout])

  // Sections that sit after Posts are dropped into the feed after the first
  // few posts, so Your goals is never the first thing you see.
  // People you have blocked never show up in the feed.
  const blockedIds = useBlockedIds(user?.id)
  // Which audience the feed shows. Course Connect first and the default (public across Ireland).
  const [audience, setAudience] = useState('course')
  const audiencePosts = useMemo(() => feedPosts.filter(p => (p?.audience || 'course') === audience), [feedPosts, audience])
  // Partner cards in the feed: Course Compass, Priority, ScoutByRohi, Orbits, Roomy.ie.
  const priorityOn = usePriorityEnabled()
  const partnerCards = useMemo(
    () => STRIP_PARTNERS.filter(p => (priorityOn || p.key !== 'priority') && p.key !== 'kobo'),
    [priorityOn],
  )
  const feedRenderItems = useMemo(() => {
    const notBlocked = p => !p?.user_id || !blockedIds.has(p.user_id)
    const base = postsOn
      ? buildFeedRenderList(mixRealAndUbp(audiencePosts.filter(notBlocked), FEED_PAGE_SIZE), { buzzingHighlight: notBlocked(buzzingHighlight) ? buzzingHighlight : null, placement, suggestedProfiles, partnerCards })
      : []
    if (inlineKeys.length === 0) return base
    let seen = 0
    let at = base.length
    for (let i = 0; i < base.length; i++) {
      if (base[i].kind === 'post' && ++seen === POSTS_BEFORE_INLINE) { at = i + 1; break }
    }
    const inline = inlineKeys.map(key => ({ kind: 'section', key: `section-${key}`, section: key }))
    return [...base.slice(0, at), ...inline, ...base.slice(at)]
  }, [audiencePosts, buzzingHighlight, placement, suggestedProfiles, partnerCards, postsOn, inlineKeys, blockedIds])

  // Unread notification count for the bell badge, kept live via realtime so
  // it clears the moment a notification is read elsewhere and increments the
  // moment a new one lands, without needing to revisit this screen.
  const [unreadCount, setUnreadCount] = useState(0)
  useEffect(() => {
    if (!user?.id) return
    let cancelled = false
    let channel = null

    async function fetchUnread() {
      const { count } = await supabase
        .from('notifications')
        .select('id', { count: 'exact', head: true })
        .eq('user_id', user.id)
        .eq('read', false)
      if (!cancelled) setUnreadCount(count || 0)
    }

    async function setup() {
      // `supabase.channel(topic)` reuses an existing channel object with the
      // same topic if one is still registered on the client — and
      // `removeChannel()` is async (it awaits a real unsubscribe round trip
      // before deregistering), so a fast unmount/remount of this screen
      // (e.g. tapping the UBP logo, or the tutorial mounting HomeScreen
      // again) can call `.channel()` again before the previous mount's
      // `removeChannel` has actually finished. That returns the OLD,
      // already-subscribed channel instead of a fresh one, and calling
      // `.on('postgres_changes', ...)` on an already-subscribed channel is
      // exactly what throws "cannot add postgres_changes callbacks ...
      // after subscribe()". Defensively finish removing any stale channel
      // with this topic first, so `.channel()` below is guaranteed to
      // create a brand-new, not-yet-subscribed instance — only then do we
      // register `.on()` and call `.subscribe()`.
      const topic = `realtime:unread-badge-${user.id}`
      const stale = supabase.getChannels().find(c => c.topic === topic)
      if (stale) await supabase.removeChannel(stale)
      if (cancelled) return

      await fetchUnread()
      if (cancelled) return

      channel = supabase
        .channel(`unread-badge-${user.id}`)
        .on('postgres_changes', {
          event: '*', schema: 'public', table: 'notifications', filter: `user_id=eq.${user.id}`,
        }, fetchUnread)
        .subscribe()
    }
    setup()

    return () => {
      cancelled = true
      if (channel) supabase.removeChannel(channel)
    }
  }, [user?.id])

  // Live deal count for Today's Digest — the same 'deals' table and active
  // flag the Ad Board reads, so the number always matches what's live there.
  const [activeDealsCount, setActiveDealsCount] = useState(0)
  useEffect(() => {
    if (!user?.id) return
    let cancelled = false
    fetchRealDealCount().then(n => { if (!cancelled) setActiveDealsCount(n) }).catch(() => {})
    return () => { cancelled = true }
  }, [user?.id])

  // Personal numbers for the hero dropdown, each one real or left out. Goals read from the same
  // user_goals data as the Your goals grid. Budget left only shows for a monthly budget saved in Budgeting.
  const goalSummary = useGoalSummary(user?.id)
  const budgetLeft = useBudgetLeft(user?.id)
  // Budget nudges are scheduled on this phone, only when the member switched them on.
  const { prefs: notifPrefs } = useNotificationPrefs(user?.id)
  useEffect(() => {
    if (user?.id && notifPrefs.budget_nudges) syncBudgetNudges(user.id, notifPrefs)
  }, [user?.id, notifPrefs, budgetLeft])
  const calendarSummary = useCalendarSummary(user?.id)

  function handleNav(item) {
    if (!item) return
    if (item.action === 'home') { setActiveNavKey('dashboard'); return }
    setActiveNavKey(item.key)
    if      (item.action === 'foundation')     navigation.navigate('Foundation')
    else if (item.action === 'elevation')      navigation.navigate('Elevation')
    else if (item.action === 'campus_connect') navigation.navigate('CampusConnect')
    else if (item.action === 'course_connect') navigation.navigate('CourseConnect')
    else if (item.action === 'lifestyle')      navigation.navigate('Lifestyle')
    else if (item.action === 'compass')        navigation.navigate('Compass')
    else if (item.action === 'budgeting')      navigation.navigate('Budgeting')
    else if (item.action === 'my_outputs')     navigation.navigate('MyOutputs')
    else if (item.action === 'notifications')  navigation.navigate('Notifications')
    else if (item.action === 'tab')            navigation.getParent()?.navigate(item.tabName)
    else if (item.action === 'external')       Linking.openURL(item.url)
  }

  // useCallback here doesn't by itself stop FeedPostCard/BuzzingHighlightCard
  // from re-rendering — that's what their own React.memo comparator
  // (FeedKit.jsx) does, and it works regardless of this function's identity,
  // since React's reconciler matches each rendered element by its component
  // type + props, not by which function call produced that JSX. This
  // useCallback only reduces how often FlatList itself sees a new
  // `renderItem` prop. Its dependency array is deliberately the real,
  // complete list of everything the function closes over — including
  // handleReact/handleCommentPost/handleSharePost/handleToggleSave/
  // handleSuggestedConnect, none of which are memoized — so this still
  // changes identity on most renders. That's correct, not a bug: a shorter
  // dependency list would be a classic stale-closure risk for no real
  // benefit, since the actual performance win already comes from the cards'
  // own memoization, not from this wrapper being stable.
  const renderFeedItemInner = useCallback(({ item }) => {
    if (item.kind === 'post') {
      return (
        <FeedPostCard
          post={item.post}
          myMood={myReactions[item.post.id] || null}
          onReact={handleReact}
          commentCount={item.post.comment_count || 0}
          saved={savedPostIds.has(item.post.id)}
          onComment={handleCommentPost}
          onShare={handleSharePost}
          onToggleSave={handleToggleSave}
          onDelete={handleDeletePost}
        />
      )
    }
    if (item.kind === 'buzzing') {
      return (
        <BuzzingHighlightCard
          post={item.post}
          myMood={myReactions[item.post.id] || null}
          onReact={handleReact}
          commentCount={item.post.comment_count || 0}
          saved={savedPostIds.has(item.post.id)}
          onComment={handleCommentPost}
          onShare={handleSharePost}
          onToggleSave={handleToggleSave}
        />
      )
    }
    if (item.kind === 'section') {
      return (
        <View style={{ marginVertical: 18 }}>
          {renderSection(item.section)}
        </View>
      )
    }
    if (item.kind === 'ad') {
      return <AdCard placement={item.placement} />
    }
    if (item.kind === 'partner') {
      return <PartnerFeedCard partner={item.partner} onPress={() => navigation.navigate(item.partner.action.route, item.partner.action.params)} />
    }
    if (item.kind === 'suggested') {
      return (
        <SuggestedProfilesCard
          profiles={item.profiles}
          connectingId={suggestedConnectingId}
          onConnect={handleSuggestedConnect}
          onViewProfile={handleViewSuggestedProfile}
        />
      )
    }
    return null
  }, [
    myReactions, savedPostIds, suggestedConnectingId, user?.id, firstName,
    handleReact, handleCommentPost, handleSharePost, handleToggleSave,
    handleSuggestedConnect, handleViewSuggestedProfile,
  ])


  // The first few cards ease in once when the feed arrives. Later ones just scroll in, so fast
  // scrolling never flickers.
  const renderFeedItem = useCallback(({ item, index }) => {
    const node = renderFeedItemInner({ item })
    if (reduceMotion || index > 3) return node
    return <Animated.View entering={FadeInDown.delay(index * 70).duration(300)}>{node}</Animated.View>
  }, [renderFeedItemInner, reduceMotion])
  // Header content above the virtualized feed list: Quick Access's slim
  // row, the composer entry bar, This Week's Buzz, and Campus Pulse. All of
  // this scrolls away with the feed (it's FlatList's ListHeaderComponent,
  // not a fixed block), same as it did inside the old ScrollView.
  //
  // Built as a plain element (not a nested function component) and passed
  // to ListHeaderComponent/ListFooterComponent as such: a function defined
  // in the render body gets a new identity every render, and FlatList
  // mounts/unmounts a ListHeaderComponent whose identity changes — which
  // would reset the Quick Access row's own horizontal scroll position on
  // every unrelated re-render (e.g. a single reaction tap). A plain element
  // reconciles normally instead.
  // No Next up event yet: the Calendar feature supplies one later. Never fake it.
  const nextUp = calendarSummary.nextUp

  // One Home section. Your goals is drawn here so it can sit above the feed or inside it, wherever
  // the layout puts it. Next up and the Today digest live in the hero.
  function renderSection(key) {
    if (key === 'goals') {
      return (
        <View style={{ paddingHorizontal: spacing.md }}>
          <YourWeek userId={user?.id} />
          <ProfileNudge userId={user?.id} navigation={navigation} />
          <GoalsGrid navigation={navigation} userId={user?.id} name={firstName} />
        </View>
      )
    }
    return null
  }

  const emptyFeed = postsOn && !loadingFeed && feedPosts.length === 0 && !feedFailed
  const failedFeed = postsOn && !loadingFeed && feedPosts.length === 0 && feedFailed

  const feedListHeader = (
    <View>
      <HomeHero
        navigation={navigation}
        userId={user?.id}
        firstName={firstName}
        nextUp={nextUp}
        unreadCount={unreadCount}
        dealsCount={activeDealsCount}
        goalSummary={goalSummary}
        budgetLeft={budgetLeft}
        onUnread={() => navigation.navigate('Notifications')}
        onDeals={() => navigation.getParent()?.navigate('AdBoard')}
        onEdit={() => setEditOpen(true)}
      />

      <AudienceTabs value={audience} onChange={setAudience} />
      <ComposerBar onPress={() => navigation.navigate('Composer')} initial={firstName} userId={user?.id} />

      <View style={{ height: 10 }} />

      {aboveKeys.map(key => {
        const node = renderSection(key)
        return node ? <View key={key} style={{ marginBottom: 26 }}>{node}</View> : null
      })}

      {postsOn && (
        <>
          <View style={{ paddingHorizontal: spacing.md }}>
            <BuzzStrip selected={buzzWindow} onSelect={setBuzzWindow} compact />
          </View>

          {emptyFeed && (
            <Text style={styles.feedStatusText}>
              Nothing here yet. Use Share something above to post the first one.
            </Text>
          )}
          {!emptyFeed && !failedFeed && audiencePosts.length === 0 && feedPosts.length > 0 && (
            audience === 'course'
              ? <Text style={styles.feedStatusText}>No Course Connect posts yet. Use Share something above to post the first one.</Text>
              : <View style={{ paddingHorizontal: spacing.md }}><StarterPosts posts={STARTER_HOME[audience] || []} /></View>
          )}
          {failedFeed && (
            <ErrorState
              title="Could not load your feed"
              body="Check your connection and try again."
              onRetry={loadFeed}
              style={{ paddingTop: 8 }}
            />
          )}
          <View style={{ height: 8 }} />
        </>
      )}
    </View>
  )

  let feedListFooter = null
  if (!postsOn) {
    feedListFooter = null
  } else if (loadingMore) {
    feedListFooter = (
      <View style={styles.feedFooterWrap}>
        <ActivityIndicator color={colors.muted} size="small" />
      </View>
    )
  } else if (!hasMoreFeed && feedPosts.length > 0) {
    feedListFooter = (
      <View style={styles.feedFooterWrap}>
        <CheckCircle2 size={15} color={colors.light} strokeWidth={1.8} />
        <Text style={styles.feedFooterText}>You're all caught up</Text>
      </View>
    )
  }

  return (
    <View style={styles.screen}>
      <View style={styles.layout}>

        {/* ── SIDEBAR RAIL ──
            Desktop-web only (`showSidebar`, defined above) — distinct from
            the wide icon+label drawer opened by the ☰ hamburger
            (SidebarDrawer.jsx, unchanged). Grouped into sections (a hairline
            divider + a tiny group label between each) instead of one flat
            icon stack, same 8 destinations as before — grouping is
            presentation only, nothing added/removed/reordered. */}
        {showSidebar && (
          <View style={styles.sidebar}>
            <View style={styles.sidebarLogoWrap}>
              <UBPLogo height={30} color={colors.cream} />
            </View>

            <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={{ paddingBottom: 20 }}>
              {NAV_GROUPS.map((group, gi) => (
                <View key={group.label || 'top'} style={gi > 0 && styles.navGroupDivider}>
                  {!!group.label && <Text style={styles.navGroupLabel}>{group.label}</Text>}
                  {group.items.map(item => {
                    const isActive = item.key === activeNavKey
                    return (
                      <TouchableOpacity accessibilityRole="button"
                        key={item.key}
                        style={styles.navItemOuter}
                        activeOpacity={0.65}
                        onPress={() => handleNav(item)}
                      >
                        {isActive && <View style={styles.navHighlight} />}
                        {isActive && <View style={styles.navAccentBar} />}
                        <item.Icon
                          size={20}
                          color={isActive ? colors.cream : 'rgba(245,240,232,0.58)'}
                          strokeWidth={isActive ? 2 : 1.6}
                        />
                        <Text style={[styles.navLabel, isActive && styles.navLabelActive]}>
                          {item.label}
                        </Text>
                      </TouchableOpacity>
                    )
                  })}
                </View>
              ))}
            </ScrollView>
          </View>
        )}

        {/* ── MAIN ── */}
        <View style={styles.main}>

          <AppHeader navigation={navigation} unreadCount={unreadCount} onHero />

          {/* Dual portal switcher — Handlers and Coaches only. My Blueprint
              is this screen; switching to Studio hands off to the
              professional workspace, which contains no student-facing
              submission forms. */}
          {isAnyPortalEligible && (
            <View style={styles.portalSwitchRow}>
              <PortalSwitcher
                active={portalMode}
                onSwitch={handlePortalSwitch}
                studioLabel={studioLabel}
              />
            </View>
          )}

          {/* A real virtualized FlatList, not a ScrollView re-looping a
              fixed post array — see FEED_PAGE_SIZE/loadMoreFeed above. Wrapped
              in an extra plain View with an explicit flex:1 as a defensive
              measure against a Fabric/New-Architecture initial-layout race
              (documented pattern already used elsewhere in this app — see
              DirectoryScreen's own scrollView style comment). */}
          <View style={styles.mainScroll}>
            {loadingFeed ? (
              <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={{ paddingBottom: insets.bottom + 28 }} scrollEnabled={false}>
                {feedListHeader}
                <PostSkeleton />
                <PostSkeleton />
              </ScrollView>
            ) : (
              <FlatList
                data={feedRenderItems}
                keyExtractor={item => item.key}
                renderItem={renderFeedItem}
                ListHeaderComponent={feedListHeader}
                ListFooterComponent={feedListFooter}
                refreshControl={<RefreshControl refreshing={pulling} onRefresh={onPullRefresh} tintColor={colors.textPrimary} />}
                onEndReached={loadMoreFeed}
                onEndReachedThreshold={0.4}
                contentContainerStyle={{ paddingBottom: insets.bottom + 28 }}
                showsVerticalScrollIndicator={false}
                removeClippedSubviews={Platform.OS !== 'web'}
                initialNumToRender={4}
                maxToRenderPerBatch={3}
                windowSize={5}
                updateCellsBatchingPeriod={80}
              />
            )}
          </View>
        </View>
      </View>

      <EditHomeSheet visible={editOpen} layout={layout} onChange={setLayout} onClose={() => setEditOpen(false)} />
      <SlowLoad loading={loadingFeed} />
      <BlueprintButton navigation={navigation} />
    </View>
  )
}

// ── Styles ───────────────────────────────────────────────────────────────────

