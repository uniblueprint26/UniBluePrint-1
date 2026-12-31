import { useCallback, useState } from 'react'
import { View, Text, FlatList, StyleSheet, Share, ScrollView, TouchableOpacity, Alert, Modal, TextInput } from 'react-native'
import { useFocusEffect } from '@react-navigation/native'
import { Bookmark, WifiOff } from 'lucide-react-native'
import EmptyState from '../components/ui/EmptyState'
import { showChoices } from '../components/ui/ChoiceSheet'
import AppHeader, { PageTitle } from '../components/ui/AppHeader'
import { fonts, spacing } from '../constants/theme'
import { useTheme } from '../context/ThemeContext'
import { useAuth } from '../context/AuthContext'
import { useSafeGoBack } from '../hooks/useSafeGoBack'
import { FeedPostCard } from '../components/feed/FeedKit'
import {
  fetchSavedPostsWithData, fetchMyReactions, setReaction, clearReaction, unsavePost,
  fetchCollections, createCollection, deleteCollection, moveSavedPost,
} from '../lib/feed'
import Loader from '../components/ui/Loader'

// Saved Posts — a private list of every post the signed-in user has
// bookmarked (feed_saved_posts, own-rows-only RLS — see
// supabase/migrations/20261108100000_feed_comments_and_saves.sql). Reuses
// FeedPostCard as-is (same reaction pill, comment/share/save row) so a post
// looks and behaves identically here as it does on Home — unsaving from here
// simply removes it from this list.

export default function SavedPostsScreen({ navigation }) {
  const { colors } = useTheme()
  const styles = __gs_styles(colors)
  const safeGoBack = useSafeGoBack(navigation)
  const { user } = useAuth()

  const [posts, setPosts] = useState([])
  const [myReactions, setMyReactions] = useState({})
  const [loading, setLoading] = useState(true)
  // A failed load must not look like "No saved posts yet".
  const [failed, setFailed] = useState(false)
  const [collections, setCollections] = useState([])
  const [active, setActive] = useState('all') // 'all' | 'none' (not in a folder) | a collection id

  const load = useCallback(() => {
    if (!user?.id) { setLoading(false); return }
    let cancelled = false
    setLoading(true)
    setFailed(false)
    fetchCollections(user.id).then(c => { if (!cancelled) setCollections(c) }).catch(() => {})
    fetchSavedPostsWithData(user.id)
      .then(async rows => {
        if (cancelled) return
        setPosts(rows)
        const reactions = await fetchMyReactions(rows.map(p => p.id), user.id)
        if (!cancelled) setMyReactions(reactions)
      })
      .catch(() => { if (!cancelled) setFailed(true) })
      .finally(() => { if (!cancelled) setLoading(false) })
    return () => { cancelled = true }
  }, [user?.id])

  // Refetch every time this screen regains focus, so a post unsaved from
  // Home (or saved there for the first time) is reflected here immediately.
  useFocusEffect(useCallback(() => { return load() }, [load]))

  async function handleReact(postId, moodId) {
    if (!user?.id) return
    const prev = myReactions[postId] || null
    setMyReactions(r => ({ ...r, [postId]: moodId }))
    const delta = (moodId ? 1 : 0) - (prev ? 1 : 0)
    if (delta !== 0) {
      setPosts(list => list.map(p => p.id === postId ? { ...p, reaction_count: Math.max(0, p.reaction_count + delta) } : p))
    }
    try {
      if (moodId) await setReaction(postId, user.id, moodId)
      else await clearReaction(postId, user.id)
    } catch {
      setMyReactions(r => ({ ...r, [postId]: prev }))
      if (delta !== 0) {
        setPosts(list => list.map(p => p.id === postId ? { ...p, reaction_count: Math.max(0, p.reaction_count - delta) } : p))
      }
    }
  }

  function handleComment(post) {
    navigation.navigate('CommentThread', { postId: post.id })
  }

  async function handleShare(post) {
    try {
      const text = post.body || 'Check this out on UniBlueprint'
      await Share.share({ message: `${text}\n\nShared from UniBlueprint` })
    } catch { /* cancelled or unavailable, nothing to recover from */ }
  }

  // Unsaving here removes the card from the list outright — there's no
  // "unsaved but still visible" state on a screen whose whole point is
  // "posts I've saved".
  async function handleToggleSave(postId) {
    if (!user?.id) return
    setPosts(list => list.filter(p => p.id !== postId))
    try { await unsavePost(postId, user.id) } catch { load() }
  }

  const visible = active === 'all' ? posts : active === 'none' ? posts.filter(p => !p._collectionId) : posts.filter(p => p._collectionId === active)

  const [naming, setNaming] = useState(false)
  const [folderName, setFolderName] = useState('')
  async function saveFolder() {
    const n = folderName.trim()
    if (!n || !user?.id) return
    try { const c = await createCollection(user.id, n); setCollections(list => [...list, c]); setActive(c.id); setNaming(false); setFolderName('') } catch { Alert.alert('Could not make that folder', 'You may already have one with that name.') }
  }
  const newFolder = () => { setFolderName(''); setNaming(true) }

  function folderMenu(post) {
    const move = async id => {
      setPosts(list => list.map(p => p.id === post.id ? { ...p, _collectionId: id } : p))
      try { await moveSavedPost(user.id, post.id, id) } catch { load() }
    }
    showChoices('Move to a folder', [
      ...collections.map(c => ({ text: c.name, onPress: () => move(c.id) })),
      ...(post._collectionId ? [{ text: 'Back to All saved', onPress: () => move(null) }] : []),
    ])
  }

  function folderOptions(c) {
    Alert.alert(c.name, undefined, [
      { text: 'Delete folder', style: 'destructive', onPress: async () => {
        try { await deleteCollection(c.id); setCollections(list => list.filter(x => x.id !== c.id)); setPosts(list => list.map(p => p._collectionId === c.id ? { ...p, _collectionId: null } : p)); if (active === c.id) setActive('all') } catch { Alert.alert('Could not delete that folder', 'Please try again.') }
      } },
      { text: 'Cancel', style: 'cancel' },
    ])
  }

  return (
    <View style={[styles.screen, { backgroundColor: colors.background }]}>
      <AppHeader navigation={navigation} showBack />
      <PageTitle title="Saved posts" />

      {loading ? (
        <View style={styles.centerWrap}>
          <Loader />
        </View>
      ) : (
        <>
        <View>
          <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.chipRow}>
            {[{ id: 'all', name: 'All saved' }, ...collections, ...(collections.length ? [{ id: 'none', name: 'No folder' }] : [])].map(c => {
              const on = active === c.id
              return (
                <TouchableOpacity key={c.id} onPress={() => setActive(c.id)} onLongPress={c.id !== 'all' && c.id !== 'none' ? () => folderOptions(c) : undefined} accessibilityRole="button" accessibilityState={{ selected: on }}
                  style={[styles.chip, { borderColor: colors.border, backgroundColor: on ? colors.accentBg : colors.surface }]}>
                  <Text style={[styles.chipText, { color: on ? colors.accentFg : colors.textPrimary }]}>{c.name}</Text>
                </TouchableOpacity>
              )
            })}
            <TouchableOpacity onPress={newFolder} accessibilityRole="button" accessibilityLabel="New folder" style={[styles.chip, { borderColor: colors.border, backgroundColor: colors.surface }]}>
              <Text style={[styles.chipText, { color: colors.textPrimary }]}>+ New folder</Text>
            </TouchableOpacity>
          </ScrollView>
        </View>
        <FlatList
          data={visible}
          keyExtractor={p => p.id}
          renderItem={({ item }) => (
            <View>
            <FeedPostCard
              post={item}
              myMood={myReactions[item.id] || null}
              onReact={handleReact}
              commentCount={item.comment_count || 0}
              saved
              onComment={() => handleComment(item)}
              onShare={() => handleShare(item)}
              onToggleSave={handleToggleSave}
            />
            <TouchableOpacity onPress={() => folderMenu(item)} accessibilityRole="button" style={styles.folderBtn}>
              <Text style={[styles.folderBtnText, { color: colors.textSecondary }]}>
                {item._collectionId ? `In ${(collections.find(c => c._id === item._collectionId || c.id === item._collectionId) || {}).name || 'a folder'}. Move` : 'Add to a folder'}
              </Text>
            </TouchableOpacity>
            </View>
          )}
          ListEmptyComponent={failed ? (
            <EmptyState
              icon={WifiOff}
              title="Could not load your saved posts"
              subtitle="Check your connection and try again."
              ctaLabel="Try again"
              onCtaPress={() => load()}
            />
          ) : (
            <View style={styles.emptyWrap}>
              <Bookmark size={28} color={colors.light} strokeWidth={1.5} />
              <Text style={styles.emptyTitle}>No saved posts yet</Text>
              <Text style={styles.emptyText}>
                Tap the bookmark icon on any post in your feed to save it here.
              </Text>
            </View>
          )}
          contentContainerStyle={{ paddingTop: 14, paddingBottom: 28 }}
          showsVerticalScrollIndicator={false}
        />
        </>
      )}
      <Modal visible={naming} transparent animationType="fade" onRequestClose={() => setNaming(false)}>
        <View style={styles.modalScrim}>
          <View style={[styles.modalCard, { backgroundColor: colors.surface, borderColor: colors.border }]}>
            <Text style={[styles.emptyTitle, { marginTop: 0 }]}>New folder</Text>
            <TextInput value={folderName} onChangeText={setFolderName} maxLength={40} autoFocus placeholder="Jobs, Ideas, Money" placeholderTextColor={colors.textTertiary}
              style={[styles.modalInput, { color: colors.textPrimary, borderColor: colors.border }]} onSubmitEditing={saveFolder} returnKeyType="done" />
            <View style={{ flexDirection: 'row', gap: 10, marginTop: 14 }}>
              <TouchableOpacity onPress={() => setNaming(false)} accessibilityRole="button" style={[styles.chip, { borderColor: colors.border, flex: 1, alignItems: 'center' }]}><Text style={[styles.chipText, { color: colors.textPrimary }]}>Cancel</Text></TouchableOpacity>
              <TouchableOpacity onPress={saveFolder} accessibilityRole="button" style={[styles.chip, { borderColor: colors.accentBg, backgroundColor: colors.accentBg, flex: 1, alignItems: 'center' }]}><Text style={[styles.chipText, { color: colors.accentFg }]}>Save</Text></TouchableOpacity>
            </View>
          </View>
        </View>
      </Modal>
    </View>
  )
}

function __gs_styles(colors) {
  return StyleSheet.create({
    screen: { flex: 1 },
    centerWrap: { flex: 1, alignItems: 'center', justifyContent: 'center' },
    emptyWrap: { alignItems: 'center', paddingTop: 72, paddingHorizontal: spacing.lg, gap: 8 },
    chipRow: { paddingHorizontal: 16, paddingTop: 12, gap: 8 },
    chip: { paddingHorizontal: 14, paddingVertical: 8, borderRadius: 18, borderWidth: 1 },
    chipText: { fontFamily: fonts.sansMedium, fontSize: 13 },
    folderBtn: { alignSelf: 'flex-start', marginLeft: 20, marginTop: -4, marginBottom: 10, paddingVertical: 4 },
    folderBtnText: { fontFamily: fonts.sansMedium, fontSize: 12 },
    modalScrim: { flex: 1, backgroundColor: 'rgba(8,18,34,0.55)', alignItems: 'center', justifyContent: 'center', padding: 24 },
    modalCard: { width: '100%', maxWidth: 360, padding: 18, borderRadius: 18, borderWidth: 1 },
    modalInput: { marginTop: 12, borderWidth: 1, borderRadius: 12, paddingHorizontal: 12, paddingVertical: 10, fontFamily: fonts.sans, fontSize: 15 },
    emptyTitle: { fontFamily: fonts.serif, fontSize: 18, color: colors.textPrimary, marginTop: 6 },
    emptyText: { fontFamily: fonts.sans, fontSize: 13, color: colors.muted, textAlign: 'center', lineHeight: 19 },
  })
}
