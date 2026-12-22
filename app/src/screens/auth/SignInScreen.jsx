import { useState } from 'react'
import {
  View, Text, TextInput, TouchableOpacity,
  StyleSheet, KeyboardAvoidingView, Platform, ScrollView,
} from 'react-native'
import { useSafeAreaInsets } from 'react-native-safe-area-context'
import { Mail, Lock, Eye, EyeOff, AlertCircle, ChevronLeft } from 'lucide-react-native'
import { useAuth } from '../../context/AuthContext'
import { fonts, spacing, radius, shadows } from '../../constants/theme'
import { useTheme } from '../../context/ThemeContext'
import UBPLogo from '../../components/ui/UBPLogo'
import { useSafeGoBack } from '../../hooks/useSafeGoBack'

export default function SignInScreen({ navigation }) {
  const { colors } = useTheme()
  const styles = __gs_styles(colors)
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [showPw, setShowPw] = useState(false)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')
  const insets = useSafeAreaInsets()
  const { signIn } = useAuth()
  const safeGoBack = useSafeGoBack(navigation, 'Welcome')

  async function handleSignIn() {
    if (!email || !password) {
      setError('Please enter your email and password.')
      return
    }
    setError('')
    setLoading(true)
    try {
      await signIn(email.trim(), password)
    } catch (err) {
      setError(err.message || 'Invalid email or password. Please try again.')
    } finally {
      setLoading(false)
    }
  }

  return (
    <KeyboardAvoidingView
      style={styles.screen}
      behavior={Platform.OS === 'ios' ? 'padding' : undefined}
    >
      <ScrollView
        style={{ flex: 1 }}
        contentContainerStyle={[styles.scroll, { paddingBottom: insets.bottom + 32 }]}
        keyboardShouldPersistTaps="handled"
        showsVerticalScrollIndicator={false}
      >
        <View style={[styles.header, { paddingTop: insets.top + 20 }]}>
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
          <Text style={styles.title}>Welcome back.</Text>
          <Text style={styles.sub}>Sign in to your account to continue.</Text>

          {!!error && (
            <View style={styles.errorBanner}>
              <AlertCircle size={15} color={colors.errorText} />
              <Text style={styles.errorText}>{error}</Text>
            </View>
          )}

          <View style={styles.field}>
            <Text style={styles.label}>Email address</Text>
            <View style={styles.inputWrap}>
              <Mail size={16} color={colors.muted} style={{ marginRight: 10 }} />
              <TextInput
                accessibilityLabel="Email address"
                style={styles.input}
                placeholder="you@example.com"
                placeholderTextColor={colors.light}
                value={email}
                onChangeText={setEmail}
                keyboardType="email-address"
                autoCapitalize="none"
                autoComplete="email"
              />
            </View>
          </View>

          <View style={styles.field}>
            <View style={styles.labelRow}>
              <Text style={styles.label}>Password</Text>
              <TouchableOpacity accessibilityRole="button" activeOpacity={0.7} onPress={() => navigation.navigate('ForgotPassword')}>
                <Text style={styles.forgotLink}>Forgot password?</Text>
              </TouchableOpacity>
            </View>
            <View style={styles.inputWrap}>
              <Lock size={16} color={colors.muted} style={{ marginRight: 10 }} />
              <TextInput
                accessibilityLabel="Password"
                style={[styles.input, { flex: 1 }]}
                placeholder="••••••••"
                placeholderTextColor={colors.light}
                value={password}
                onChangeText={setPassword}
                secureTextEntry={!showPw}
                autoComplete="password"
              />
              <TouchableOpacity
                onPress={() => setShowPw(!showPw)}
                activeOpacity={0.7}
                accessibilityRole="button"
                accessibilityLabel={showPw ? 'Hide password' : 'Show password'}
                accessibilityState={{ selected: showPw }}
              >
                {showPw
                  ? <EyeOff size={16} color={colors.muted} />
                  : <Eye size={16} color={colors.muted} />}
              </TouchableOpacity>
            </View>
          </View>

          <TouchableOpacity accessibilityRole="button"
            style={[styles.primaryBtn, loading && { opacity: 0.7 }]}
            activeOpacity={0.8}
            onPress={handleSignIn}
            disabled={loading}
          >
            <Text style={styles.primaryBtnText}>{loading ? 'Signing in…' : 'Sign In'}</Text>
          </TouchableOpacity>

          <View style={styles.divider}>
            <View style={styles.dividerLine} />
            <Text style={styles.dividerText}>or</Text>
            <View style={styles.dividerLine} />
          </View>

          <TouchableOpacity accessibilityRole="button"
            style={styles.secondaryBtn}
            activeOpacity={0.8}
            onPress={() => navigation.navigate('SignUp')}
          >
            <Text style={styles.secondaryBtnText}>Create an Account</Text>
          </TouchableOpacity>

          <TouchableOpacity accessibilityRole="button"
            style={styles.textBackBtn}
            activeOpacity={0.7}
            onPress={() => navigation.navigate('Welcome')}
          >
            <Text style={styles.textBackBtnText}>← Back to Welcome</Text>
          </TouchableOpacity>
        </View>
      </ScrollView>
    </KeyboardAvoidingView>
  )
}

function __gs_styles(colors) {
  return StyleSheet.create({
  screen: { flex: 1, backgroundColor: colors.background },
  scroll: { flexGrow: 1 },

  header: {
    backgroundColor: colors.chromeBg,
    paddingHorizontal: spacing.md,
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

  body: { paddingHorizontal: spacing.md, paddingTop: spacing.xl },

  title: { fontFamily: fonts.serif, fontSize: 34, color: colors.textPrimary },
  sub: { fontFamily: fonts.sans, fontSize: 15, color: colors.muted, marginTop: 6, lineHeight: 22 },

  errorBanner: {
    flexDirection: 'row', alignItems: 'flex-start', gap: 10,
    backgroundColor: colors.errorBg, borderRadius: radius.button,
    borderWidth: 1, borderColor: '#FCA5A5',
    padding: 12, marginTop: spacing.md,
  },
  errorText: { fontFamily: fonts.sans, fontSize: 13, color: colors.errorText, flex: 1, lineHeight: 19 },

  field: { marginTop: spacing.lg },
  label: { fontFamily: fonts.sansSemiBold, fontSize: 13, color: colors.textPrimary, marginBottom: 8 },
  labelRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 8 },
  forgotLink: { fontFamily: fonts.sansMedium, fontSize: 13, color: colors.textPrimary },

  inputWrap: {
    flexDirection: 'row', alignItems: 'center',
    backgroundColor: colors.surface, borderRadius: radius.button,
    paddingHorizontal: 14, height: 52,
    borderWidth: 1, borderColor: 'rgba(30,58,95,0.12)',
    ...shadows.card,
  },
  input: { flex: 1, fontFamily: fonts.sans, fontSize: 15, color: colors.textPrimary },

  primaryBtn: {
    backgroundColor: colors.accentBg, borderRadius: radius.button,
    height: 54, alignItems: 'center', justifyContent: 'center',
    marginTop: spacing.xl,
  },
  primaryBtnText: { fontFamily: fonts.sansSemiBold, fontSize: 16, color: colors.accentFg },

  divider: { flexDirection: 'row', alignItems: 'center', gap: 12, marginTop: spacing.lg },
  dividerLine: { flex: 1, height: 1, backgroundColor: 'rgba(30,58,95,0.1)' },
  dividerText: { fontFamily: fonts.sans, fontSize: 13, color: colors.muted },

  secondaryBtn: {
    borderWidth: 1.5, borderColor: colors.accentBg, borderRadius: radius.button,
    height: 52, alignItems: 'center', justifyContent: 'center',
    marginTop: spacing.sm,
  },
  secondaryBtnText: { fontFamily: fonts.sansSemiBold, fontSize: 15, color: colors.textPrimary },

  // L12: this used to be a second `backBtn`/`backBtnText` key in the same
  // StyleSheet as the round header chevron above, silently overriding it —
  // the chevron lost its 32px circle and picked up this rule's
  // `marginTop: 24`, misaligning it next to the logo.
  textBackBtn: { alignItems: 'center', marginTop: spacing.lg },
  textBackBtnText: { fontFamily: fonts.sansMedium, fontSize: 13, color: colors.muted },
  })
}
