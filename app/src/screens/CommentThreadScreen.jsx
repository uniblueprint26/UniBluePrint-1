import { moderationMessage } from '../lib/moderation'
import { useCallback, useState } from 'react'
import { View, Text, FlatList, TouchableOpacity, StyleSheet, TextInput } from 'react-native'
import KeyboardView from '../components/ui/KeyboardView'
import { useSafeAreaInsets } from 'react-native-safe-area-context'
import { useFocusEffect } from '@react-navigation/native'
import { Send, Trash2 } from 'lucide-react-native'
import AppHeader, { PageTitle } from '../components/ui/AppHeader'
import PersonPhoto from '../components/ui/PersonPhoto'
import { fonts, spacing, radius } from '../constants/theme'
import { useTheme } from '../context/ThemeContext'
import { useAuth } from '../context/AuthContext'
import { useSafeGoBack } from '../hooks/useSafeGoBack'
import { moodDef } from '../constants/moods'
import { timeAgo } from '../components/feed/FeedKit'
import ReportButton from '../components/safety/ReportButton'
import { useBlockedIds } from '../lib/reporting'
import { fetchPostById, fetchComments, createComment, deleteComment, getPostImages } from '../lib/feed'
import PostGallery from '../components/feed/PostGallery'
import Loader from '../components/ui/Loader'

function initialsOf(name) {
  if (!name) return '?'
  const parts = String(name).trim().split(/\s+/)
  return (parts[0]?.[0] || '').toUpperCase() + (parts[1]?.[0] || '').toUpperCase()
}

// Deterministic avatar tint — same idea as FeedKit's avatarBgFor, duplicated
// here rather than exported since it's purely a cosmetic, non-shared detail.
const AVATAR_BG = ['noticeBg', 'infoTint', 'purpleBg', 'successBg', 'infoTint', 'errorBg']
function avatarBgFor(seed, colors) {
  let hash = 0
  for (const ch of String(seed || '')) hash = (hash * 31 + ch.charCodeAt(0)) % AVATAR_BG.length
  return colors[AVATAR_BG[Math.abs(hash)]]
}

// ── Post preview (read-only, compact) ───────────────────────────────────────
// A trimmed-down version of FeedKit's PostHeader + body/photo, just enough
// context for "what am I commenting on" without pulling in the full
// FeedPostCard (which carries its own reaction/comment/save engagement row
// that doesn't belong twice on this screen).

function PostPreview({ post, colors }) {
  const styles = previewStyles(colors)
  if (!post) return null
  const hasPics = post.post_type === 'post' && getPostImages(post).length > 0
  const mood = post.mood ? moodDef(post.mood) : null
  const name = post.author_name || 'UniBlueprint member'
  return (
    <View style={styles.wrap}>
      <View style={styles.headerRow}>
        <View style={[styles.avatar, { backgroundColor: avatarBgFor(post.user_id, colors) }]}>
          <Text style={styles.avatarText}>{initialsOf(name)}</Text>
          {!!post.author_name && <PersonPhoto userId={post.user_id} name={name} />}
        </View>
        <View style={{ flex: 1, minWidth: 0 }}>
          <View style={styles.nameMoodRow}>
            <Text style={styles.name} numberOfLines={1}>{name}</Text>
            {mood && (
              <View style={[styles.moodBadge, { backgroundColor: mood.bg }]}>
                <Text style={[styles.moodBadgeText, { color: mood.color }]}>{mood.emoji} {mood.label}</Text>
              </View>
            )}
          </View>
          <Text style={styles.timestamp}>{timeAgo(post.created_at)}</Text>
        </View>
        {!!post.user_id && (
          <ReportButton
            target={{
              contentType: 'feed_post', contentId: post.id, reportedUserId: post.user_id, userName: post.author_name,
              noun: post.post_type === 'clip' ? 'clip' : post.post_type === 'post' ? 'post' : 'take',
            }}
          />
        )}
      </View>
      {!hasPics && !!post.body && <Text style={styles.bodyText}>{post.body}</Text>}
      {hasPics && (
        <PostGallery images={getPostImages(post)} style={{ marginTop: 12 }} height={240} />
      )}
      {hasPics && !!post.body && <Text style={[styles.bodyText, { marginTop: 12 }]}>{post.body}</Text>}
    </View>
  )
}

function previewStyles(colors) {
  return StyleSheet.create({
    wrap: {
      padding: spacing.md,
      borderBottomWidth: 1, borderBottomColor: colors.border,
      backgroundColor: colors.surface,
    },
    headerRow: { flexDirection: 'row', alignItems: 'center', gap: 10 },
    avatar: { width: 36, height: 36, borderRadius: 18, alignItems: 'center', justifyContent: 'center', flexShrink: 0 },
    avatarText: { fontFamily: fonts.sansBold, fontSize: 12, color: colors.textPrimary },
    nameMoodRow: { flexDirection: 'row', alignItems: 'center', gap: 7, flexWrap: 'wrap' },
    name: { fontFamily: fonts.sansSemiBold, fontSize: 13.5, color: colors.textPrimary },
    moodBadge: { borderRadius: 10, paddingHorizontal: 9, paddingVertical: 3 },
    moodBadgeText: { fontFamily: fonts.sansSemiBold, fontSize: 11 },
    timestamp: { fontFamily: fonts.sans, fontSize: 11, color: colors.light, marginTop: 1 },
    bodyText: { fontFamily: fonts.sans, fontSize: 15, color: colors.textPrimary, lineHeight: 22, marginTop: 12 },
    photo: { width: '100%', height: 220, borderRadius: radius.card, marginTop: 12, backgroundColor: colors.border },
  })
}

// ── One comment row ──────────────────────────────────────────────────────────

function CommentRow({ comment, isOwn, onDelete, colors }) {
  const styles = rowStyles(colors)
  const name = comment.author_name || 'UniBlueprint member'
  return (
    <View style={styles.row}>
      <View style={[styles.avatar, { backgroundColor: avatarBgFor(comment.user_id, colors) }]}>
        <Text style={styles.avatarText}>{initialsOf(name)}</Text>
        {!!comment.author_name && <PersonPhoto userId={comment.user_id} name={name} />}
      </View>
      <View style={{ flex: 1, minWidth: 0 }}>
        <View style={styles.bubble}>
          <Text style={styles.name} numberOfLines={1}>{name}</Text>
          <Text style={styles.body}>{comment.body}</Text>
        </View>
        <View style={styles.metaRow}>
          <Text style={styles.timestamp}>{timeAgo(comment.created_at)}</Text>
          {!isOwn && !!comment.user_id && (
            <ReportButton
              size={12}
              target={{ contentType: 'comment', contentId: comment.id, reportedUserId: comment.user_id, userName: comment.author_name, noun: 'comment' }}
              label="Report this comment"
            />
          )}
          {isOwn && (
            <TouchableOpacity
              onPress={() => onDelete(comment.id)}
              activeOpacity={0.7}
              hitSlop={{ top: 14, bottom: 14, left: 14, right: 14 }}
              accessibilityRole="button"
              accessibilityLabel="Delete comment"
            >
              <Trash2 size={12} color={colors.light} strokeWidth={1.8} />
            </TouchableOpacity>
          )}
        </View>
      </View>
    </View>
  )
}

function rowStyles(colors) {
  return StyleSheet.create({
    row: { flexDirection: 'row', gap: 10, paddingHorizontal: spacing.md, paddingVertical: 10 },
    avatar: { width: 30, height: 30, borderRadius: 16, alignItems: 'center', justifyContent: 'center', flexShrink: 0, marginTop: 2 },
    avatarText: { fontFamily: fonts.sansBold, fontSize: 11, color: colors.textPrimary },
    bubble: {
      backgroundColor: colors.surfaceAlt, borderRadius: radius.card,
      paddingHorizontal: 12, paddingVertical: 9,
    },
    name: { fontFamily: fonts.sansSemiBold, fontSize: 12.5, color: colors.textPrimary, marginBottom: 2 },
    body: { fontFamily: fonts.sans, fontSize: 13.5, color: colors.textPrimary, lineHeight: 19 },
    metaRow: { flexDirection: 'row', alignItems: 'center', gap: 10, marginTop: 4, marginLeft: 4 },
    timestamp: { fontFamily: fonts.sans, fontSize: 11, color: colors.light },
  })
}

// ── Screen ────────────────────────────────────────────────────────────────────

export default function CommentThreadScreen({ navigation, route }) {
  const { colors } = useTheme()
  const styles = __gs_styles(colors)
  const insets = useSafeAreaInsets()
  const safeGoBack = useSafeGoBack(navigation)
  const { user } = useAuth()
  const postId = route?.params?.postId
  const blocked = useBlockedIds(user?.id)

  const [post, setPost] = useState(null)
  const [comments, setComments] = useState([])
  const [loading, setLoading] = useState(true)
  const [draft, setDraft] = useState('')
  const [sending, setSending] = useState(false)
  const [loadError, setLoadError] = useState(false)
  const [sendError, setSendError] = useState(null)

  const load = useCallback(() => {
    if (!postId) { setLoading(false); return }
    let cancelled = false
    setLoading(true)
    setLoadError(false)
    Promise.all([fetchPostById(postId), fetchComments(postId)])
      .then(([postRow, commentRows]) => {
        if (cancelled) return
        setPost(postRow)
        setComments(commentRows)
      })
      .catch(() => { if (!cancelled) setLoadError(true) })
      .finally(() => { if (!cancelled) setLoading(false) })
    return () => { cancelled = true }
  }, [postId])

  // Refetch every time this screen regains focus too — e.g. after navigating
  // away and back — so a comment added from elsewhere (unlikely today, but
  // cheap to keep correct) is never stale.
  useFocusEffect(useCallback(() => { return load() }, [load]))

  async function handleSend() {
    const body = draft.trim()
    if (!body || sending || !user?.id || !postId) return
    setSending(true)
    setSendError(null)
    try {
      const inserted = await createComment({ postId, userId: user.id, body })
      setComments(prev => [...prev, {
        ...inserted,
        author_name: inserted.author_name || user.user_metadata?.full_name || user.email?.split('@')[0] || null,
      }])
      setDraft('')
    } catch (e) {
      // The draft text stays in the input so nothing is lost.
      setSendError(moderationMessage(e, 'Could not send your comment. Please try again.'))
    } finally {
      setSending(false)
    }
  }

  async function handleDelete(commentId) {
    if (!user?.id) return
    setComments(prev => prev.filter(c => c.id !== commentId))
    try { await deleteComment(commentId, user.id) } catch { load() }
  }

  return (
    <KeyboardView
      style={[styles.screen, { backgroundColor: colors.background }]}
    >
      <AppHeader navigation={navigation} showBack />
      <PageTitle title="Comments" subtitle={comments.length > 0 ? `${comments.length} comment${comments.length === 1 ? '' : 's'}` : null} />

      {loading ? (
        <View style={styles.centerWrap}>
          <Loader />
        </View>
      ) : (
        <FlatList
          keyboardShouldPersistTaps="handled"
          data={comments.filter(c => !blocked.has(c.user_id))}
          keyExtractor={c => c.id}
          ListHeaderComponent={<PostPreview post={post && blocked.has(post.user_id) ? null : post} colors={colors} />}
          renderItem={({ item }) => (
            <CommentRow comment={item} isOwn={item.user_id === user?.id} onDelete={handleDelete} colors={colors} />
          )}
          ListEmptyComponent={
            loadError ? (
              <View>
                <Text style={styles.emptyText}>Could not load comments.</Text>
                <TouchableOpacity onPress={load} accessibilityRole="button" accessibilityLabel="Try again">
                  <Text style={[styles.emptyText, { paddingTop: 0, color: colors.textPrimary, fontFamily: fonts.sansMedium }]}>Try again</Text>
                </TouchableOpacity>
              </View>
            ) : (
              <Text style={styles.emptyText}>No comments yet. Be the first to say something.</Text>
            )
          }
          contentContainerStyle={{ paddingBottom: 12 }}
          style={{ flex: 1 }}
        />
      )}

      {sendError ? <Text style={[styles.emptyText, { paddingVertical: 8, backgroundColor: colors.surface }]}>{sendError}</Text> : null}
      <View style={[styles.composerRow, { paddingBottom: insets.bottom + 10 }]}>
        <TextInput
          accessibilityLabel="Write a comment"
          style={styles.input}
          placeholder="Write a comment…"
          placeholderTextColor={colors.textTertiary}
          value={draft}
          onChangeText={t => { setDraft(t); if (sendError) setSendError(null) }}
          multiline
          maxLength={1000}
        />
        <TouchableOpacity hitSlop={{ top: 3, bottom: 3, left: 3, right: 3 }}
          style={[styles.sendBtn, { backgroundColor: draft.trim() ? colors.accentBg : colors.border }]}
          onPress={handleSend}
          disabled={!draft.trim() || sending}
          activeOpacity={0.8}
          accessibilityRole="button"
          accessibilityLabel="Send comment"
        >
          <Send size={16} color={draft.trim() ? colors.accentFg : colors.textTertiary} strokeWidth={2} />
        </TouchableOpacity>
      </View>
    </KeyboardView>
  )
}

function __gs_styles(colors) {
  return StyleSheet.create({
    screen: { flex: 1 },
    centerWrap: { flex: 1, alignItems: 'center', justifyContent: 'center' },
    emptyText: {
      fontFamily: fonts.sans, fontSize: 13, color: colors.muted,
      textAlign: 'center', paddingVertical: 28, paddingHorizontal: spacing.md,
    },
    composerRow: {
      flexDirection: 'row', alignItems: 'flex-end', gap: 10,
      paddingHorizontal: spacing.md, paddingTop: 10,
      borderTopWidth: 1, borderTopColor: colors.border,
      backgroundColor: colors.surface,
    },
    input: {
      flex: 1, maxHeight: 100, minHeight: 40,
      fontFamily: fonts.sans, fontSize: 14, color: colors.textPrimary,
      backgroundColor: colors.surfaceAlt, borderRadius: radius.pill,
      borderWidth: 1, borderColor: colors.border,
      paddingHorizontal: 14, paddingVertical: 10,
    },
    sendBtn: {
      width: 38, height: 38, borderRadius: 20,
      alignItems: 'center', justifyContent: 'center', flexShrink: 0,
    },
  })
}
