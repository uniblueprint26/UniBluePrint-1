import { useState } from 'react'
import {
  View, Text, TouchableOpacity, StyleSheet, ScrollView,
} from 'react-native'
import { useSafeAreaInsets } from 'react-native-safe-area-context'
import { Mail, CheckCircle, AlertCircle } from 'lucide-react-native'
import { useAuth } from '../../context/AuthContext'
import { fonts, spacing, radius } from '../../constants/theme'
import { useTheme } from '../../context/ThemeContext'
import AuthBar from '../../components/auth/AuthBar'
import { useLightBackgroundStatusBar } from '../../hooks/useStatusBarStyle'
import { useSafeGoBack } from '../../hooks/useSafeGoBack'

export default function VerifyEmailScreen({ route, navigation }) {
  const { colors } = useTheme()
  const styles = __gs_styles(colors)
  // Cream strip under the status bar — the global light icons are invisible
  // here without this (L3).
  useLightBackgroundStatusBar()
  const email = route?.params?.email || ''
  const fromSignIn = !!route?.params?.fromSignIn
  const [resending, setResending] = useState(false)
  const [resent, setResent] = useState(false)
  const [error, setError] = useState('')
  // Sent here from sign in: asking for a new link is the main thing to do.
  const needsLink = fromSignIn && !resent
  const insets = useSafeAreaInsets()
  const { resendVerification } = useAuth()
  const safeGoBack = useSafeGoBack(navigation, 'SignUp')

  async function handleResend() {
    if (!email) return
    setError('')
    setResending(true)
    try {
      await resendVerification(email)
      setResent(true)
    } catch (err) {
      setError(err.message || 'Could not resend. Please try again.')
    } finally {
      setResending(false)
    }
  }

  return (
    <ScrollView
      style={styles.screen}
      contentContainerStyle={[styles.scroll, { paddingBottom: insets.bottom + 32 }]}
      showsVerticalScrollIndicator={false}
    >
      <AuthBar onBack={safeGoBack} />

      <View style={styles.body}>
        <View style={styles.iconWrap}>
          <Mail size={40} color={colors.textPrimary} />
        </View>

        <Text style={styles.title}>{needsLink ? 'Confirm your email.' : 'Check your inbox.'}</Text>
        <Text style={styles.sub}>
          {needsLink ? 'Your email is not confirmed yet. Tap the button and we will send a new link to' : "We've sent a verification link to"}{'\n'}
          <Text style={styles.emailText}>{email || 'your email address'}</Text>
          {'\n\n'}Click the link in the email to activate your account before signing in.
        </Text>

        {!!error && (
          <View style={styles.errorBanner}>
            <AlertCircle size={15} color={colors.errorText} />
            <Text style={styles.errorText}>{error}</Text>
          </View>
        )}

        {resent && (
          <View style={styles.successBanner}>
            <CheckCircle size={15} color={colors.success} />
            <Text style={styles.successText}>Verification email resent successfully.</Text>
          </View>
        )}

        {!!email && (
        <TouchableOpacity accessibilityRole="button"
          style={[needsLink ? styles.signInBtn : styles.resendBtn, needsLink && { marginTop: spacing.xl }, resending && { opacity: 0.7 }]}
          activeOpacity={0.8}
          onPress={handleResend}
          disabled={resending || resent}
        >
          <Text style={needsLink ? styles.signInBtnText : styles.resendBtnText}>
            {resending ? 'Sending…' : resent ? 'Email Resent' : fromSignIn ? 'Send a new link' : 'Resend Verification Email'}
          </Text>
        </TouchableOpacity>
        )}

        <TouchableOpacity accessibilityRole="button"
          style={needsLink ? [styles.resendBtn, { marginTop: spacing.sm }] : styles.signInBtn}
          activeOpacity={0.8}
          onPress={() => navigation.navigate('SignIn')}
        >
          <Text style={needsLink ? styles.resendBtnText : styles.signInBtnText}>Go to Sign In →</Text>
        </TouchableOpacity>
      </View>
    </ScrollView>
  )
}

function __gs_styles(colors) {
  return StyleSheet.create({
  screen: { flex: 1, backgroundColor: colors.background },
  scroll: { flexGrow: 1 },


  body: { paddingHorizontal: spacing.md, paddingTop: spacing.md, alignItems: 'center' },

  iconWrap: {
    width: 80, height: 80, borderRadius: 40,
    backgroundColor: colors.infoTint,
    alignItems: 'center', justifyContent: 'center',
    marginBottom: spacing.lg,
  },

  title: { fontFamily: fonts.serif, fontSize: 34, color: colors.textPrimary, textAlign: 'center' },
  sub: {
    fontFamily: fonts.sans, fontSize: 15, color: colors.muted,
    marginTop: 10, lineHeight: 24, textAlign: 'center',
  },
  emailText: { fontFamily: fonts.sansSemiBold, color: colors.textPrimary },

  errorBanner: {
    flexDirection: 'row', alignItems: 'flex-start', gap: 10,
    backgroundColor: colors.errorBg, borderRadius: radius.button,
    borderWidth: 1, borderColor: '#FCA5A5',
    padding: 12, marginTop: spacing.lg, alignSelf: 'stretch',
  },
  errorText: { fontFamily: fonts.sans, fontSize: 13, color: colors.errorText, flex: 1, lineHeight: 19 },

  successBanner: {
    flexDirection: 'row', alignItems: 'center', gap: 10,
    backgroundColor: colors.successBg, borderRadius: radius.button,
    borderWidth: 1, borderColor: colors.successBorder,
    padding: 12, marginTop: spacing.lg, alignSelf: 'stretch',
  },
  successText: { fontFamily: fonts.sansMedium, fontSize: 13, color: colors.success, flex: 1 },

  resendBtn: {
    borderWidth: 1.5, borderColor: colors.accentBg, borderRadius: radius.button,
    height: 52, alignItems: 'center', justifyContent: 'center',
    marginTop: spacing.xl, alignSelf: 'stretch',
  },
  resendBtnText: { fontFamily: fonts.sansSemiBold, fontSize: 15, color: colors.textPrimary },

  signInBtn: {
    backgroundColor: colors.accentBg, borderRadius: radius.button,
    height: 54, alignItems: 'center', justifyContent: 'center',
    marginTop: spacing.sm, alignSelf: 'stretch',
  },
  signInBtnText: { fontFamily: fonts.sansSemiBold, fontSize: 15, color: colors.accentFg },
  })
}
