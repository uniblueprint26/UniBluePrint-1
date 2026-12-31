/**
 * ChatRoomScreen — the single reusable chat room used across the platform.
 *
 * Route params:
 *   contextType     'ad' | 'carpool' | 'board' | 'direct'
 *   contextId       stable string id for the parent context
 *   roomName        display title (shown in header)
 *   subtitle        secondary header line (optional)
 *   posterId         user id of the other party (e.g. the original poster),
 *                     added as a room participant so they actually see the chat
 *   posterName       display name for posterId (optional)
 */

import { useState, useEffect, useCallback, useRef } from 'react'
import {
  View, Text, TouchableOpacity, StyleSheet, ScrollView, TextInput, ActivityIndicator,
  Modal, Alert,
} from 'react-native'
import KeyboardView from '../components/ui/KeyboardView'
import { useSafeAreaInsets } from 'react-native-safe-area-context'
import { useFocusEffect } from '@react-navigation/native'
import {
  MoreVertical, Send, MessageSquare,
  Flag, UserX,
} from 'lucide-react-native'

import ScreenHeader, { HeaderIconButton } from '../components/ui/ScreenHeader'
import { fonts, spacing, radius, shadows } from '../constants/theme'
import { useTheme } from '../context/ThemeContext'
import { useSafeGoBack } from '../hooks/useSafeGoBack'
import { useAuth } from '../context/AuthContext'
import { useChat } from '../hooks/useChat'
import { supabase } from '../lib/supabase'
import ReportButton from '../components/safety/ReportButton'
import { useReport } from '../components/safety/ReportProvider'
import { blockUser, useBlockedIds } from '../lib/reporting'
import { moderationMessage } from '../lib/moderation'

// ─── Helpers ──────────────────────────────────────────────────────────────────

function formatChatTime(dateStr) {
  if (!dateStr) return ''
  const d       = new Date(dateStr)
  const hours   = d.getHours()
  const minutes = d.getMinutes().toString().padStart(2, '0')
  const ampm    = hours < 12 ? 'am' : 'pm'
  return `${hours % 12 || 12}:${minutes}${ampm}`
}

// ─── Screen ───────────────────────────────────────────────────────────────────

export default function ChatRoomScreen({ navigation, route }) {
  const { colors } = useTheme()
  const s = __gs_s(colors)
  const { contextType, contextId, roomName, subtitle, posterId, posterName } = route.params ?? {}
  const insets = useSafeAreaInsets()
  const { user } = useAuth()
  const { openReport } = useReport()
  const safeGoBack = useSafeGoBack(navigation)

  const userId          = user?.id
  const userDisplayName = user?.user_metadata?.full_name
    || user?.email?.split('@')[0]
    || 'Anonymous'

  const [input,       setInput]       = useState('')
  const [moreVisible, setMoreVisible] = useState(false)
  const [sending,     setSending]     = useState(false)
  const scrollRef = useRef(null)
  const blockedIds = useBlockedIds(userId)

  const { roomId, messages: allMessages, isLoading, error, sendMessage, markRead } = useChat({
    contextType,
    contextId,
    roomName,
    userId,
    userDisplayName,
    otherParticipantId: posterId,
    otherParticipantName: posterName,
  })

  // Someone you blocked: their messages are hidden, here and in shared rooms.
  const messages = blockedIds?.size ? allMessages.filter(m => !blockedIds.has(m.user_id)) : allMessages

  // Mark messages as read whenever this screen is focused, and again as new ones arrive
  // while it is open. Otherwise a chat you just read still showed as unread when you left.
  const count = allMessages.length
  useFocusEffect(useCallback(() => {
    if (count >= 0) markRead()
  }, [markRead, count]))

  // Auto-scroll to bottom when new messages arrive
  useEffect(() => {
    if (messages.length > 0) {
      const timer = setTimeout(() => {
        scrollRef.current?.scrollToEnd({ animated: true })
      }, 80)
      return () => clearTimeout(timer)
    }
  }, [messages.length])

  async function handleSend() {
    const text = input.trim()
    if (!text || sending) return
    setInput('')
    setSending(true)
    try {
      await sendMessage(text)
    } catch (e) {
      setInput(text) // restore on failure so the user doesn't lose their message
      Alert.alert('Message not sent', moderationMessage(e, 'Please check your connection and try again.'))
    } finally {
      setSending(false)
    }
  }

  function handleReport() {
    setMoreVisible(false)
    if (!roomId) return
    // Wait for this sheet to finish closing before the report sheet opens.
    setTimeout(() => openReport({
      contentType: 'chat_room', contentId: roomId, reportedUserId: posterId || null, userName: posterName, noun: 'chat',
    }), 350)
  }

  async function handleBlock() {
    setMoreVisible(false)
    if (!roomId) return

    // posterId is already known for most contexts this screen is opened
    // from (ad/carpool enquiries, direct chats); fall back to resolving the
    // room's other participant for contexts where it wasn't passed. A plain
    // chat_participants select can't do this — its RLS is strictly
    // own-row-only, so querying for "the other" row always returns nothing.
    // get_chat_room_peer_names() is the security-definer RPC that already
    // solves this for direct rooms (20261011224102_direct_messaging.sql);
    // it has no context_type filter, so it resolves the peer for any room
    // type the caller is already a participant in.
    let otherId = posterId
    let otherName = posterName
    if (!otherId) {
      const { data } = await supabase
        .rpc('get_chat_room_peer_names', { p_room_ids: [roomId] })
        .limit(1)
        .maybeSingle()
      otherId = data?.peer_user_id
      otherName = data?.peer_display_name
    }
    if (!otherId) {
      Alert.alert('Could not block', 'Could not find the other person in this chat. Please try again.')
      return
    }

    Alert.alert(
      'Block this user?',
      `You won't see messages from ${otherName || 'this person'} again, and in a direct chat they won't be able to message you. This doesn't remove them from a shared group chat, use Report for that instead.`,
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Block',
          style: 'destructive',
          onPress: async () => {
            // blockUser also refreshes the cached blocked list, so their posts
            // and comments disappear straight away.
            const { ok } = await blockUser(userId, otherId)
            const failed = !ok
            Alert.alert(
              failed ? 'Something went wrong' : 'Blocked',
              failed ? 'Please try again.' : `You won't see messages from ${otherName || 'this person'} again.`
            )
          },
        },
      ]
    )
  }

  // Group messages: annotate each with display metadata
  const grouped = messages.map((msg, i) => {
    const isOwn = msg.user_id === userId
    const showName = !isOwn && (i === 0 || messages[i - 1].user_id !== msg.user_id)
    const showTime = i === messages.length - 1 || messages[i + 1].user_id !== msg.user_id
    return { ...msg, isOwn, showName, showTime }
  })

  return (
    <KeyboardView
      style={s.screen}
    >

      {/* ── Header ── */}
      <ScreenHeader
        compact
        variant="navy"
        onBack={safeGoBack}
        title={roomName || 'Chat'}
        subtitle={subtitle}
        rightAccessory={
          <HeaderIconButton
            icon={MoreVertical}
            size={18}
            color="rgba(245,240,232,0.65)"
            onPress={() => setMoreVisible(true)}
            accessibilityLabel="More options"
          />
        }
      />

      {/* ── Messages ── */}
      <ScrollView
        ref={scrollRef}
        keyboardShouldPersistTaps="handled"
        style={s.messagesScroll}
        contentContainerStyle={s.messagesContent}
        showsVerticalScrollIndicator={false}
        onContentSizeChange={() => scrollRef.current?.scrollToEnd({ animated: false })}
      >

        {isLoading && (
          <View style={s.centerState}>
            <ActivityIndicator color={colors.textPrimary} size="small" />
          </View>
        )}

        {!isLoading && !!error && (
          <View style={s.centerState}>
            <Text style={s.errorText}>{error}</Text>
          </View>
        )}

        {!isLoading && !error && messages.length === 0 && (
          <View style={s.centerState}>
            <View style={s.emptyIconBox}>
              <MessageSquare size={28} color={colors.textPrimary} strokeWidth={1.4} />
            </View>
            <Text style={s.emptyTitle}>No messages yet</Text>
            <Text style={s.emptySub}>Be the first to say something.</Text>
          </View>
        )}

        {grouped.map((msg) => (
          <View
            key={msg.id}
            style={[s.bubbleWrap, msg.isOwn ? s.bubbleWrapOwn : s.bubbleWrapOther]}
          >
            {msg.showName && (
              <Text style={s.senderName}>{msg.author_name}</Text>
            )}
            <View style={s.bubbleRow}>
              <TouchableOpacity accessibilityRole="button"
                activeOpacity={msg.isOwn ? 1 : 0.85}
                delayLongPress={350}
                onLongPress={msg.isOwn ? undefined : () => openReport({
                  contentType: 'chat_message', contentId: msg.id, reportedUserId: msg.user_id, userName: msg.author_name, noun: 'message',
                })}
                style={s.bubbleTouch}
              >
                <View style={[s.bubble, msg.isOwn ? s.bubbleOwn : s.bubbleOther]}>
                  <Text style={[s.bubbleText, msg.isOwn ? s.bubbleTextOwn : s.bubbleTextOther]}>
                    {msg.content}
                  </Text>
                </View>
              </TouchableOpacity>
              {!msg.isOwn && (
                <ReportButton
                  size={13}
                  target={{ contentType: 'chat_message', contentId: msg.id, reportedUserId: msg.user_id, userName: msg.author_name, noun: 'message' }}
                  label="Report this message"
                />
              )}
            </View>
            {msg.showTime && (
              <Text style={[s.bubbleTime, msg.isOwn ? s.bubbleTimeOwn : {}]}>
                {formatChatTime(msg.created_at)}
              </Text>
            )}
          </View>
        ))}

        {/* Bottom padding so last message clears the input bar */}
        <View style={{ height: 16 }} />
      </ScrollView>

      {/* ── Input bar ── */}
      <View style={[s.inputBar, { paddingBottom: insets.bottom > 0 ? insets.bottom + 4 : 16 }]}>
        <TextInput
          accessibilityLabel="Write a message"
          style={s.input}
          placeholder="Write a message…"
          placeholderTextColor={colors.light}
          value={input}
          onChangeText={setInput}
          multiline
          maxLength={500}
          returnKeyType="default"
          scrollEnabled
        />
        <TouchableOpacity
          style={[s.sendBtn, (!input.trim() || sending) && s.sendBtnDisabled]}
          onPress={handleSend}
          disabled={!input.trim() || sending}
          activeOpacity={0.8}
          accessibilityRole="button"
          accessibilityLabel="Send message"
          accessibilityState={{ disabled: !input.trim() || sending }}
        >
          {sending
            ? <ActivityIndicator size="small" color={colors.accentFg} />
            : <Send size={16} color={input.trim() ? colors.accentFg : colors.light} strokeWidth={2} />
          }
        </TouchableOpacity>
      </View>

      {/* ── Block / Report modal stub ── */}
      <Modal
        visible={moreVisible}
        animationType="slide"
        presentationStyle="formSheet"
        onRequestClose={() => setMoreVisible(false)}
      >
        <View style={s.moreSheet}>
          <View style={s.moreHandle} />

          <TouchableOpacity accessibilityRole="button" style={s.moreRow} onPress={handleReport} activeOpacity={0.7}>
            <View style={[s.moreIcon, { backgroundColor: colors.warningBg }]}>
              <Flag size={16} color={colors.warningText} strokeWidth={1.8} />
            </View>
            <View style={{ flex: 1 }}>
              <Text style={s.moreRowTitle}>Report content</Text>
              <Text style={s.moreRowSub}>
                Flag this room for review by our moderation team.
              </Text>
            </View>
          </TouchableOpacity>

          <View style={s.moreDivider} />

          <TouchableOpacity accessibilityRole="button" style={s.moreRow} onPress={handleBlock} activeOpacity={0.7}>
            <View style={[s.moreIcon, { backgroundColor: colors.errorBg }]}>
              <UserX size={16} color={colors.destructive} strokeWidth={1.8} />
            </View>
            <View style={{ flex: 1 }}>
              <Text style={[s.moreRowTitle, { color: colors.destructive }]}>
                Block a user
              </Text>
              <Text style={s.moreRowSub}>
                Stop seeing messages from the other person in this chat.
              </Text>
            </View>
          </TouchableOpacity>

          <TouchableOpacity accessibilityRole="button"
            style={s.moreCancelBtn}
            onPress={() => setMoreVisible(false)}
            activeOpacity={0.8}
          >
            <Text style={s.moreCancelText}>Cancel</Text>
          </TouchableOpacity>
        </View>
      </Modal>

    </KeyboardView>
  )
}

// ─── Styles ───────────────────────────────────────────────────────────────────

function __gs_s(colors) {
  return StyleSheet.create({
  screen: { flex: 1, backgroundColor: colors.background },


  // Message area
  messagesScroll:  { flex: 1 },
  messagesContent: { paddingHorizontal: spacing.md, paddingTop: spacing.lg },

  centerState: { alignItems: 'center', paddingVertical: 48, gap: 12 },
  errorText:   { fontFamily: fonts.sans, fontSize: 13, color: colors.muted, textAlign: 'center', lineHeight: 20 },
  emptyIconBox: {
    width: 64, height: 64, borderRadius: 16,
    backgroundColor: colors.surface,
    alignItems: 'center', justifyContent: 'center',
    ...shadows.card,
  },
  emptyTitle: { fontFamily: fonts.serif, fontSize: 20, color: colors.textPrimary },
  emptySub:   { fontFamily: fonts.sans, fontSize: 13, color: colors.muted },

  // Bubbles
  bubbleWrap:      { marginBottom: 2, maxWidth: '78%' },
  bubbleWrapOwn:   { alignSelf: 'flex-end', alignItems: 'flex-end' },
  bubbleWrapOther: { alignSelf: 'flex-start', alignItems: 'flex-start' },

  senderName: {
    fontFamily: fonts.sansSemiBold, fontSize: 11,
    color: colors.muted, marginBottom: 3, marginLeft: 4,
  },

  bubbleRow:   { flexDirection: 'row', alignItems: 'center', gap: 2, maxWidth: '100%' },
  bubbleTouch: { flexShrink: 1 },
  bubble:      { borderRadius: 14, paddingHorizontal: 13, paddingVertical: 9, maxWidth: '100%' },
  bubbleOwn:   { backgroundColor: colors.accentBg, borderBottomRightRadius: 4 },
  bubbleOther: { backgroundColor: colors.surface, borderBottomLeftRadius: 4, ...shadows.card },

  bubbleText:      { fontFamily: fonts.sans, fontSize: 14, lineHeight: 20 },
  bubbleTextOwn:   { color: colors.accentFg },
  bubbleTextOther: { color: colors.textPrimary },

  bubbleTime:    { fontFamily: fonts.sans, fontSize: 11, color: colors.light, marginTop: 3, marginBottom: 10, marginLeft: 4 },
  bubbleTimeOwn: { marginLeft: 0, marginRight: 4, textAlign: 'right' },

  // Input bar
  inputBar: {
    flexDirection: 'row', alignItems: 'flex-end', gap: 10,
    backgroundColor: colors.surface,
    paddingHorizontal: spacing.md,
    paddingTop: 10,
    borderTopWidth: 1, borderTopColor: 'rgba(30,58,95,0.08)',
  },
  input: {
    flex: 1,
    fontFamily: fonts.sans, fontSize: 14,
    color: colors.textPrimary,
    backgroundColor: colors.surfaceAlt,
    borderRadius: radius.button,
    paddingHorizontal: 14,
    paddingTop: 10, paddingBottom: 10,
    maxHeight: 120,
    borderWidth: 1, borderColor: 'rgba(30,58,95,0.12)',
    lineHeight: 20,
  },
  sendBtn:         {
    width: 40, height: 40, borderRadius: 20,
    backgroundColor: colors.accentBg,
    alignItems: 'center', justifyContent: 'center', flexShrink: 0,
  },
  sendBtnDisabled: { backgroundColor: 'rgba(30,58,95,0.18)' },

  // More / block-report sheet
  moreSheet: {
    flex: 1, backgroundColor: colors.surface,
    paddingHorizontal: spacing.md, paddingTop: 16, paddingBottom: 32,
  },
  moreHandle: {
    width: 36, height: 4, borderRadius: 2,
    backgroundColor: 'rgba(30,58,95,0.14)',
    alignSelf: 'center', marginBottom: 24,
  },
  moreRow: {
    flexDirection: 'row', alignItems: 'center', gap: 14, paddingVertical: 14,
  },
  moreIcon: {
    width: 40, height: 40, borderRadius: 10,
    alignItems: 'center', justifyContent: 'center', flexShrink: 0,
  },
  moreRowTitle: { fontFamily: fonts.sansSemiBold, fontSize: 15, color: colors.textPrimary },
  moreRowSub:   { fontFamily: fonts.sans, fontSize: 12, color: colors.muted, marginTop: 2, lineHeight: 17 },
  moreDivider:  { height: 1, backgroundColor: 'rgba(30,58,95,0.07)' },
  moreCancelBtn: {
    marginTop: 24, alignItems: 'center', paddingVertical: 14,
    backgroundColor: colors.surfaceAlt, borderRadius: radius.button,
  },
  moreCancelText: { fontFamily: fonts.sansSemiBold, fontSize: 15, color: colors.textPrimary },
  })
}
