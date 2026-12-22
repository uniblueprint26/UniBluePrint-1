import DragSheet from '../ui/DragSheet'
import { useState } from 'react'
import { KeyboardAvoidingView, Modal, Platform, Text, TextInput, TouchableOpacity, View } from 'react-native'
import { Send, X } from 'lucide-react-native'
import Button from '../ui/Button'
import { useTheme } from '../../context/ThemeContext'
import { supabase } from '../../lib/supabase'
import { GENERAL_ENQUIRY_NAME, GENERAL_ENQUIRY_SLUG } from './elevationScreenData'
import { elevationScreenFm, elevationScreenStyles } from './elevationScreenStyles'

export function FindCoachModal({ visible, onClose, userId }) {
  const { colors } = useTheme()
  const fm = elevationScreenFm(colors)
  const [message, setMessage]   = useState('')
  const [sending, setSending]   = useState(false)
  const [sent, setSent]         = useState(false)
  const [errorMsg, setErrorMsg] = useState(null)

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
        coach_slug: GENERAL_ENQUIRY_SLUG,
        coach_name: GENERAL_ENQUIRY_NAME,
        message: message.trim() || null,
      })
      if (error) throw error
      setSent(true)
    } catch {
      setErrorMsg('Could not send your enquiry. Please try again.')
    } finally {
      setSending(false)
    }
  }

  function handleClose() {
    setMessage('')
    setSent(false)
    setErrorMsg(null)
    onClose()
  }

  return (
    <Modal visible={visible} transparent animationType="slide" onRequestClose={handleClose}>
      <KeyboardAvoidingView behavior={Platform.OS === 'ios' ? 'padding' : undefined} style={fm.backdrop}>
        <DragSheet onClose={handleClose} style={fm.sheet}>
          <View style={fm.headerRow}>
            <Text style={fm.title}>{sent ? 'Request sent' : 'Find Me A Coach'}</Text>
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
              <Text style={fm.sentText}>
                Your request has gone straight to the UniBlueprint team. They'll match you with a coach and follow up directly.
              </Text>
              <TouchableOpacity accessibilityRole="button" style={fm.doneBtn} activeOpacity={0.8} onPress={handleClose}>
                <Text style={fm.doneBtnText}>Done</Text>
              </TouchableOpacity>
            </View>
          ) : (
            <>
              <Text style={fm.sub}>
                Tell us what you're looking for, subject, sport, finance, or marketing coaching, and we'll match you with the right coach.
              </Text>
              <TextInput
                style={fm.input}
                placeholder="e.g. Looking for a Maths grind, twice a week…"
                placeholderTextColor={colors.light}
                value={message}
                onChangeText={setMessage}
                multiline
                numberOfLines={4}
                textAlignVertical="top"
              />
              {!!errorMsg && <Text style={fm.error}>{errorMsg}</Text>}
              <Button
                label="Send Request"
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

export function GroupHeader({ label, count, first }) {
  const { colors } = useTheme()
  const styles = elevationScreenStyles(colors)
  return (
    <View style={[styles.groupHeader, first && { marginTop: 8 }]}>
      <Text style={styles.groupLabel}>{label}</Text>
      <View style={styles.groupCountBadge}>
        <Text style={styles.groupCountText}>{count}</Text>
      </View>
    </View>
  )
}

// ─── Screen ───────────────────────────────────────────────────────────────────
