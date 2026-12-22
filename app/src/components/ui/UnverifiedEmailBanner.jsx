import { useState } from 'react'
import { View, Text, TouchableOpacity, StyleSheet } from 'react-native'
import { useSafeAreaInsets } from 'react-native-safe-area-context'
import { AlertTriangle } from 'lucide-react-native'
import { fonts } from '../../constants/theme'
import { useAuth } from '../../context/AuthContext'
import { useTheme } from '../../context/ThemeContext'

// Neutral copy — this used to reference a "free trial ends September 30th"
// that doesn't exist (there is no free trial; Pricing offers a permanent
// Free plan alongside paid Pro/Premium). Kept as a plain function so a
// future real trial or promo window can swap the copy in one place again.
function bannerCopy() {
  return 'Your email is unverified. Verify it to secure your account and receive important Blueprint updates.'
}

/**
 * Persistent, non-dismissable banner for a signed-in user whose email is
 * unverified. Per the spec this must appear on every screen, every session,
 * until the email is verified, so it's rendered once at the top-level tab
 * navigator, not per-screen, and it renders nothing once verified rather
 * than offering a "don't show again" the user could opt out of.
 */
export default function UnverifiedEmailBanner() {
  const { user, resendVerification } = useAuth()
  const insets = useSafeAreaInsets()
  const { colors } = useTheme()
  const styles = makeStyles(colors)
  const [status, setStatus] = useState('idle') // 'idle' | 'sending' | 'sent' | 'error'

  if (!user) return null
  if (user.email_confirmed_at) return null

  async function handleResend() {
    if (status === 'sending') return
    setStatus('sending')
    try {
      await resendVerification(user.email)
      setStatus('sent')
      setTimeout(() => setStatus('idle'), 4000)
    } catch {
      setStatus('error')
      setTimeout(() => setStatus('idle'), 4000)
    }
  }

  const resendLabel = status === 'sending' ? 'Sending…' : status === 'sent' ? 'Sent ✓' : status === 'error' ? 'Try again' : 'Resend'

  return (
    // paddingTop covers the status bar itself, since this is the topmost
    // element on screen while it's visible — screens below it continue to
    // apply their own top inset unchanged, which trades a small amount of
    // extra whitespace under the banner for not having to touch every
    // screen's own layout individually.
    <View style={[styles.banner, { paddingTop: insets.top + 8 }]}>
      <AlertTriangle size={14} color={colors.warningText} strokeWidth={2} />
      <Text style={styles.text} numberOfLines={2}>{bannerCopy()}</Text>
      <TouchableOpacity accessibilityRole="button" onPress={handleResend} activeOpacity={0.7} style={styles.resendBtn} disabled={status === 'sending'}>
        <Text style={styles.resendText}>{resendLabel}</Text>
      </TouchableOpacity>
    </View>
  )
}

const makeStyles = (colors) => StyleSheet.create({
  banner: {
    flexDirection: 'row', alignItems: 'center', gap: 8,
    backgroundColor: colors.warningBg, borderBottomWidth: 1, borderBottomColor: colors.noticeBorder,
    paddingHorizontal: 14, paddingVertical: 8,
  },
  text: { flex: 1, fontFamily: fonts.sans, fontSize: 11.5, color: colors.warningText, lineHeight: 15 },
  resendBtn: { paddingHorizontal: 10, paddingVertical: 5, backgroundColor: colors.warningText, borderRadius: 6, flexShrink: 0 },
  resendText: { fontFamily: fonts.sansSemiBold, fontSize: 11, color: colors.warningBg },
})
