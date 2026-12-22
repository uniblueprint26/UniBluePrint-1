import DragSheet from '../ui/DragSheet'
import { useState } from 'react'
import { KeyboardAvoidingView, Modal, Platform, Text, TextInput, TouchableOpacity, View } from 'react-native'
import { Send, Star, X } from 'lucide-react-native'
import { useTheme } from '../../context/ThemeContext'
import { supabase } from '../../lib/supabase'
import { coachSlug } from '../../screens/ElevationScreen'
import SharePrompt from '../feed/SharePrompt'
import Button from '../ui/Button'
import { coachProfileM } from './coachProfileStyles'

export function EnquiryModal({ visible, onClose, coach, userId, onSent, navigation }) {
  const { colors } = useTheme()
  const m = coachProfileM(colors)
  const [message, setMessage]   = useState('')
  const [sending, setSending]   = useState(false)
  const [sent, setSent]         = useState(false)
  const [errorMsg, setErrorMsg] = useState(null)
  const [sharePromptText, setSharePromptText] = useState('')
  const [sharePromptDismissed, setSharePromptDismissed] = useState(false)

  async function submit() {
    if (!userId) {
      setErrorMsg('Please sign in to send a booking enquiry.')
      return
    }
    setSending(true)
    setErrorMsg(null)
    try {
      const { error } = await supabase.from('coach_enquiries').insert({
        user_id: userId,
        coach_slug: coachSlug(coach.id),
        coach_name: coach.name,
        message: message.trim() || null,
      })
      if (error) throw error
      setSent(true)
      onSent?.()
      // Best-effort: pick up the coach's own share-prompt copy, if they set
      // one in their Studio profile settings. Silently falls back to the
      // platform default when the coach isn't a linked platform user yet,
      // or hasn't written one.
      supabase
        .from('coach_profiles')
        .select('share_prompt_text')
        .eq('coach_slug', coachSlug(coach.id))
        .maybeSingle()
        .then(({ data }) => setSharePromptText(data?.share_prompt_text || ''))
        .catch(() => {})
    } catch {
      setErrorMsg('Could not send your enquiry. Please try again, or contact the coach directly below.')
    } finally {
      setSending(false)
    }
  }

  function handleClose() {
    setMessage('')
    setSent(false)
    setErrorMsg(null)
    setSharePromptText('')
    setSharePromptDismissed(false)
    onClose()
  }

  return (
    <Modal visible={visible} transparent animationType="slide" onRequestClose={handleClose}>
      <KeyboardAvoidingView
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}
        style={m.backdrop}
      >
        <DragSheet onClose={handleClose} style={m.sheet}>
          <View style={m.headerRow}>
            <Text style={m.title}>{sent ? 'Enquiry sent' : `Enquire with ${coach.name}`}</Text>
            <TouchableOpacity
              onPress={handleClose}
              activeOpacity={0.7}
              hitSlop={{ top: 10, bottom: 10, left: 10, right: 10 }}
              accessibilityRole="button"
              accessibilityLabel="Close"
            >
              <X size={18} color={colors.muted} />
            </TouchableOpacity>
          </View>

          {sent ? (
            <View style={{ paddingVertical: 20 }}>
              <Text style={m.sentText}>
                Your enquiry has gone straight to {coach.name} and the UniBlueprint team. They'll follow up with you directly.
              </Text>
              <SharePrompt
                visible={!sharePromptDismissed}
                text={sharePromptText}
                fallbackText={`Just enquired with ${coach.name}, tell your feed about it!`}
                prefill={{
                  initialTab: 'thread',
                  initialMood: 'buzzing',
                  initialText: `Just reached out to ${coach.name} on UniBlueprint 🙌`,
                }}
                onShare={(prefill) => { handleClose(); navigation.navigate('Composer', prefill) }}
                onDismiss={() => setSharePromptDismissed(true)}
              />
              <TouchableOpacity accessibilityRole="button" style={m.doneBtn} activeOpacity={0.8} onPress={handleClose}>
                <Text style={m.doneBtnText}>Done</Text>
              </TouchableOpacity>
            </View>
          ) : (
            <>
              <Text style={m.sub}>
                Tell {coach.name} a bit about what you're looking for. This goes directly to them and the UniBlueprint team.
              </Text>
              <TextInput
                style={m.input}
                placeholder="e.g. I'd like to enquire about the 8-week package, starting availability…"
                placeholderTextColor={colors.light}
                value={message}
                onChangeText={setMessage}
                multiline
                numberOfLines={4}
                textAlignVertical="top"
              />
              {!!errorMsg && <Text style={m.error}>{errorMsg}</Text>}
              <Button
                label="Send Enquiry"
                icon={Send}
                onPress={submit}
                variant="primary"
                loading={sending}
              />
            </>
          )}
        </DragSheet>
      </KeyboardAvoidingView>
    </Modal>
  )
}

// ── Rate Coach Modal ─────────────────────────────────────────────────────────
// Writes a real row to coach_ratings — self-initiated (no booking system to
// gate it on, matches the enquire-not-book model), one rating per user per
// coach. onRated tells the parent screen so it can swap the button for a
// "you rated this coach" state without a re-fetch.
export function RateCoachModal({ visible, onClose, coach, userId, onRated }) {
  const { colors } = useTheme()
  const m = coachProfileM(colors)
  const [stars, setStars]       = useState(0)
  const [comment, setComment]   = useState('')
  const [sending, setSending]   = useState(false)
  const [sent, setSent]         = useState(false)
  const [errorMsg, setErrorMsg] = useState(null)

  async function submit() {
    if (!userId || !stars) return
    setSending(true)
    setErrorMsg(null)
    try {
      const { error } = await supabase.from('coach_ratings').insert({
        coach_slug: coachSlug(coach.id),
        user_id: userId,
        rating: stars,
        comment: comment.trim() || null,
      })
      if (error) throw error
      setSent(true)
      onRated(stars)
    } catch {
      setErrorMsg('Could not save your rating. Please try again.')
    } finally {
      setSending(false)
    }
  }

  function handleClose() {
    setStars(0)
    setComment('')
    setSent(false)
    setErrorMsg(null)
    onClose()
  }

  return (
    <Modal visible={visible} transparent animationType="slide" onRequestClose={handleClose}>
      <KeyboardAvoidingView
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}
        style={m.backdrop}
      >
        <DragSheet onClose={handleClose} style={m.sheet}>
          <View style={m.headerRow}>
            <Text style={m.title}>{sent ? 'Thanks for rating' : `Rate ${coach.name}`}</Text>
            <TouchableOpacity
              onPress={handleClose}
              activeOpacity={0.7}
              hitSlop={{ top: 10, bottom: 10, left: 10, right: 10 }}
              accessibilityRole="button"
              accessibilityLabel="Close"
            >
              <X size={18} color={colors.muted} />
            </TouchableOpacity>
          </View>

          {sent ? (
            <View style={{ paddingVertical: 20 }}>
              <Text style={m.sentText}>
                Your rating helps other members choose the right coach.
              </Text>
              <TouchableOpacity accessibilityRole="button" style={m.doneBtn} activeOpacity={0.8} onPress={handleClose}>
                <Text style={m.doneBtnText}>Done</Text>
              </TouchableOpacity>
            </View>
          ) : (
            <>
              <Text style={m.sub}>How was your experience with {coach.name}?</Text>
              <View style={m.starRow}>
                {[1, 2, 3, 4, 5].map(n => (
                  <TouchableOpacity
                    key={n}
                    onPress={() => setStars(n)}
                    activeOpacity={0.7}
                    hitSlop={{ top: 8, bottom: 8, left: 6, right: 6 }}
                    accessibilityRole="button"
                    accessibilityLabel={`Rate ${n} star${n === 1 ? '' : 's'}`}
                    accessibilityState={{ selected: n <= stars }}
                  >
                    <Star size={32} color="#F59E0B" fill={n <= stars ? '#F59E0B' : 'transparent'} strokeWidth={1.5} />
                  </TouchableOpacity>
                ))}
              </View>
              <TextInput
                style={m.input}
                placeholder="Optional: say a bit more about your experience…"
                placeholderTextColor={colors.light}
                value={comment}
                onChangeText={setComment}
                multiline
                numberOfLines={3}
                textAlignVertical="top"
              />
              {!!errorMsg && <Text style={m.error}>{errorMsg}</Text>}
              <Button
                label="Submit Rating"
                onPress={submit}
                variant="primary"
                loading={sending}
                disabled={!stars}
              />
            </>
          )}
        </DragSheet>
      </KeyboardAvoidingView>
    </Modal>
  )
}
