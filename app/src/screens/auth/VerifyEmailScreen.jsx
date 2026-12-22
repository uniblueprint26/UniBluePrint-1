import { useState } from 'react'
import {
  View, Text, TouchableOpacity, StyleSheet, ScrollView,
} from 'react-native'
import { useSafeAreaInsets } from 'react-native-safe-area-context'
import { Mail, CheckCircle, AlertCircle, ChevronLeft } from 'lucide-react-native'
import { useAuth } from '../../context/AuthContext'
import { fonts, spacing, radius } from '../../constants/theme'
import { useTheme } from '../../context/ThemeContext'
import { useLightBackgroundStatusBar } from '../../hooks/useStatusBarStyle'
import UBPLogo from '../../components/ui/UBPLogo'
import { useSafeGoBack } from '../../hooks/useSafeGoBack'

export default function VerifyEmailScreen({ route, navigation }) {
  const { colors } = useTheme()
  const styles = __gs_styles(colors)
  // Cream strip under the status bar — the global light icons are invisible
  // here without this (L3).
  useLightBackgroundStatusBar()
  const email = route?.params?.email || ''
  const [resending, setResending] = useState(false)
  const [resent, setResent] = useState(false)
  const [error, setError] = useState('')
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
      contentContainerStyle={[styles.scroll, { paddingTop: insets.top + 20, paddingBottom: insets.bottom + 32 }]}
      showsVerticalScrollIndicator={false}
    >
      <View style={[styles.header]}>
        <TouchableOpacity hitSlop={{ top: 6, bottom: 6, left: 6, right: 6 }}
          onPress={safeGoBack}
          style={styles.backBtn}
          activeOpacity={0.7}
          accessibilityRole="button"
          accessibilityLabel="Go back"
        >
          <ChevronLeft size={20} color={colors.chromeFg} strokeWidth={2} />
        </TouchableOpacity>
        <UBPLogo height={33} color={colors.chromeFg} />
      </View>

      <View style={styles.body}>
        <View style={styles.iconWrap}>
          {/* iconWrap's background is a fixed pale blue in both modes —
              needs a fixed dark icon color, not textPrimary (cream in dark
              mode, invisible against this still-pale background). */}
          <Mail size={40} color={colors.navy} />
        </View>

        <Text style={styles.title}>Check your inbox.</Text>
        <Text style={styles.sub}>
          We've sent a verification link to{'\n'}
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
          style={[styles.resendBtn, resending && { opacity: 0.7 }]}
          activeOpacity={0.8}
          onPress={handleResend}
          disabled={resending || resent}
        >
          <Text style={styles.resendBtnText}>
            {resending ? 'Sending…' : resent ? 'Email Resent' : 'Resend Verification Email'}
          </Text>
        </TouchableOpacity>
        )}

        <TouchableOpacity accessibilityRole="button"
          style={styles.signInBtn}
          activeOpacity={0.8}
          onPress={() => navigation.navigate('SignIn')}
        >
          <Text style={styles.signInBtnText}>Go to Sign In →</Text>
        </TouchableOpacity>
      </View>
    </ScrollView>
  )
}

function __gs_styles(colors) {
  return StyleSheet.create({
  screen: { flex: 1, backgroundColor: colors.background },
  scroll: { flexGrow: 1 },

  header: {
    backgroundColor: colors.chromeBg,
    paddingHorizontal: spacing.md,
    paddingTop: 20,
    paddingBottom: 32,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 14,
  },
  backBtn: {
    width: 32, height: 32, borderRadius: 16,
    backgroundColor: 'rgba(245,240,232,0.10)',
    borderWidth: 1, borderColor: 'rgba(245,240,232,0.16)',
    alignItems: 'center', justifyContent: 'center',
  },

  body: { paddingHorizontal: spacing.md, paddingTop: spacing.xl, alignItems: 'center' },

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
