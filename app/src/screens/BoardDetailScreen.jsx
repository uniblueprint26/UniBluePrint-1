/**
 * BoardDetailScreen — the shared browse + post screen for every Campus
 * Connect board. Route params: { boardKey, openPostForm?, openProblemId? }.
 * `openProblemId` (problems board only) opens that problem's solutions
 * thread straight away — used when a notification deep-links to a specific
 * problem_solution instead of just the board.
 *
 * The generic path (fields/filters/card rendering driven entirely by
 * `constants/campusBoards.js`) covers most boards unmodified. A handful of
 * boards need bespoke browse UI beyond a generic card list — those are
 * gated on `board.special` and handled inline below rather than as
 * separate screens, per the brief's "shared pattern... where that doesn't
 * compromise a board's specific needs":
 *   accommodation — static "From Roomy.ie" link-out panel
 *   clubs         — join/leave + member counts + "request a new society"
 *   projects      — "this is an example" sheet on seeded projects
 *   problems      — solutions thread with upvoting
 *   reviews       — aggregate rating header
 *   suggestions   — upvote, sorted most-upvoted first
 *   ads           — mark sold / remove (no auto-expiry)
 *   carpool       — safety-terms gate before posting + a route-shaped card
 *   notes/papers  — Course Connect only: download button + count, no chat
 *
 * `registry` route param ('campus', default, or 'course') selects which
 * board list (campusBoards.js vs courseConnectBoards.js) `boardKey` is
 * looked up in, and switches two Campus-Connect-specific behaviours off for
 * Course Connect: the back-button label/destination, and the "select your
 * campus before posting" gate (Course Connect boards are cross-Ireland and
 * never require a campus on file).
 */
import DragSheet from '../components/ui/DragSheet'
import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import { ActivityIndicator, Alert, KeyboardAvoidingView, Linking, Modal, Platform, ScrollView, Text, TextInput, TouchableOpacity, View } from 'react-native'
import Image from '../components/ui/Img'
import { useSafeAreaInsets } from 'react-native-safe-area-context'
import { AlertCircle, CheckCircle2, Download, ExternalLink, FileText, Flag, Image as ImageIcon, MapPin, MessageSquare, Plus, RotateCcw, Search, Send, ThumbsUp, Trash2, Users, X } from 'lucide-react-native'
import Card from '../components/ui/Card'
import EmptyState from '../components/ui/EmptyState'
import ErrorState from '../components/ui/ErrorState'
import ScreenHeader from '../components/ui/ScreenHeader'
import AppHeader, { PageTitle } from '../components/ui/AppHeader'
import { AccommodationView, EventsView, LostFoundView, RidesView } from '../components/campusConnect/BoardViews'
import { PrimaryButton } from '../components/campusConnect/CampusKit'
import { openRoomy } from './RoomyPartnerScreen'
import { ROOMY } from '../constants/partnerBrands'
import { useBlockedIds } from '../lib/reporting'
import { useReport } from '../components/safety/ReportProvider'
import PostFormModal from '../components/campusConnect/PostFormModal'
import StudyResourcesScreen from './StudyResourcesScreen'
import CampusGateModal from '../components/campusConnect/CampusGateModal'
import { formatCarpoolDays, getBoard, readBoardRows } from '../constants/campusBoards'
import { getCommunityBoard } from '../constants/communityBoards'
import { startersFor } from '../constants/starterPosts'
import StarterPosts from '../components/boards/StarterPosts'
import { getCourseBoard } from '../constants/courseConnectBoards'
import { getMarketplaceBoard } from '../constants/marketplaceBoards'
import { spacing } from '../constants/theme'
import { useTheme } from '../context/ThemeContext'
import { useSafeGoBack } from '../hooks/useSafeGoBack'
import { useAuth } from '../context/AuthContext'
import { supabase } from '../lib/supabase'
import { CARPOOL_TERMS_VERSION, RATING_CATEGORIES, timeAgo } from '../components/boards/boardDetailData'
import { Stars } from '../components/boards/boardDetailParts'
import { boardDetailStyles } from '../components/boards/boardDetailStyles'

export function fileTypeLabel(item) {
  const mime = (item.file_mime || '').toLowerCase()
  const url = (item.file_url || '').toLowerCase()
  if (mime.includes('pdf') || url.endsWith('.pdf')) return 'PDF'
  return 'Image'
}

// Shared Notes and Past Papers are files and links that live in both Campus
// Connect and Course Connect, so they use the Study resources screen.
export default function BoardDetailScreen(props) {
  const p = props.route?.params || {}
  if (p.registry === 'course' && (p.boardKey === 'notes' || p.boardKey === 'papers')) {
    return <StudyResourcesScreen navigation={props.navigation} route={{ ...props.route, params: { ...p, scope: 'course', type: p.boardKey === 'papers' ? 'paper' : 'note' } }} />
  }
  return <BoardDetailInner {...props} />
}

function BoardDetailInner({ navigation, route }) {
  const { colors } = useTheme()
  const styles = boardDetailStyles(colors)
  const { boardKey, openPostForm, openProblemId, registry = 'campus' } = route.params ?? {}
  const foundBoard = registry === 'course' ? getCourseBoard(boardKey)
    : registry === 'marketplace' ? getMarketplaceBoard(boardKey)
    : (getBoard(boardKey) || getCommunityBoard(boardKey))
  // A coming soon board has no table, so it can never open here (an old link or
  // a notification must not reach it). It shows the not found state instead.
  const board = foundBoard && !foundBoard.coming ? foundBoard : null
  const backLabel = registry === 'course' ? 'Course Connect' : registry === 'marketplace' ? 'Marketplace' : 'Campus Connect'
  // Matches backLabel above — the same board this screen is "back" to when
  // there IS history, used as the safe fallback when there isn't (e.g. a
  // notification deep-linking straight to a problem's solutions thread via
  // openProblemId, with no back stack at all).
  const backFallbackRoute = registry === 'course' ? 'CourseConnect' : registry === 'marketplace' ? 'Marketplace' : 'CampusConnect'
  const safeGoBack = useSafeGoBack(navigation, backFallbackRoute)
  const insets = useSafeAreaInsets()
  const { user, profile } = useAuth()
  const { openReport, openBlock } = useReport()
  const blockedIds = useBlockedIds(user?.id)

  const [rows, setRows] = useState([])
  const [loading, setLoading] = useState(true)
  const [loadFailed, setLoadFailed] = useState(false)
  // presetFilter — lets a caller (e.g. Course Connect's "Popular Right Now",
  // which ranks real courses by post count) deep-link straight into a
  // filtered view instead of just naming the board. Same filterValues shape
  // the filter bar itself writes to, just pre-seeded from the route.
  const [filterValues, setFilterValues] = useState(() => route.params?.presetFilter || {})
  const [postOpen, setPostOpen] = useState(false)
  const [gateOpen, setGateOpen] = useState(false)
  const [pendingAction, setPendingAction] = useState(null) // fn to run once campus is set

  // clubs
  const [clubCounts, setClubCounts] = useState({})
  const [clubMine, setClubMine] = useState(new Set())
  const [clubRequestOpen, setClubRequestOpen] = useState(false)

  // suggestions / solutions upvotes
  const [mySuggestionVotes, setMySuggestionVotes] = useState(new Set())
  const [selectedProblem, setSelectedProblem] = useState(null)
  const [solutions, setSolutions] = useState([])
  const [mySolutionVotes, setMySolutionVotes] = useState(new Set())
  const [solutionVoteCounts, setSolutionVoteCounts] = useState({})
  const [solutionDraft, setSolutionDraft] = useState('')
  const [solutionSaving, setSolutionSaving] = useState(false)

  // projects
  const [exampleSheetOpen, setExampleSheetOpen] = useState(false)

  // carpool — safety-terms gate (mirrors the campus gate: block the post
  // form, not the browse view, until accepted)
  const [hasAcceptedCarpoolTerms, setHasAcceptedCarpoolTerms] = useState(null) // null = unknown yet
  const [carpoolTermsOpen, setCarpoolTermsOpen] = useState(false)
  const [carpoolAcceptingTerms, setCarpoolAcceptingTerms] = useState(false)

  // ads
  const [adBusyId, setAdBusyId] = useState(null)

  // notes / papers
  const [downloadBusyId, setDownloadBusyId] = useState(null)

  const load = useCallback(async () => {
    if (!board) return
    setLoading(true)
    setLoadFailed(false)
    try {
      if (board.key === 'clubs') {
        const [{ data: clubs, error: clubsError }, { data: members }] = await Promise.all([
          supabase.from('clubs_societies').select('*').eq('status', 'active').order('created_at', { ascending: false }),
          supabase.from('society_members').select('society_id,user_id'),
        ])
        if (clubsError) throw clubsError
        const counts = {}
        const mine = new Set()
        ;(members || []).forEach(m => {
          counts[m.society_id] = (counts[m.society_id] || 0) + 1
          if (m.user_id === user?.id) mine.add(m.society_id)
        })
        setClubCounts(counts)
        setClubMine(mine)
        setRows(clubs || [])
      } else if (board.key === 'suggestions') {
        const [{ data: suggestions, error: suggestionsError }, { data: votes }] = await Promise.all([
          readBoardRows(supabase, 'campus_suggestions'),
          supabase.from('suggestion_votes').select('suggestion_id,user_id'),
        ])
        if (suggestionsError) throw suggestionsError
        const counts = {}
        const mine = new Set()
        ;(votes || []).forEach(v => {
          counts[v.suggestion_id] = (counts[v.suggestion_id] || 0) + 1
          if (v.user_id === user?.id) mine.add(v.suggestion_id)
        })
        const withCounts = (suggestions || []).map(s => ({ ...s, _upvotes: counts[s.id] || 0 }))
        withCounts.sort((a, b) => (b._upvotes - a._upvotes) || (new Date(b.created_at) - new Date(a.created_at)))
        setMySuggestionVotes(mine)
        setRows(withCounts)
      } else {
        const { data, error } = await readBoardRows(supabase, board.table, board.rowFilter)
        if (error) throw error
        setRows(data || [])
      }
    } catch {
      // Keep any rows already on screen and show the shared failed state with a retry.
      setLoadFailed(true)
    }
    setLoading(false)
  }, [board, user?.id])

  useEffect(() => { load() }, [load])

  useEffect(() => {
    if (board?.special !== 'carpool' || !user?.id) return
    let cancelled = false
    supabase.from('carpool_terms_acceptance').select('id').eq('user_id', user.id).limit(1)
      .then(({ data }) => { if (!cancelled) setHasAcceptedCarpoolTerms((data || []).length > 0) })
    return () => { cancelled = true }
  }, [board?.special, user?.id])

  useEffect(() => {
    if (openPostForm) {
      // Runs once on mount — matches the picker flow ("choose a board, land
      // straight in its post form").
      handlePostPress()
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  // Deep-link from a notification straight into one problem's solutions
  // thread, once its row has loaded. Guarded with a ref so it only fires
  // once — `rows` is replaced (not just appended to) on every load/realtime
  // refresh and would otherwise reopen the thread each time.
  const openedProblemFromNotif = useRef(false)
  useEffect(() => {
    if (openedProblemFromNotif.current || !openProblemId || board?.key !== 'problems' || rows.length === 0) return
    const problem = rows.find(r => r.id === openProblemId)
    if (problem) {
      openedProblemFromNotif.current = true
      openProblem(problem)
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [openProblemId, board?.key, rows])

  // Filters. Declared before the not found return below so the hook order never changes.
  const filteredRows = useMemo(() => {
    return rows.filter(item => !blockedIds.has(item.user_id ?? item.created_by)).filter(item => {
      return (board?.filters || []).every(filter => {
        const fv = filterValues[filter.key]
        if (!fv) return true
        // A filter can bring its own predicate (e.g. Buy & Sell's price-range
        // buckets, which compare a numeric column against a labelled range
        // rather than an equality match) — checked before the generic paths.
        if (filter.matches) return filter.matches(item, fv)
        if (filter.type === 'search') return String(item[filter.key] ?? '').toLowerCase().includes(String(fv).toLowerCase())
        if (filter.key === 'is_ticketed') return fv === 'Ticketed' ? !!item.is_ticketed : !item.is_ticketed
        return item[filter.key] === fv
      })
    })
  }, [rows, filterValues, board?.filters, blockedIds])

  if (!board) {
    return (
      <View style={styles.screen}>
        <ScreenHeader compact variant="cream" onBack={safeGoBack} backLabel="" title="Board" />
        <Text style={styles.notFound}>Board not found.</Text>
      </View>
    )
  }

  const displayName = user?.user_metadata?.full_name || user?.email?.split('@')[0] || 'A student'
  const newLook = registry === 'campus' || registry === 'course'
  const customView = registry === 'campus' && ['events', 'carpool', 'lost-found', 'accommodation'].includes(board.key)

  function hasCampus() {
    const p = profile || {}
    return !!(user?.user_metadata?.institution || p.campus_community || p.institution || p.training_provider || p.trade || p.industry)
  }

  function requireCampus(action) {
    // Course Connect is cross-Ireland and never gates posting on having a
    // campus on file — only Campus Connect boards do.
    if (registry !== 'campus' || hasCampus()) { action(); return }
    setPendingAction(() => action)
    setGateOpen(true)
  }

  function onCampusSelected() {
    setGateOpen(false)
    const action = pendingAction
    setPendingAction(null)
    if (action) action()
  }

  function handlePostPress() {
    requireCampus(() => {
      if (board.special === 'clubs') setClubRequestOpen(true)
      else if (board.special === 'carpool') {
        if (hasAcceptedCarpoolTerms) setPostOpen(true)
        else setCarpoolTermsOpen(true)
      } else setPostOpen(true)
    })
  }

  // ── Carpool ──────────────────────────────────────────────────────────────
  async function acceptCarpoolTerms() {
    if (carpoolAcceptingTerms) return
    setCarpoolAcceptingTerms(true)
    const { error } = await supabase
      .from('carpool_terms_acceptance')
      .insert({ user_id: user.id, version: CARPOOL_TERMS_VERSION })
    setCarpoolAcceptingTerms(false)
    if (error) {
      Alert.alert('Something went wrong', 'Please try again.')
      return
    }
    setHasAcceptedCarpoolTerms(true)
    setCarpoolTermsOpen(false)
    setPostOpen(true)
  }

  function handlePosted(row) {
    setPostOpen(false)
    setRows(prev => [row, ...prev])
  }

  function handleClubRequestPosted() {
    setClubRequestOpen(false)
    Alert.alert('Thanks', 'Your request has been sent. The UniBlueprint team will review it and add the society if it fits.')
  }

  async function removeRow(id) {
    const { error } = await supabase.from(board.table).delete().eq('id', id)
    if (!error) setRows(prev => prev.filter(r => r.id !== id))
  }

  function confirmRemove(item) {
    Alert.alert('Remove this post?', 'This takes it off the board for everyone.', [
      { text: 'Cancel', style: 'cancel' },
      { text: 'Remove', style: 'destructive', onPress: () => removeRow(item.id) },
    ])
  }

  // Report (and block the poster) through the shared sheet.
  function report(item, targetType) {
    openReport({
      contentType: targetType || board.table || board.key,
      contentId: item.id,
      reportedUserId: item.user_id ?? item.created_by ?? null,
      userName: item.poster_name || null,
      noun: 'post',
    })
  }

  function openChat(item, roomName, subtitle) {
    navigation.navigate('ChatRoom', {
      contextType: 'board',
      contextId: `${board.key}-${item.id}`,
      roomName,
      subtitle,
      // Add the original poster as a participant so they actually see/get
      // notified of the chat, instead of a room only the opener ever joins.
      posterId: item.user_id ?? item.created_by ?? null,
      posterName: item.poster_name || null,
    })
  }

  // ── Clubs ────────────────────────────────────────────────────────────────
  async function joinClub(club) {
    requireCampus(async () => {
      const { error } = await supabase.from('society_members').insert({ society_id: club.id, user_id: user.id })
      if (!error) {
        setClubMine(prev => new Set(prev).add(club.id))
        setClubCounts(prev => ({ ...prev, [club.id]: (prev[club.id] || 0) + 1 }))
      }
    })
  }
  async function leaveClub(club) {
    const { error } = await supabase.from('society_members').delete().eq('society_id', club.id).eq('user_id', user.id)
    if (!error) {
      setClubMine(prev => { const next = new Set(prev); next.delete(club.id); return next })
      setClubCounts(prev => ({ ...prev, [club.id]: Math.max(0, (prev[club.id] || 1) - 1) }))
    }
  }

  // ── Suggestions ──────────────────────────────────────────────────────────
  async function toggleSuggestionVote(item) {
    requireCampus(async () => {
      const already = mySuggestionVotes.has(item.id)
      const res = already
        ? await supabase.from('suggestion_votes').delete().eq('suggestion_id', item.id).eq('user_id', user.id)
        : await supabase.from('suggestion_votes').insert({ suggestion_id: item.id, user_id: user.id })
      if (res.error) {
        Alert.alert('Could not save your vote', 'Check your connection and try again.')
        return
      }
      setMySuggestionVotes(prev => {
        const next = new Set(prev)
        already ? next.delete(item.id) : next.add(item.id)
        return next
      })
      setRows(prev => prev
        .map(r => r.id === item.id ? { ...r, _upvotes: r._upvotes + (already ? -1 : 1) } : r)
        .sort((a, b) => (b._upvotes - a._upvotes) || (new Date(b.created_at) - new Date(a.created_at))))
    })
  }

  // ── Problems & Solutions ─────────────────────────────────────────────────
  async function openProblem(problem) {
    setSelectedProblem(problem)
    const [{ data: sols }, { data: votes }] = await Promise.all([
      supabase.from('problem_solutions').select('*').eq('problem_id', problem.id).order('created_at', { ascending: true }),
      supabase.from('solution_votes').select('solution_id,user_id'),
    ])
    const counts = {}
    const mine = new Set()
    ;(votes || []).forEach(v => {
      counts[v.solution_id] = (counts[v.solution_id] || 0) + 1
      if (v.user_id === user?.id) mine.add(v.solution_id)
    })
    setSolutionVoteCounts(counts)
    setMySolutionVotes(mine)
    setSolutions(sols || [])
  }
  async function postSolution() {
    if (!solutionDraft.trim() || solutionSaving) return
    requireCampus(async () => {
      setSolutionSaving(true)
      const { data, error } = await supabase.from('problem_solutions').insert({
        problem_id: selectedProblem.id, user_id: user.id, poster_name: displayName, body: solutionDraft.trim(),
      }).select().single()
      setSolutionSaving(false)
      if (!error) {
        setSolutions(prev => [...prev, data])
        setSolutionDraft('')
      }
    })
  }
  async function toggleSolutionVote(sol) {
    requireCampus(async () => {
      const already = mySolutionVotes.has(sol.id)
      const res = already
        ? await supabase.from('solution_votes').delete().eq('solution_id', sol.id).eq('user_id', user.id)
        : await supabase.from('solution_votes').insert({ solution_id: sol.id, user_id: user.id })
      if (res.error) {
        Alert.alert('Could not save your vote', 'Check your connection and try again.')
        return
      }
      setMySolutionVotes(prev => { const next = new Set(prev); already ? next.delete(sol.id) : next.add(sol.id); return next })
      setSolutionVoteCounts(prev => ({ ...prev, [sol.id]: (prev[sol.id] || 0) + (already ? -1 : 1) }))
    })
  }

  // ── Ads / Marketplace (mark sold-or-equivalent, no auto-expiry) ─────────
  async function setAdStatus(item, status) {
    setAdBusyId(item.id)
    const { error } = await supabase.from(board.table).update({ status }).eq('id', item.id)
    setAdBusyId(null)
    if (!error) setRows(prev => prev.map(r => r.id === item.id ? { ...r, status } : r))
  }

  // ── Notes / Past Papers ──────────────────────────────────────────────────
  async function downloadFile(item) {
    setDownloadBusyId(item.id)
    const rpcName = board.special === 'notes' ? 'increment_shared_note_downloads' : 'increment_past_paper_downloads'
    const rpcArg = board.special === 'notes' ? { note_id: item.id } : { paper_id: item.id }
    await supabase.rpc(rpcName, rpcArg)
    setRows(prev => prev.map(r => r.id === item.id ? { ...r, download_count: (r.download_count || 0) + 1 } : r))
    setDownloadBusyId(null)
    if (Platform.OS === 'web') window.open(item.file_url, '_blank')
    else Linking.openURL(item.file_url)
  }

  const posterLine = item => {
    const anon = item.anonymous
    const who = anon ? 'Anonymous student' : (item.poster_name || 'A student')
    return `${who} · ${timeAgo(item.created_at)}`
  }

  const isOwn = item => (item.user_id != null ? item.user_id === user?.id : item.created_by === user?.id)

  // ── Render helpers ───────────────────────────────────────────────────────

  function renderFilterBar() {
    if (!board.filters?.length) return null
    return (
      <View style={styles.filterBar}>
        {board.filters.map(filter => filter.type === 'search' ? (
          <View key={filter.key} style={styles.filterSearch}>
            <Search size={13} color={colors.muted} />
            <TextInput
              accessibilityLabel={filter.label}
              style={styles.filterSearchInput}
              placeholder={filter.label}
              placeholderTextColor={colors.light}
              value={filterValues[filter.key] || ''}
              onChangeText={v => setFilterValues(prev => ({ ...prev, [filter.key]: v }))}
            />
          </View>
        ) : (
          <ScrollView key={filter.key} horizontal showsHorizontalScrollIndicator={false} style={{ marginBottom: 8 }}>
            <View style={{ flexDirection: 'row', gap: 6 }}>
              <TouchableOpacity accessibilityRole="button"
                style={[styles.filterChip, !filterValues[filter.key] && styles.filterChipActive]}
                onPress={() => setFilterValues(prev => ({ ...prev, [filter.key]: null }))}
              >
                <Text style={[styles.filterChipText, !filterValues[filter.key] && styles.filterChipTextActive]}>All</Text>
              </TouchableOpacity>
              {filter.options.map(opt => {
                const active = filterValues[filter.key] === opt
                return (
                  <TouchableOpacity accessibilityRole="button" accessibilityState={{ selected: !!active }}
                    key={opt}
                    style={[styles.filterChip, active && styles.filterChipActive]}
                    onPress={() => setFilterValues(prev => ({ ...prev, [filter.key]: opt }))}
                  >
                    <Text style={[styles.filterChipText, active && styles.filterChipTextActive]}>{opt}</Text>
                  </TouchableOpacity>
                )
              })}
            </View>
          </ScrollView>
        ))}
      </View>
    )
  }

  function renderGenericActions(item, extra) {
    const own = isOwn(item)
    return (
      <View style={styles.actionsRow}>
        {extra}
        {!own && (
          <TouchableOpacity accessibilityRole="button" style={styles.msgBtn} activeOpacity={0.8} onPress={() => openChat(item, board.cardTitle ? (board.cardTitle(item) || board.title) : board.title, board.title)}>
            <MessageSquare size={12} color={colors.textPrimary} strokeWidth={2} />
            <Text style={styles.msgBtnText}>Message</Text>
          </TouchableOpacity>
        )}
        {!own && (
          <TouchableOpacity style={styles.iconBtn} activeOpacity={0.8} onPress={() => report(item)} accessibilityRole="button" accessibilityLabel="Report post">
            <Flag size={13} color={colors.muted} strokeWidth={2} />
          </TouchableOpacity>
        )}
        {own && (
          <TouchableOpacity accessibilityRole="button" style={styles.msgBtn} activeOpacity={0.8} onPress={() => confirmRemove(item)}>
            <Trash2 size={12} color={colors.textPrimary} strokeWidth={2} />
            <Text style={styles.msgBtnText}>Remove</Text>
          </TouchableOpacity>
        )}
      </View>
    )
  }

  function renderGenericCard(item) {
    const title = board.cardTitle ? board.cardTitle(item) : null
    const meta = board.cardMeta ? board.cardMeta(item) : []
    const body = board.cardBody ? board.cardBody(item) : null
    return (
      <Card key={item.id} style={styles.card}>
        {!!title && <Text style={styles.cardTitle}>{title}</Text>}
        {meta.length > 0 && (
          <View style={styles.metaRow}>
            {meta.map((m, i) => <View key={i} style={styles.metaPill}><Text style={styles.metaPillText}>{m}</Text></View>)}
          </View>
        )}
        {!!body && <Text style={styles.cardBody} numberOfLines={4}>{body}</Text>}
        {!!item.photo_url && <Image accessibilityLabel="Photo with this post" source={{ uri: item.photo_url }} style={styles.cardPhoto} resizeMode="cover" />}
        <Text style={styles.posterLine}>{posterLine(item)}</Text>
        {renderGenericActions(item)}
      </Card>
    )
  }

  // ── Special: Clubs ───────────────────────────────────────────────────────
  function renderClubCard(club) {
    const joined = clubMine.has(club.id)
    const own = isOwn(club)
    return (
      <Card key={club.id} style={styles.card}>
        <Text style={styles.cardTitle}>{club.name}</Text>
        <View style={styles.metaRow}>
          <View style={styles.metaPill}><Text style={styles.metaPillText}>{club.category}</Text></View>
          <View style={styles.metaPill}><Users size={11} color={colors.textPrimary} /><Text style={styles.metaPillText}> {clubCounts[club.id] || 0} member{(clubCounts[club.id] || 0) !== 1 ? 's' : ''}</Text></View>
        </View>
        <Text style={styles.cardBody} numberOfLines={4}>{club.description}</Text>
        {!!club.contact && <Text style={styles.posterLine}>Contact: {club.contact}</Text>}
        <View style={styles.actionsRow}>
          <TouchableOpacity accessibilityRole="button" accessibilityState={{ selected: !!joined }}
            style={[styles.joinBtn, joined && styles.joinBtnActive, { flex: 1 }]}
            activeOpacity={0.8}
            onPress={() => joined ? leaveClub(club) : joinClub(club)}
          >
            <Text style={[styles.joinBtnText, joined && styles.joinBtnTextActive]}>{joined ? 'Joined · Leave' : 'Join / Express Interest'}</Text>
          </TouchableOpacity>
          {!own && (
            <TouchableOpacity style={styles.iconBtn} activeOpacity={0.8} onPress={() => report(club)} accessibilityRole="button" accessibilityLabel="Report club">
              <Flag size={13} color={colors.muted} strokeWidth={2} />
            </TouchableOpacity>
          )}
        </View>
      </Card>
    )
  }

  // ── Special: Projects ────────────────────────────────────────────────────
  function renderProjectCard(p) {
    const own = !p.is_example && isOwn(p)
    return (
      <Card key={p.id} style={styles.card}>
        {!!p.project_type && (
          <View style={styles.metaRow}>
            <View style={styles.metaPill}><Text style={styles.metaPillText}>{p.project_type}</Text></View>
          </View>
        )}
        <Text style={styles.cardTitle}>{p.title}</Text>
        <Text style={styles.cardBody} numberOfLines={4}>{p.description}</Text>
        {p.skills_needed?.length > 0 && (
          <View style={styles.metaRow}>
            {p.skills_needed.map(s => <View key={s} style={styles.metaPill}><Text style={styles.metaPillText}>{s}</Text></View>)}
          </View>
        )}
        <Text style={styles.posterLine}>
          {p.timeline} · {p.collaborators_needed} spot{p.collaborators_needed !== 1 ? 's' : ''} needed
          {!p.is_example && ` · ${posterLine(p)}`}
        </Text>
        <View style={styles.actionsRow}>
          <TouchableOpacity accessibilityRole="button"
            style={[styles.joinBtn, { flex: 1 }]}
            activeOpacity={0.8}
            onPress={() => p.is_example ? setExampleSheetOpen(true) : openChat(p, p.title, 'Project Collaboration')}
          >
            <Text style={styles.joinBtnText}>Join</Text>
          </TouchableOpacity>
          {!p.is_example && !own && (
            <TouchableOpacity style={styles.iconBtn} activeOpacity={0.8} onPress={() => report(p)} accessibilityRole="button" accessibilityLabel="Report project">
              <Flag size={13} color={colors.muted} strokeWidth={2} />
            </TouchableOpacity>
          )}
        </View>
      </Card>
    )
  }

  // ── Special: Carpool ──────────────────────────────────────────────────────
  function renderCarpoolCard(route) {
    const own = isOwn(route)
    return (
      <Card key={route.id} style={styles.card}>
        <View style={styles.routeRow}>
          <View style={styles.routeDot} />
          <Text style={styles.routeFrom}>{route.from_location}</Text>
        </View>
        <View style={[styles.routeRow, { marginTop: 6 }]}>
          <MapPin size={10} color={colors.textPrimary} />
          <Text style={styles.routeTo}>{route.to_location}</Text>
        </View>
        <View style={styles.metaRow}>
          <View style={styles.metaPill}><Text style={styles.metaPillText}>{formatCarpoolDays(route.days)}</Text></View>
          <View style={styles.metaPill}><Text style={styles.metaPillText}>Contribution: {route.contribution}</Text></View>
        </View>
        {!!route.notes && <Text style={styles.cardBody}>{route.notes}</Text>}
        <Text style={styles.posterLine}>
          {posterLine(route)} · Contact: {route.contact_preference}
        </Text>
        <View style={styles.actionsRow}>
          <View style={styles.seatBadge}>
            <Text style={styles.seatBadgeText}>
              {route.departure_time} · {route.seats_available} seat{route.seats_available !== 1 ? 's' : ''} free
            </Text>
          </View>
          {own ? (
            <TouchableOpacity accessibilityRole="button" style={styles.msgBtn} activeOpacity={0.8} onPress={() => confirmRemove(route)}>
              <Trash2 size={12} color={colors.textPrimary} strokeWidth={2} />
              <Text style={styles.msgBtnText}>Remove</Text>
            </TouchableOpacity>
          ) : (
            <>
              <TouchableOpacity accessibilityRole="button"
                style={styles.msgBtn}
                activeOpacity={0.8}
                onPress={() => navigation.navigate('ChatRoom', {
                  contextType: 'carpool',
                  contextId: route.id,
                  roomName: `${route.from_location} → ${route.to_location}`,
                  subtitle: route.departure_time,
                  posterId: route.user_id ?? route.created_by ?? null,
                  posterName: route.poster_name || null,
                })}
              >
                <MessageSquare size={12} color={colors.textPrimary} strokeWidth={2} />
                <Text style={styles.msgBtnText}>Chat</Text>
              </TouchableOpacity>
              <TouchableOpacity style={styles.iconBtn} activeOpacity={0.8} onPress={() => report(route, 'carpool_route')} accessibilityRole="button" accessibilityLabel="Report route">
                <Flag size={13} color={colors.muted} strokeWidth={2} />
              </TouchableOpacity>
            </>
          )}
        </View>
      </Card>
    )
  }

  // ── Special: Problems ────────────────────────────────────────────────────
  function renderProblemCard(item) {
    const own = isOwn(item)
    return (
      <Card key={item.id} style={styles.card}>
        <TouchableOpacity accessibilityRole="button" activeOpacity={0.8} onPress={() => openProblem(item)}>
          <View style={styles.metaRow}><View style={styles.metaPill}><Text style={styles.metaPillText}>{item.category}</Text></View></View>
          <Text style={styles.cardBody} numberOfLines={3}>{item.description}</Text>
        </TouchableOpacity>
        <View style={[styles.metaRow, { marginTop: 10, justifyContent: 'space-between' }]}>
          <Text style={styles.posterLine}>{posterLine(item)}</Text>
          <View style={{ flexDirection: 'row', alignItems: 'center', gap: 10 }}>
            <TouchableOpacity accessibilityRole="button" activeOpacity={0.8} onPress={() => openProblem(item)}>
              <Text style={styles.viewSolutionsText}>View solutions →</Text>
            </TouchableOpacity>
            {!own && (
              <TouchableOpacity style={styles.iconBtn} activeOpacity={0.8} onPress={() => report(item)} accessibilityRole="button" accessibilityLabel="Report post">
                <Flag size={13} color={colors.muted} strokeWidth={2} />
              </TouchableOpacity>
            )}
          </View>
        </View>
      </Card>
    )
  }

  // ── Special: Suggestions ─────────────────────────────────────────────────
  function renderSuggestionCard(item) {
    const voted = mySuggestionVotes.has(item.id)
    const own = isOwn(item)
    return (
      <Card key={item.id} style={[styles.card, { flexDirection: 'row', gap: 12 }]}>
        <TouchableOpacity accessibilityRole="button" accessibilityState={{ selected: !!voted }} style={[styles.voteCol, voted && styles.voteColActive]} activeOpacity={0.8} onPress={() => toggleSuggestionVote(item)}>
          <ThumbsUp size={16} color={voted ? colors.accentFg : colors.textPrimary} fill={voted ? colors.accentFg : 'transparent'} />
          <Text style={[styles.voteCount, voted && { color: colors.accentFg }]}>{item._upvotes}</Text>
        </TouchableOpacity>
        <View style={{ flex: 1 }}>
          <Text style={styles.cardTitle}>{item.title}</Text>
          <View style={styles.metaRow}><View style={styles.metaPill}><Text style={styles.metaPillText}>{item.category}</Text></View></View>
          <Text style={styles.cardBody} numberOfLines={3}>{item.description}</Text>
          <View style={[styles.metaRow, { justifyContent: 'space-between' }]}>
            <Text style={styles.posterLine}>{posterLine(item)}</Text>
            {!own && (
              <TouchableOpacity style={styles.iconBtn} activeOpacity={0.8} onPress={() => report(item)} accessibilityRole="button" accessibilityLabel="Report suggestion">
                <Flag size={13} color={colors.muted} strokeWidth={2} />
              </TouchableOpacity>
            )}
          </View>
        </View>
      </Card>
    )
  }

  // ── Special: Reviews ─────────────────────────────────────────────────────
  function renderReviewCard(r) {
    const own = isOwn(r)
    return (
      <Card key={r.id} style={styles.card}>
        <View style={styles.metaRow}>
          <Stars value={r.overall_rating} size={15} />
          {!!r.institution && <View style={styles.metaPill}><Text style={styles.metaPillText}>{r.institution}</Text></View>}
        </View>
        <Text style={styles.cardBody}>{r.review_text}</Text>
        <View style={styles.ratingGrid}>
          {RATING_CATEGORIES.slice(1).map(([key, label]) => (
            <View key={key} style={styles.ratingGridItem}>
              <Text style={styles.ratingGridLabel}>{label}</Text>
              <Stars value={r[key]} size={10} />
            </View>
          ))}
        </View>
        <View style={[styles.metaRow, { justifyContent: 'space-between' }]}>
          <Text style={styles.posterLine}>{posterLine(r)}</Text>
          {!own && (
            <TouchableOpacity style={styles.iconBtn} activeOpacity={0.8} onPress={() => report(r)} accessibilityRole="button" accessibilityLabel="Report review">
              <Flag size={13} color={colors.muted} strokeWidth={2} />
            </TouchableOpacity>
          )}
        </View>
      </Card>
    )
  }

  // ── Special: Ads ─────────────────────────────────────────────────────────
  function renderAdCard(item) {
    const own = isOwn(item)
    const sold = item.status === 'sold'
    return (
      <Card key={item.id} style={[styles.card, sold && { opacity: 0.6 }]}>
        <View style={styles.metaRow}>
          <View style={styles.metaPill}><Text style={styles.metaPillText}>{item.ad_type}</Text></View>
          {sold && <View style={[styles.metaPill, { backgroundColor: colors.accentBg }]}><Text style={[styles.metaPillText, { color: colors.accentFg }]}>SOLD</Text></View>}
        </View>
        <Text style={styles.cardTitle}>{item.title}</Text>
        {item.price != null && <Text style={styles.priceText}>€{item.price}</Text>}
        <Text style={styles.cardBody} numberOfLines={4}>{item.description}</Text>
        {!!item.photo_url && <Image accessibilityLabel="Photo with this post" source={{ uri: item.photo_url }} style={styles.cardPhoto} resizeMode="cover" />}
        <Text style={styles.posterLine}>{posterLine(item)}</Text>
        {renderGenericActions(item, own && (
          <TouchableOpacity accessibilityRole="button"
            style={styles.msgBtn}
            activeOpacity={0.8}
            disabled={adBusyId === item.id}
            onPress={() => setAdStatus(item, sold ? 'active' : 'sold')}
          >
            {sold ? <RotateCcw size={12} color={colors.textPrimary} strokeWidth={2} /> : <CheckCircle2 size={12} color={colors.textPrimary} strokeWidth={2} />}
            <Text style={styles.msgBtnText}>{sold ? 'Mark active' : 'Mark sold'}</Text>
          </TouchableOpacity>
        ))}
      </Card>
    )
  }

  // ── Special: Marketplace (Skills / Buy & Sell) ───────────────────────────
  // No auto-expiry — the poster marks their own listing sold/filled or
  // reopens it, same "mark sold" convention as Campus Connect's Student Ads.
  function renderMarketplaceCard(item) {
    const own = isOwn(item)
    const soldStatus = board.soldStatus || 'sold'
    const sold = item.status === soldStatus
    return (
      <Card key={item.id} style={[styles.card, sold && { opacity: 0.6 }]}>
        <View style={styles.metaRow}>
          <View style={styles.metaPill}><Text style={styles.metaPillText}>{item.listing_type}</Text></View>
          <View style={styles.metaPill}><Text style={styles.metaPillText}>{item.category}</Text></View>
          {sold && <View style={[styles.metaPill, { backgroundColor: colors.accentBg }]}><Text style={[styles.metaPillText, { color: colors.accentFg }]}>{soldStatus.toUpperCase()}</Text></View>}
        </View>
        <Text style={styles.cardTitle}>{item.title}</Text>
        {item.price != null && <Text style={styles.priceText}>€{item.price}</Text>}
        {item.rate_amount != null && <Text style={styles.priceText}>€{item.rate_amount} · {item.rate_type}</Text>}
        {item.rate_amount == null && item.rate_type && <Text style={styles.posterLine}>{item.rate_type}</Text>}
        {!!item.condition && <Text style={styles.posterLine}>Condition: {item.condition}</Text>}
        <Text style={styles.cardBody} numberOfLines={4}>{item.description}</Text>
        {!!item.photo_url && <Image accessibilityLabel="Photo with this post" source={{ uri: item.photo_url }} style={styles.cardPhoto} resizeMode="cover" />}
        <Text style={styles.posterLine}>{posterLine(item)}</Text>
        {renderGenericActions(item, own && (
          <TouchableOpacity accessibilityRole="button"
            style={styles.msgBtn}
            activeOpacity={0.8}
            disabled={adBusyId === item.id}
            onPress={() => setAdStatus(item, sold ? 'active' : soldStatus)}
          >
            {sold ? <RotateCcw size={12} color={colors.textPrimary} strokeWidth={2} /> : <CheckCircle2 size={12} color={colors.textPrimary} strokeWidth={2} />}
            <Text style={styles.msgBtnText}>{sold ? (board.activeLabel || 'Mark active') : (board.soldLabel || 'Mark sold')}</Text>
          </TouchableOpacity>
        ))}
      </Card>
    )
  }

  // ── Special: Shared Notes / Past Papers ──────────────────────────────────
  function renderFileCard(item) {
    const own = isOwn(item)
    const isPdf = fileTypeLabel(item) === 'PDF'
    return (
      <Card key={item.id} style={styles.card}>
        <View style={styles.metaRow}>
          <View style={styles.metaPill}>
            {isPdf ? <FileText size={11} color={colors.textPrimary} /> : <ImageIcon size={11} color={colors.textPrimary} />}
            <Text style={styles.metaPillText}> {fileTypeLabel(item)}</Text>
          </View>
          {!!item.institution && <View style={styles.metaPill}><Text style={styles.metaPillText}>{item.institution}</Text></View>}
        </View>
        <Text style={styles.cardTitle}>{board.cardTitle(item)}</Text>
        <View style={styles.metaRow}>
          {(board.cardMeta ? board.cardMeta(item) : []).map((m, i) => <View key={i} style={styles.metaPill}><Text style={styles.metaPillText}>{m}</Text></View>)}
        </View>
        <View style={[styles.metaRow, { justifyContent: 'space-between' }]}>
          <Text style={styles.posterLine}>{posterLine(item)} · {item.download_count || 0} download{(item.download_count || 0) !== 1 ? 's' : ''}</Text>
        </View>
        <View style={styles.actionsRow}>
          <TouchableOpacity accessibilityRole="button" style={styles.joinBtn} activeOpacity={0.8} disabled={downloadBusyId === item.id} onPress={() => downloadFile(item)}>
            <View style={{ flexDirection: 'row', alignItems: 'center', gap: 6, justifyContent: 'center' }}>
              <Download size={13} color={colors.accentFg} strokeWidth={2} />
              <Text style={styles.joinBtnText}>Download</Text>
            </View>
          </TouchableOpacity>
        </View>
        <View style={styles.actionsRow}>
          {own ? (
            <TouchableOpacity accessibilityRole="button" style={styles.msgBtn} activeOpacity={0.8} onPress={() => confirmRemove(item)}>
              <Trash2 size={12} color={colors.textPrimary} strokeWidth={2} />
              <Text style={styles.msgBtnText}>Remove</Text>
            </TouchableOpacity>
          ) : (
            <TouchableOpacity style={styles.iconBtn} activeOpacity={0.8} onPress={() => report(item)} accessibilityRole="button" accessibilityLabel="Report file">
              <Flag size={13} color={colors.muted} strokeWidth={2} />
            </TouchableOpacity>
          )}
        </View>
      </Card>
    )
  }

  // ── Special: Accommodation card (adds post_type + rent + Roomy context) ──
  function renderAccommodationCard(item) {
    return renderGenericCard(item)
  }

  function renderCard(item) {
    if (board.special === 'clubs') return renderClubCard(item)
    if (board.special === 'projects') return renderProjectCard(item)
    if (board.special === 'problems') return renderProblemCard(item)
    if (board.special === 'suggestions') return renderSuggestionCard(item)
    if (board.special === 'reviews') return renderReviewCard(item)
    if (board.special === 'ads') return renderAdCard(item)
    if (board.special === 'carpool') return renderCarpoolCard(item)
    if (board.special === 'marketplace') return renderMarketplaceCard(item)
    if (board.special === 'accommodation') return renderAccommodationCard(item)
    if (board.special === 'notes' || board.special === 'papers') return renderFileCard(item)
    return renderGenericCard(item)
  }

  // ── Reviews aggregate header ─────────────────────────────────────────────
  function renderReviewsAggregate() {
    if (rows.length === 0) return null
    return (
      <Card style={[styles.card, { marginBottom: spacing.md }]}>
        <Text style={styles.aggregateTitle}>Average ratings from {rows.length} review{rows.length !== 1 ? 's' : ''}</Text>
        <View style={styles.ratingGrid}>
          {RATING_CATEGORIES.map(([key, label]) => {
            const avg = rows.reduce((sum, r) => sum + (r[key] || 0), 0) / rows.length
            return (
              <View key={key} style={styles.ratingGridItem}>
                <Text style={styles.ratingGridLabel}>{label}</Text>
                <View style={{ flexDirection: 'row', alignItems: 'center', gap: 4 }}>
                  <Stars value={avg} size={11} />
                  <Text style={styles.ratingGridValue}>{avg.toFixed(1)}</Text>
                </View>
              </View>
            )
          })}
        </View>
      </Card>
    )
  }

  // New look (Campus Connect and Course Connect): the app header, a serif title
  // and a floating post button. Boards with their own view show it instead of
  // the generic card list.
  function renderCustomView() {
    const common = {
      rows: filteredRows,
      user,
      onPost: handlePostPress,
      onReport: report,
      onBlock: item => openBlock({ contentType: board.table, contentId: item.id, reportedUserId: item.user_id ?? item.created_by, userName: item.poster_name || 'this member' }),
      onRemove: confirmRemove,
      onChat: (item, roomName, subtitle) => openChat(item, roomName, subtitle),
    }
    if (board.key === 'events') return <EventsView {...common} />
    if (board.key === 'carpool') return <RidesView {...common} />
    if (board.key === 'lost-found') return <LostFoundView {...common} />
    if (board.key === 'accommodation') return <AccommodationView {...common} onRoomy={openRoomy} onRoomyPage={() => navigation.navigate('RoomyPartner')} />
    return null
  }

  // ── Roomy.ie panel (Accommodation only) ──────────────────────────────────
  function renderRoomyPanel() {
    const listings = [
      { title: 'Verified student rooms', sub: 'Roomy.ie lists vetted rooms and houseshares across every Irish college town.' },
      { title: 'Landlord-verified listings', sub: 'Every listing on Roomy.ie is checked before it goes live.' },
    ]
    return (
      <View style={styles.roomyPanel}>
        <Text style={styles.roomyLabel}>FROM ROOMY.IE</Text>
        <Text style={styles.roomySub}>An external accommodation partner, browse their live listings without leaving your campus board search.</Text>
        <View style={{ gap: 10, marginTop: 12 }}>
          {listings.map(l => (
            <View key={l.title} style={styles.roomyCard}>
              <View style={{ flex: 1 }}>
                <Text style={styles.roomyCardTitle}>{l.title}</Text>
                <Text style={styles.roomyCardSub}>{l.sub}</Text>
              </View>
              <TouchableOpacity accessibilityRole="button" style={styles.roomyBtn} activeOpacity={0.8} onPress={() => Linking.openURL('https://www.roomy.ie')}>
                <Text style={styles.roomyBtnText}>View on Roomy.ie</Text>
                <ExternalLink size={12} color={colors.textPrimary} strokeWidth={2.2} />
              </TouchableOpacity>
            </View>
          ))}
        </View>
      </View>
    )
  }

  return (
    <KeyboardAvoidingView
      style={styles.screen}
      behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
      keyboardVerticalOffset={Platform.OS === 'ios' ? 0 : 24}
    >
      {newLook && <AppHeader navigation={navigation} showBack />}
      <ScrollView style={{ flex: 1 }} contentContainerStyle={{ paddingBottom: insets.bottom + 120 }} keyboardShouldPersistTaps="handled">
        {newLook ? (
          <PageTitle title={board.title} subtitle={board.tagline} />
        ) : (
          <ScreenHeader
            variant="navy"
            onBack={safeGoBack}
            backLabel={backLabel}
            icon={board.Icon
              ? <board.Icon size={28} color={colors.chromeFg} strokeWidth={1.8} />
              : <Text style={styles.heroIcon}>{board.icon}</Text>}
            title={board.title}
            subtitle={board.tagline}
            style={styles.heroBlock}
            titleStyle={styles.heroTitle}
          />
        )}

        <View style={styles.content}>
          {customView && (loading
            ? <ActivityIndicator size="small" color={colors.textPrimary} style={{ marginTop: spacing.xl }} />
            : loadFailed && rows.length === 0
              ? <ErrorState title="Could not load this board" body="Check your connection and try again." onRetry={load} />
              : renderCustomView())}
          {!customView && board.special === 'accommodation' && renderRoomyPanel()}
          {!customView && board.special === 'carpool' && (
            <View style={styles.safetyBanner}>
              <AlertCircle size={15} color={colors.warningText} />
              <Text style={styles.safetyBannerText}>
                Always meet in a public place first. Share your plans with someone you trust.
              </Text>
            </View>
          )}

          {!!(route.params?.note || board.note) && (
            <View style={styles.safetyBanner} accessibilityRole="text">
              <AlertCircle size={15} color={colors.warningText} />
              <Text style={styles.safetyBannerText}>{route.params?.note || board.note}</Text>
            </View>
          )}

          {!customView && renderFilterBar()}

          {!customView && (
            <TouchableOpacity accessibilityRole="button" style={styles.postBtn} activeOpacity={0.8} onPress={handlePostPress}>
              <Plus size={15} color={colors.accentFg} />
              <Text style={styles.postBtnText}>{board.postCta}</Text>
            </TouchableOpacity>
          )}

          {!customView && board.special === 'reviews' && renderReviewsAggregate()}

          {customView ? null : loading ? (
            <ActivityIndicator size="small" color={colors.textPrimary} style={{ marginTop: spacing.xl }} />
          ) : loadFailed && rows.length === 0 ? (
            <ErrorState title="Could not load this board" body="Check your connection and try again." onRetry={load} />
          ) : filteredRows.length === 0 ? (
            <EmptyState
              icon={board.Icon || MessageSquare}
              title="Nothing here yet"
              subtitle={rows.length > 0 ? 'Nothing matches those filters. Try changing them.' : 'Be the first to post, and it will show here for everyone on this board.'}
              {...(rows.length === 0 && board.postCta ? { ctaLabel: board.postCta, onCtaPress: handlePostPress } : {})}
              style={{ paddingTop: 24 }}
            />
          ) : (
            <View style={{ gap: 10, marginTop: spacing.md }}>
              {filteredRows.map(renderCard)}
            </View>
          )}
          {!customView && !loading && !loadFailed && filteredRows.length < 4 && (
            <StarterPosts posts={startersFor(board, route.params)} />
          )}
        </View>
      </ScrollView>

      {newLook && !loading && (
        <View style={[styles.fabWrap, { paddingBottom: insets.bottom + 12 }]} pointerEvents="box-none">
          <PrimaryButton label={board.postCta} Icon={Plus} onPress={handlePostPress} style={{ marginTop: 0 }} />
        </View>
      )}

      <PostFormModal
        visible={postOpen}
        onClose={() => setPostOpen(false)}
        board={board}
        onPosted={handlePosted}
        initialValues={route.params?.presetValues}
        extraValues={(board.captureInstitution || board.fixedValues)
          ? {
              ...(board.fixedValues || {}),
              ...(board.captureInstitution ? { institution: user?.user_metadata?.institution_short || user?.user_metadata?.institution || null } : {}),
            }
          : undefined}
      />

      {/* Clubs: request a new society, shares PostFormModal with a different target table/column */}
      <PostFormModal
        visible={clubRequestOpen}
        onClose={() => setClubRequestOpen(false)}
        board={board}
        titleOverride="Request a New Society"
        tableOverride="clubs_societies"
        extraValues={{ status: 'requested' }}
        userIdField="created_by"
        includePosterName={false}
        onPosted={handleClubRequestPosted}
      />

      <CampusGateModal visible={gateOpen} onClose={() => setGateOpen(false)} onSelected={onCampusSelected} />

      {/* Carpool: safety-terms gate, shown before the post form the first time */}
      <Modal visible={carpoolTermsOpen} transparent animationType="slide" onRequestClose={() => setCarpoolTermsOpen(false)}>
        <View style={styles.termsBackdrop}>
          <DragSheet onClose={() => setCarpoolTermsOpen(false)} style={styles.termsSheet}>
            <View style={styles.termsHeaderRow}>
              <Text style={styles.termsTitle}>Carpool Safety Terms</Text>
              <TouchableOpacity
                onPress={() => setCarpoolTermsOpen(false)}
                activeOpacity={0.7}
                hitSlop={{ top: 14, bottom: 14, left: 14, right: 14 }}
                accessibilityRole="button"
                accessibilityLabel="Close"
              >
                <X size={18} color={colors.muted} />
              </TouchableOpacity>
            </View>
            <ScrollView style={{ maxHeight: 260 }} showsVerticalScrollIndicator={false}>
              <Text style={styles.termsBody}>
                UniBlueprint connects students who want to share a route. It does not vet drivers,
                passengers, or vehicles, and does not guarantee anyone's identity or safety.{'\n\n'}
                By posting or contacting a route, you agree to:{'\n'}
                • Verify who you're travelling with before you get in a car, through your campus
                student services or your own judgement.{'\n'}
                • Share your trip details (who, when, route) with someone you trust before travelling.{'\n'}
                • Meet in a public place for a first trip where possible.{'\n'}
                • Report anything that feels wrong using the report option on a post.{'\n\n'}
                UniBlueprint is not responsible for arrangements made between students through this
                feature.
              </Text>
            </ScrollView>
            <TouchableOpacity accessibilityRole="button"
              style={[styles.termsAcceptBtn, carpoolAcceptingTerms && { opacity: 0.7 }]}
              activeOpacity={0.8}
              onPress={acceptCarpoolTerms}
              disabled={carpoolAcceptingTerms}
            >
              <Text style={styles.termsAcceptBtnText}>{carpoolAcceptingTerms ? 'Saving…' : 'Accept & Continue'}</Text>
            </TouchableOpacity>
          </DragSheet>
        </View>
      </Modal>

      {/* Projects: "this is an example" confirmation sheet */}
      <Modal visible={exampleSheetOpen} transparent animationType="fade" onRequestClose={() => setExampleSheetOpen(false)}>
        <View style={styles.exampleBackdrop}>
          <View style={styles.exampleSheet}>
            <AlertCircle size={22} color={colors.textPrimary} />
            <Text style={styles.exampleTitle}>This is an example project</Text>
            <Text style={styles.exampleBody}>
              It's shown to illustrate what Project Collaboration looks like. There's no real team to join yet, real
              student-posted projects will appear here and above this example set as soon as they're posted.
            </Text>
            <TouchableOpacity accessibilityRole="button" style={styles.exampleBtn} activeOpacity={0.8} onPress={() => setExampleSheetOpen(false)}>
              <Text style={styles.exampleBtnText}>Got it</Text>
            </TouchableOpacity>
          </View>
        </View>
      </Modal>

      {/* Problems: solutions thread */}
      <Modal visible={!!selectedProblem} animationType="slide" onRequestClose={() => setSelectedProblem(null)}>
        <KeyboardAvoidingView
          style={[styles.screen, { paddingTop: insets.top }]}
          behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
          keyboardVerticalOffset={Platform.OS === 'ios' ? 0 : 24}
        >
          <ScreenHeader
            compact
            topInset={false}
            variant="cream"
            onBack={() => setSelectedProblem(null)}
            backLabel=""
            title="Problem & Solutions"
            titleStyle={styles.threadHeaderTitle}
            style={styles.threadHeader}
          />
          {!!selectedProblem && (
            <ScrollView style={{ flex: 1 }} contentContainerStyle={{ padding: spacing.md, paddingBottom: 140 }} keyboardShouldPersistTaps="handled">
              <View style={styles.metaRow}><View style={styles.metaPill}><Text style={styles.metaPillText}>{selectedProblem.category}</Text></View></View>
              <Text style={[styles.cardBody, { fontSize: 15, marginTop: 8 }]}>{selectedProblem.description}</Text>
              <Text style={styles.posterLine}>{posterLine(selectedProblem)}</Text>

              <Text style={styles.solutionsHeading}>{solutions.length} solution{solutions.length !== 1 ? 's' : ''}</Text>
              <View style={{ gap: 10 }}>
                {solutions.map(sol => {
                  const voted = mySolutionVotes.has(sol.id)
                  const ownSolution = sol.user_id === user?.id
                  return (
                    <Card key={sol.id} style={[styles.card, { flexDirection: 'row', gap: 12, padding: 14 }]}>
                      <TouchableOpacity accessibilityRole="button" accessibilityState={{ selected: !!voted }} style={[styles.voteCol, voted && styles.voteColActive]} activeOpacity={0.8} onPress={() => toggleSolutionVote(sol)}>
                        <ThumbsUp size={14} color={voted ? colors.accentFg : colors.textPrimary} fill={voted ? colors.accentFg : 'transparent'} />
                        <Text style={[styles.voteCount, voted && { color: colors.accentFg }]}>{solutionVoteCounts[sol.id] || 0}</Text>
                      </TouchableOpacity>
                      <View style={{ flex: 1 }}>
                        <Text style={styles.cardBody}>{sol.body}</Text>
                        <View style={[styles.metaRow, { justifyContent: 'space-between' }]}>
                          <Text style={styles.posterLine}>{posterLine(sol)}</Text>
                          {!ownSolution && (
                            <TouchableOpacity style={styles.iconBtn} activeOpacity={0.8} onPress={() => report(sol, 'problem_solutions')} accessibilityRole="button" accessibilityLabel="Report solution">
                              <Flag size={13} color={colors.muted} strokeWidth={2} />
                            </TouchableOpacity>
                          )}
                        </View>
                      </View>
                    </Card>
                  )
                })}
                {solutions.length === 0 && <Text style={styles.emptyText}>No solutions yet, share what worked for you.</Text>}
              </View>
            </ScrollView>
          )}
          <View style={[styles.solutionInputRow, { paddingBottom: insets.bottom + 10 }]}>
            <TextInput
              accessibilityLabel="Share a solution"
              style={styles.solutionInput}
              placeholder="Share a solution…"
              placeholderTextColor={colors.light}
              value={solutionDraft}
              onChangeText={setSolutionDraft}
              multiline
            />
            <TouchableOpacity style={styles.solutionSendBtn} activeOpacity={0.8} onPress={postSolution} disabled={solutionSaving} accessibilityRole="button" accessibilityLabel="Post solution">
              <Send size={16} color={colors.accentFg} />
            </TouchableOpacity>
          </View>
        </KeyboardAvoidingView>
      </Modal>
    </KeyboardAvoidingView>
  )
}

