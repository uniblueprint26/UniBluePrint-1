import DragSheet from '../ui/DragSheet'
import { useEffect, useState } from 'react'
import { ActivityIndicator, Modal, Text, TextInput, TouchableOpacity, View } from 'react-native'
import { Check, MessageCircle, Play, X } from 'lucide-react-native'
import { spacing } from '../../constants/theme'
import { useTheme } from '../../context/ThemeContext'
import { supabase } from '../../lib/supabase'
import { MAX_CUSTOM_ENDORSEMENT_LENGTH } from '../../constants/endorsements'
import ReportButton from '../safety/ReportButton'
import { studentProfileM, studentProfilePostsStyles } from './studentProfileStyles'

export function AddEndorsementModal({
  visible, onClose, availableTags, onPick, saving,
  customDraft, onCustomDraftChange, onSubmitCustom,
}) {
  const { colors } = useTheme()
  const m = studentProfileM(colors)
  const trimmedCustom = customDraft.trim()
  const canSubmitCustom = trimmedCustom.length > 0 && !saving

  return (
    <Modal visible={visible} transparent animationType="slide" onRequestClose={onClose}>
      <View style={m.backdrop}>
        <DragSheet onClose={onClose} style={m.sheet}>
          <View style={m.headerRow}>
            <Text style={m.title}>Give an endorsement</Text>
            <TouchableOpacity
              onPress={onClose}
              activeOpacity={0.7}
              hitSlop={{ top: 14, bottom: 14, left: 14, right: 14 }}
              accessibilityRole="button"
              accessibilityLabel="Close"
            >
              <X size={18} color={colors.muted} />
            </TouchableOpacity>
          </View>
          <Text style={m.sub}>
            Pick what best describes working or connecting with this person. You can give one of each tag.
          </Text>
          {availableTags.length === 0 ? (
            <Text style={m.doneAll}>You've already given every preset endorsement tag to this person.</Text>
          ) : (
            <View style={{ gap: 8 }}>
              {availableTags.map(tag => (
                <TouchableOpacity
                  key={tag}
                  style={m.tagRow}
                  activeOpacity={0.7}
                  disabled={saving}
                  onPress={() => onPick(tag)}
                  accessibilityRole="button"
                >
                  <Text style={m.tagRowText}>{tag}</Text>
                  {saving ? <ActivityIndicator size="small" color={colors.textPrimary} /> : <Check size={16} color={colors.muted} />}
                </TouchableOpacity>
              ))}
            </View>
          )}

          <View style={m.divider} />

          <Text style={m.customLabel}>Or write your own</Text>
          <Text style={m.sub}>
            Say something specific, you can give this person more than one custom note.
          </Text>
          <TextInput
            value={customDraft}
            onChangeText={onCustomDraftChange}
            placeholder="e.g. Always helped me prep for exams"
            placeholderTextColor={colors.muted}
            style={m.customInput}
            multiline
            maxLength={MAX_CUSTOM_ENDORSEMENT_LENGTH}
            editable={!saving}
          />
          <View style={m.customFooterRow}>
            <Text style={m.customCount}>{trimmedCustom.length}/{MAX_CUSTOM_ENDORSEMENT_LENGTH}</Text>
            <TouchableOpacity
              style={[m.customSubmitBtn, !canSubmitCustom && m.customSubmitBtnDisabled]}
              activeOpacity={0.7}
              disabled={!canSubmitCustom}
              onPress={() => onSubmitCustom(customDraft)}
              accessibilityRole="button"
              accessibilityLabel="Submit custom endorsement"
            >
              {saving
                ? <ActivityIndicator size="small" color={colors.accentFg} />
                : <Text style={m.customSubmitBtnText}>Add note</Text>}
            </TouchableOpacity>
          </View>
        </DragSheet>
      </View>
    </Modal>
  )
}

// ── Screen ────────────────────────────────────────────────────────────────────

// ── Their Posts ───────────────────────────────────────────────────────────────
// Reads the real feed_posts table (see supabase/migrations/
// 20261107090000_social_feed.sql) by this student's real user id
// (student.id — same field already used for endorsements/startDirectChat
// above, confirmed real, not mock data). Queried defensively (try/catch +
// error check) so a missing table or zero rows both land on the same clean
// "No posts yet" empty state rather than an error.
export function PostsSection({ userId, userName, colors }) {
  const [state, setState] = useState({ loading: true, posts: [] })

  useEffect(() => {
    let cancelled = false
    async function load() {
      if (!userId) { if (!cancelled) setState({ loading: false, posts: [] }); return }
      try {
        const { data, error } = await supabase
          .from('feed_posts')
          .select('id, post_type, body, mood, created_at')
          .eq('user_id', userId)
          .in('post_type', ['thread', 'post', 'clip'])
          .order('created_at', { ascending: false })
          .limit(10)
        if (cancelled) return
        setState({ loading: false, posts: error ? [] : (data || []) })
      } catch {
        if (!cancelled) setState({ loading: false, posts: [] })
      }
    }
    load()
    return () => { cancelled = true }
  }, [userId])

  const s = studentProfilePostsStyles(colors)

  // Shell v2 (2026-11-13, founder-locked): Clip gets its own standalone
  // count, never folded into Posts — counted here straight from post_type
  // rather than inferred, so a future 'clip' row (see ComposerScreen.jsx's
  // backend note — the enum value doesn't exist in the database yet) shows
  // up the moment it can be saved, with no further change to this screen.
  const clipsCount = state.posts.filter(p => p.post_type === 'clip').length
  const postsCount = state.posts.length - clipsCount

  return (
    <View style={{ paddingHorizontal: spacing.md, marginTop: spacing.lg }}>
      <View style={s.statsHeaderRow}>
        <Text style={s.sectionLabel}>Their Posts</Text>
        {!state.loading && state.posts.length > 0 && (
          <View style={s.statPairRow}>
            <Text style={s.statPair}><Text style={s.statPairNum}>{postsCount}</Text> Posts</Text>
            <View style={s.statPairDivider} />
            <Play size={10} color={colors.muted} strokeWidth={2} style={{ marginRight: 3 }} />
            <Text style={s.statPair}><Text style={s.statPairNum}>{clipsCount}</Text> Clips</Text>
          </View>
        )}
      </View>
      {state.loading ? (
        <ActivityIndicator color={colors.textPrimary} style={{ marginVertical: 8 }} />
      ) : state.posts.length === 0 ? (
        <View style={s.emptyCard}>
          <MessageCircle size={20} color={colors.light} strokeWidth={1.6} />
          <Text style={s.emptyText}>No posts yet</Text>
        </View>
      ) : (
        <View style={{ gap: 8 }}>
          {state.posts.map(p => (
            <View key={p.id} style={s.postCard}>
              {p.post_type === 'clip' && (
                <View style={s.clipTag}>
                  <Play size={10} color={colors.accentFg} strokeWidth={2} />
                  <Text style={s.clipTagText}>Clip</Text>
                </View>
              )}
              <Text style={s.postBody} numberOfLines={4}>{p.body || (p.post_type === 'clip' ? 'Clip' : '')}</Text>
              <View style={{ alignItems: 'flex-end' }}>
                <ReportButton
                  size={13}
                  target={{
                    contentType: 'feed_post', contentId: p.id, reportedUserId: userId, userName,
                    noun: p.post_type === 'clip' ? 'clip' : p.post_type === 'post' ? 'post' : 'take',
                  }}
                />
              </View>
            </View>
          ))}
        </View>
      )}
    </View>
  )
}
