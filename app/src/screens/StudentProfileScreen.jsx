import { GUIDELINES_MESSAGE, checkText } from '../lib/moderation'
import { useCallback, useEffect, useState } from 'react'
import { ActivityIndicator, Alert, ScrollView, Text, TouchableOpacity, View } from 'react-native'
import { useSafeAreaInsets } from 'react-native-safe-area-context'
import { Flag, GraduationCap, Link2, MessageSquareQuote, ThumbsUp } from 'lucide-react-native'
import { spacing } from '../constants/theme'
import { useTheme } from '../context/ThemeContext'
import { useAuth } from '../context/AuthContext'
import { useSafeGoBack } from '../hooks/useSafeGoBack'
import { supabase } from '../lib/supabase'
import { fetchRoomContextId, startDirectChat } from '../lib/directMessaging'
import { SOCIAL_LINK_FIELDS, STATUS_LABEL_BY_KEY } from '../constants/directory'
import { CUSTOM_ENDORSEMENT_TAG, ENDORSEMENT_TAGS, MAX_CUSTOM_ENDORSEMENT_LENGTH } from '../constants/endorsements'
import { userTypeLabel } from '../constants/userTypes'
import { STATUS_STYLES, STATUS_STYLES_DARK, avatarColorFor, initialsFor } from './DirectoryScreen'
import Button from '../components/ui/Button'
import AppHeader from '../components/ui/AppHeader'
import PersonPhoto from '../components/ui/PersonPhoto'
import ErrorState from '../components/ui/ErrorState'
import ReportButton from '../components/safety/ReportButton'
import { useReport } from '../components/safety/ReportProvider'
import { SOCIAL_ICON, openSocialLink } from '../components/profile/studentProfileData'
import { AddEndorsementModal, PostsSection } from '../components/profile/studentProfileParts'
import { studentProfileStyles } from '../components/profile/studentProfileStyles'

// ── A student's full Directory profile ──────────────────────────────────────
//
// Reached by tapping a card on the compact Directory list/feed
// (DirectoryScreen.jsx), which already has every field this screen needs
// (get_directory_profiles() — see the
// 20261015140000_directory_credentials_endorsements migration — returns the
// full display-safe row), so the whole `student` object is passed via route
// params rather than re-fetched. Two things only this screen shows, by
// deliberate product decision (see that migration's own header comment):
//   - the self-reported social links (profiles.social_links) collected in
//     Profile > Directory Profile but never rendered anywhere until now.
//   - peer skill-endorsement tags + counts (peer_endorsements /
//     peer_endorsement_counts), plus an "add an endorsement" action for any
//     other signed-in viewer — intentionally NOT surfaced on the compact
//     card/list, so endorsements never turn Directory browsing into a
//     leaderboard. Alongside the 6 fixed preset tags, a viewer can also
//     leave a free-typed custom endorsement (peer_endorsements rows with
//     tag = CUSTOM_ENDORSEMENT_TAG, text in custom_text — see the
//     20261016090000_peer_endorsements_custom_text migration). Custom notes
//     don't aggregate into a count the way presets do, so they're rendered
//     as their own "What people are saying" list instead of a chip.

export default function StudentProfileScreen({ route, navigation }) {
  const { colors, isDark } = useTheme()
  const styles = studentProfileStyles(colors)
  const insets = useSafeAreaInsets()
  const { user } = useAuth()
  const safeGoBack = useSafeGoBack(navigation)
  const { openReport } = useReport()
  const { student } = route.params || {}

  const [connecting, setConnecting] = useState(false)
  const [requestSent, setRequestSent] = useState(false)

  // Endorsement counts (everyone's, aggregated) + which tags the viewer has
  // already given this person — both read fresh on mount/focus rather than
  // trusted from anywhere else, since they can change from other viewers'
  // actions too.
  const [counts, setCounts] = useState({})
  const [myGivenTags, setMyGivenTags] = useState([])
  // Free-typed custom endorsements (tag = CUSTOM_ENDORSEMENT_TAG) for this
  // profile — read fresh alongside the preset counts/mine, same reasoning:
  // other viewers can add their own at any time. Rendered as its own "What
  // people are saying" list since, unlike presets, these don't aggregate
  // into a count.
  const [customEndorsements, setCustomEndorsements] = useState([])
  const [customDraft, setCustomDraft] = useState('')
  const [endorsementsLoading, setEndorsementsLoading] = useState(true)
  const [addOpen, setAddOpen] = useState(false)
  const [saving, setSaving] = useState(false)

  const canEndorse = !!user?.id && !!student?.id && user.id !== student.id

  const loadEndorsements = useCallback(async () => {
    if (!student?.id) { setEndorsementsLoading(false); return }
    setEndorsementsLoading(true)
    try {
      const countsPromise = supabase
        .from('peer_endorsement_counts')
        .select('tag, endorsement_count')
        .eq('endorsed_id', student.id)
      const customPromise = supabase
        .from('peer_endorsements')
        .select('id, custom_text, created_at')
        .eq('endorsed_id', student.id)
        .eq('tag', CUSTOM_ENDORSEMENT_TAG)
        .order('created_at', { ascending: false })
      const minePromise = canEndorse
        ? supabase
            .from('peer_endorsements')
            .select('tag')
            .eq('endorsed_id', student.id)
            .eq('endorser_id', user.id)
        : Promise.resolve({ data: [] })

      const [{ data: countRows }, { data: customRows }, { data: mineRows }] =
        await Promise.all([countsPromise, customPromise, minePromise])
      const byTag = {}
      for (const row of countRows || []) byTag[row.tag] = row.endorsement_count
      setCounts(byTag)
      setCustomEndorsements(customRows || [])
      setMyGivenTags((mineRows || []).map(r => r.tag))
    } catch {
      // Leave whatever was last successfully loaded (or the zeroed default)
      // rather than show a broken count.
    } finally {
      setEndorsementsLoading(false)
    }
  }, [student?.id, canEndorse, user?.id])

  useEffect(() => { loadEndorsements() }, [loadEndorsements])

  async function giveEndorsement(tag) {
    if (!canEndorse || saving) return
    setSaving(true)
    try {
      const { error } = await supabase.from('peer_endorsements').insert({
        endorser_id: user.id,
        endorsed_id: student.id,
        tag,
      })
      if (error) throw error
      setAddOpen(false)
      await loadEndorsements()
    } catch {
      Alert.alert('Could not save that', 'Please try again in a moment.')
    } finally {
      setSaving(false)
    }
  }

  // Trims, collapses whitespace, and length-caps a free-typed custom
  // endorsement — same normalize-at-the-write-boundary convention as
  // normalizeInterestLabel() (hooks/useInterests.js) and
  // updateDirectoryProfile()'s credentials handling (AuthContext.jsx). A
  // string that's pure whitespace trims to '' and is rejected below, so a
  // blank note can never be saved.
  function normalizeCustomEndorsement(raw) {
    return String(raw || '').trim().replace(/\s+/g, ' ').slice(0, MAX_CUSTOM_ENDORSEMENT_LENGTH)
  }

  async function giveCustomEndorsement(rawText) {
    if (!canEndorse || saving) return
    const clean = normalizeCustomEndorsement(rawText)
    if (!clean) return
    if (!checkText(clean).ok) {
      Alert.alert('Could not save that', GUIDELINES_MESSAGE)
      return
    }
    setSaving(true)
    try {
      const { error } = await supabase.from('peer_endorsements').insert({
        endorser_id: user.id,
        endorsed_id: student.id,
        tag: CUSTOM_ENDORSEMENT_TAG,
        custom_text: clean,
      })
      if (error) throw error
      setCustomDraft('')
      setAddOpen(false)
      await loadEndorsements()
    } catch {
      Alert.alert('Could not save that', 'Please try again in a moment.')
    } finally {
      setSaving(false)
    }
  }

  // No one can message a student until they accept, so Connect sends a request.
  // If they already accepted (either direction), it opens the chat instead.
  async function handleConnect() {
    if (connecting || !student?.id || !user?.id) return
    setConnecting(true)
    try {
      const { data: existing } = await supabase
        .from('connection_requests')
        .select('id, status, requester_id')
        .or(`and(requester_id.eq.${user.id},recipient_id.eq.${student.id}),and(requester_id.eq.${student.id},recipient_id.eq.${user.id})`)
        .limit(1)
      const row = existing?.[0]

      if (row?.status === 'accepted') {
        const { roomId, blocked, error } = await startDirectChat(student.id, student.full_name)
        if (blocked) {
          Alert.alert("Can't start this conversation", "This conversation isn't available right now.")
          return
        }
        if (error || !roomId) throw error || new Error('No room id returned')
        const { contextId } = await fetchRoomContextId(roomId)
        if (!contextId) throw new Error('Could not resolve the new conversation.')
        navigation.getParent()?.navigate('Messages', {
          screen: 'ChatRoom',
          params: {
            contextType: 'direct',
            contextId,
            roomName:    student.full_name || 'Chat',
            subtitle:    null,
            posterId:    student.id,
            posterName:  student.full_name,
          },
        })
        return
      }

      if (row?.status === 'pending') {
        if (row.requester_id === user.id) { setRequestSent(true); return }
        Alert.alert('They asked first', `${student.full_name || 'This member'} already sent you a request. You can accept it in Messages, under Requests.`)
        return
      }
      if (row?.status === 'declined') {
        Alert.alert('Not available', `You cannot send ${student.full_name || 'this member'} a request right now.`)
        return
      }

      const { error } = await supabase
        .from('connection_requests')
        .insert({ requester_id: user.id, recipient_id: student.id, status: 'pending' })
      if (error) throw error
      setRequestSent(true)
    } catch {
      Alert.alert('Something went wrong', 'Could not send the request. Please try again.')
    } finally {
      setConnecting(false)
    }
  }

  if (!student) {
    return (
      <View style={styles.screen}>
        <AppHeader navigation={navigation} showBack />
        <ErrorState kind="notfound" title="This profile is no longer available" body="They may have changed who can find them, or left UniBlueprint." />
      </View>
    )
  }

  const credentials = Array.isArray(student.directory_credentials) ? student.directory_credentials : []
  const interests    = Array.isArray(student.interests) ? student.interests : []
  const statuses     = Array.isArray(student.statuses) ? student.statuses : []
  const socialLinks  = (student.social_links && typeof student.social_links === 'object') ? student.social_links : {}
  const availableTags = ENDORSEMENT_TAGS.filter(tag => !myGivenTags.includes(tag))

  return (
    <View style={styles.screen}>
      <AppHeader navigation={navigation} showBack />
      <ScrollView
        style={styles.scrollView}
        contentContainerStyle={[styles.scroll, { paddingBottom: insets.bottom + 48 }]}
        showsVerticalScrollIndicator={false}
      >
        <View style={styles.header}>
          <View style={[styles.avatar, { backgroundColor: avatarColorFor(student.id) }]}>
            <Text style={styles.avatarText}>{initialsFor(student.full_name)}</Text>
            <PersonPhoto userId={student.id} url={student.avatar_url} name={student.full_name} />
          </View>
          <View style={styles.headText}>
            <Text style={styles.headerName} numberOfLines={2}>{student.full_name || 'UniBlueprint member'}</Text>
            {!!student.course && <Text style={styles.courseText} numberOfLines={2}>{student.course}{student.institution ? `, ${student.institution}` : ''}</Text>}
            {!student.course && !!student.institution && <Text style={styles.courseText} numberOfLines={1}>{student.institution}</Text>}
            {!!student.user_type && (
              <View style={styles.typePill}>
                <Text style={styles.typePillText}>{userTypeLabel(student.user_type)}</Text>
              </View>
            )}
          </View>
        </View>

        {student.id !== user?.id && (
          <TouchableOpacity
            style={styles.reportBtn}
            onPress={() => openReport({
              contentType: 'profile', contentId: student.id, reportedUserId: student.id,
              userName: student.full_name, noun: 'profile',
            })}
            activeOpacity={0.7}
            accessibilityRole="button"
            accessibilityLabel="Report or block this person"
          >
            <Flag size={14} color={colors.textSecondary} strokeWidth={1.9} />
            <Text style={styles.reportBtnText}>Report or block</Text>
          </TouchableOpacity>
        )}

        {/* Credentials — short self-written list */}
        {credentials.length > 0 && (
          <View style={styles.section}>
            <Text style={styles.sectionLabel}>Credentials</Text>
            <View style={styles.credRow}>
              {credentials.map(c => (
                <View key={c} style={styles.credChip}>
                  <GraduationCap size={12} color={colors.textPrimary} strokeWidth={1.8} />
                  <Text style={styles.credChipText}>{c}</Text>
                </View>
              ))}
            </View>
          </View>
        )}

        {/* Bio */}
        {!!student.bio && (
          <View style={styles.section}>
            <Text style={styles.sectionLabel}>About</Text>
            <Text style={styles.bioText}>{student.bio}</Text>
          </View>
        )}

        {/* Statuses */}
        {statuses.length > 0 && (
          <View style={styles.section}>
            <Text style={styles.sectionLabel}>Open to</Text>
            <View style={styles.statusRow}>
              {statuses.map(s => {
                const st = (isDark ? STATUS_STYLES_DARK : STATUS_STYLES)[s]
                if (!st) return null
                return (
                  <View key={s} style={[styles.statusBadge, { backgroundColor: st.bg, borderColor: st.border }]}>
                    <Text style={[styles.statusText, { color: st.color }]}>{STATUS_LABEL_BY_KEY[s] || s}</Text>
                  </View>
                )
              })}
            </View>
          </View>
        )}

        {/* Interests */}
        {interests.length > 0 && (
          <View style={styles.section}>
            <Text style={styles.sectionLabel}>Interests</Text>
            <View style={styles.tagRow}>
              {interests.map(tag => (
                <View key={tag} style={styles.tag}>
                  <Text style={styles.tagText}>{tag}</Text>
                </View>
              ))}
            </View>
          </View>
        )}

        {/* Social links */}
        {SOCIAL_LINK_FIELDS.some(f => !!socialLinks[f.key]) && (
          <View style={styles.section}>
            <Text style={styles.sectionLabel}>Links</Text>
            <View style={styles.contactList}>
              {SOCIAL_LINK_FIELDS.filter(f => !!socialLinks[f.key]).map((f, i, arr) => {
                const Icon = SOCIAL_ICON[f.key] || Link2
                return (
                  <TouchableOpacity accessibilityRole="button"
                    key={f.key}
                    style={[styles.contactRow, i < arr.length - 1 && styles.contactDivider]}
                    onPress={() => openSocialLink(f.key, socialLinks[f.key])}
                    activeOpacity={0.7}
                  >
                    <View style={styles.contactIcon}><Icon size={16} color={colors.textPrimary} strokeWidth={1.8} /></View>
                    <View style={{ flex: 1 }}>
                      <Text style={styles.contactPlatform}>{f.label}</Text>
                      <Text style={styles.contactHandle} numberOfLines={1}>{socialLinks[f.key]}</Text>
                    </View>
                  </TouchableOpacity>
                )
              })}
            </View>
          </View>
        )}

        {/* ── Peer skill-endorsements — full profile only ── */}
        <View style={styles.section}>
          <Text style={styles.sectionLabel}>Endorsements</Text>
          {endorsementsLoading ? (
            <ActivityIndicator color={colors.textPrimary} style={{ marginVertical: 8 }} />
          ) : (
            <View style={styles.endorseGrid}>
              {ENDORSEMENT_TAGS.map(tag => {
                const count = counts[tag] || 0
                return (
                  <View key={tag} style={[styles.endorseChip, count > 0 && styles.endorseChipActive]}>
                    <ThumbsUp size={12} color={count > 0 ? colors.accentFg : colors.muted} strokeWidth={1.8} />
                    <Text style={[styles.endorseChipText, count > 0 && styles.endorseChipTextActive]}>{tag}</Text>
                    {count > 0 && (
                      <View style={styles.endorseCountBadge}>
                        <Text style={styles.endorseCountText}>{count}</Text>
                      </View>
                    )}
                  </View>
                )
              })}
            </View>
          )}

          {/* Free-typed custom endorsements — distinct from the counted
              preset chips above, since each one is its own note rather than
              something that aggregates into a count. */}
          {!endorsementsLoading && customEndorsements.length > 0 && (
            <View style={styles.customEndorseWrap}>
              <Text style={styles.customEndorseLabel}>What people are saying</Text>
              <View style={{ gap: 8 }}>
                {customEndorsements.map(e => (
                  <View key={e.id} style={styles.customEndorseCard}>
                    <MessageSquareQuote size={14} color={colors.muted} strokeWidth={1.8} />
                    <Text style={[styles.customEndorseText, { flex: 1 }]}>{e.custom_text}</Text>
                    <ReportButton
                      size={13}
                      target={{ contentType: 'endorsement', contentId: e.id, noun: 'comment' }}
                      label="Report this comment"
                    />
                  </View>
                ))}
              </View>
            </View>
          )}

          {canEndorse && !endorsementsLoading && (
            <TouchableOpacity accessibilityRole="button"
              style={styles.addEndorseBtn}
              activeOpacity={0.7}
              onPress={() => setAddOpen(true)}
            >
              <ThumbsUp size={14} color={colors.textPrimary} strokeWidth={1.8} />
              <Text style={styles.addEndorseBtnText}>Add an endorsement</Text>
            </TouchableOpacity>
          )}
        </View>

        <PostsSection userId={student.id} userName={student.full_name} colors={colors} />

        <Button
          label={requestSent ? 'Request sent' : connecting ? 'Sending…' : 'Message request'}
          onPress={handleConnect}
          variant="primary"
          loading={connecting}
          disabled={connecting || requestSent}
          style={{ marginHorizontal: spacing.md }}
        />
      </ScrollView>

      <AddEndorsementModal
        visible={addOpen}
        onClose={() => setAddOpen(false)}
        availableTags={availableTags}
        onPick={giveEndorsement}
        saving={saving}
        customDraft={customDraft}
        onCustomDraftChange={setCustomDraft}
        onSubmitCustom={giveCustomEndorsement}
      />
    </View>
  )
}

// ── Styles ────────────────────────────────────────────────────────────────────

