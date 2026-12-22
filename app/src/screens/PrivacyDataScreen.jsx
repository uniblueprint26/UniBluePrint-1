import { useEffect, useState } from 'react'
import { ScrollView, View, Text, TouchableOpacity, StyleSheet, Linking, ActivityIndicator, Alert, Share } from 'react-native'
import { useSafeAreaInsets } from 'react-native-safe-area-context'
import { Download, Trash2, ExternalLink, Clock, ShieldAlert } from 'lucide-react-native'
import Card from '../components/ui/Card'
import ScreenHeader from '../components/ui/ScreenHeader'
import { fonts, spacing, radius } from '../constants/theme'
import { useTheme } from '../context/ThemeContext'
import { useAuth } from '../context/AuthContext'
import { supabase } from '../lib/supabase'
import { WEBSITE_LINKS, MODERATION_EMAIL } from '../constants/site'
import { LEGAL_ENTITY_LINE } from '../constants/legal'
import { useSafeGoBack } from '../hooks/useSafeGoBack'

// Export and deletion are both immediate and self-service (GDPR Art. 17/20,
// and Apple Guideline 5.1.1(v) requires the deletion half specifically):
// export calls the export_my_gdpr_data() RPC and hands the result to the
// native share sheet; deletion calls the delete-account Edge Function, which
// uses the Auth Admin API to remove the account outright — every
// personal-data table cascade-deletes via its user_id FK the moment that
// happens (see migration 20260922090000_gdpr_self_service.sql). This screen
// still logs completed export requests into gdpr_requests so "YOUR
// REQUESTS" below has something to show; a deletion isn't logged there
// since that row would itself be cascade-deleted along with the account —
// the Edge Function writes to gdpr_deletion_log instead, which survives.
export default function PrivacyDataScreen({ navigation }) {
  const { colors } = useTheme()
  const styles = getStyles(colors)
  const insets = useSafeAreaInsets()
  const safeGoBack = useSafeGoBack(navigation)
  const { user, signOut } = useAuth()

  const [requests, setRequests] = useState([])
  const [loading, setLoading]   = useState(true)
  const [loadError, setLoadError] = useState(null)
  const [submitting, setSubmitting] = useState(null) // 'export' | 'deletion' | null

  async function loadRequests() {
    if (!user?.id) return
    setLoading(true)
    setLoadError(null)
    try {
      const { data, error } = await supabase
        .from('gdpr_requests')
        .select('id, request_type, status, requested_at')
        .eq('user_id', user.id)
        .order('requested_at', { ascending: false })
      if (error) throw error
      setRequests(data || [])
    } catch {
      // A dropped connection shouldn't leave this stuck spinning forever —
      // this screen's whole point is giving someone control over their
      // data, so a silent indefinite load here is worse than most.
      setLoadError('Could not load your requests.')
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => { loadRequests() }, [user?.id])

  async function handleExport() {
    if (submitting) return
    setSubmitting('export')
    try {
      const { data, error } = await supabase.rpc('export_my_gdpr_data')
      if (error) throw error

      const { data: logged } = await supabase
        .from('gdpr_requests')
        .insert({
          user_id: user.id,
          request_type: 'export',
          status: 'completed',
          processed_at: new Date().toISOString(),
          notes: 'Self-service export via app.',
        })
        .select('id, request_type, status, requested_at')
        .single()
      if (logged) setRequests(prev => [logged, ...prev])

      await Share.share({
        title: 'My UniBlueprint data',
        message: JSON.stringify(data ?? {}, null, 2),
      })
    } catch (err) {
      Alert.alert('Something went wrong', err?.message || 'Please try again, or contact us directly.')
    } finally {
      setSubmitting(null)
    }
  }

  async function handleDeleteAccount() {
    if (submitting) return
    setSubmitting('deletion')
    try {
      const { data, error } = await supabase.functions.invoke('delete-account')
      if (error) throw error
      if (data?.error) throw new Error(data.error)
      await signOut().catch(() => {})
      // No further navigation needed: the root navigator switches to the
      // signed-out flow automatically once the auth context's user becomes
      // null (see app/src/navigation/index.jsx).
    } catch (err) {
      Alert.alert('Something went wrong', err?.message || 'Please try again, or contact us directly.')
      setSubmitting(null)
    }
  }

  function confirmDeletion() {
    Alert.alert(
      'Delete your account',
      'This permanently and immediately deletes your UniBlueprint account and every piece of personal data attached to it. This cannot be undone. Continue?',
      [
        { text: 'Cancel', style: 'cancel' },
        { text: 'Delete Account', style: 'destructive', onPress: handleDeleteAccount },
      ],
    )
  }

  return (
    <View style={styles.screen}>
      <ScreenHeader
        variant="navy"
        onBack={safeGoBack}
        title="Privacy and Data"
        subtitle="Your rights over your personal data under GDPR."
        style={styles.header}
        titleStyle={styles.headerTitle}
      />

      <ScrollView style={styles.scrollView} contentContainerStyle={[styles.scroll, { paddingBottom: insets.bottom + 40 }]} showsVerticalScrollIndicator={false}>

        <TouchableOpacity accessibilityRole="button"
          style={styles.policyLink}
          activeOpacity={0.7}
          onPress={() => Linking.openURL(WEBSITE_LINKS.privacy)}
        >
          <Text style={styles.policyLinkText}>Read the full Privacy Policy</Text>
          <ExternalLink size={14} color={colors.textPrimary} strokeWidth={2} />
        </TouchableOpacity>

        <Card style={styles.actionCard}>
          <View style={styles.actionIconWrap}><ShieldAlert size={16} color={colors.textPrimary} /></View>
          <View style={{ flex: 1 }}>
            <Text style={styles.actionTitle}>Contact moderation</Text>
            <Text style={styles.actionSub}>{`Worried about a post, message or person? Use Report in the app, or email ${MODERATION_EMAIL}.`}</Text>
          </View>
          <TouchableOpacity
            style={styles.actionBtn}
            activeOpacity={0.8}
            onPress={() => Linking.openURL(`mailto:${MODERATION_EMAIL}?subject=${encodeURIComponent('UniBlueprint moderation')}`)}
            accessibilityRole="button"
            accessibilityLabel={`Email moderation at ${MODERATION_EMAIL}`}
          >
            <Text style={styles.actionBtnText}>Email</Text>
          </TouchableOpacity>
        </Card>

        <Card style={styles.actionCard}>
          <View style={styles.actionIconWrap}><Download size={16} color={colors.textPrimary} /></View>
          <View style={{ flex: 1 }}>
            <Text style={styles.actionTitle}>Get a copy of your data</Text>
            <Text style={styles.actionSub}>Export everything UniBlueprint holds about you, right away.</Text>
          </View>
          <TouchableOpacity accessibilityRole="button"
            style={styles.actionBtn}
            activeOpacity={0.8}
            onPress={handleExport}
            disabled={!!submitting}
          >
            {submitting === 'export'
              ? <ActivityIndicator size="small" color={colors.accentFg} />
              : <Text style={styles.actionBtnText}>Export</Text>}
          </TouchableOpacity>
        </Card>

        <Card style={[styles.actionCard, { borderColor: 'rgba(220,38,38,0.15)' }]}>
          <View style={[styles.actionIconWrap, { backgroundColor: 'rgba(220,38,38,0.08)' }]}>
            <Trash2 size={16} color={colors.destructive} />
          </View>
          <View style={{ flex: 1 }}>
            <Text style={styles.actionTitle}>Delete your account</Text>
            <Text style={styles.actionSub}>Immediately and permanently remove your account and personal data.</Text>
          </View>
          <TouchableOpacity accessibilityRole="button"
            style={[styles.actionBtn, styles.actionBtnDanger]}
            activeOpacity={0.8}
            onPress={confirmDeletion}
            disabled={!!submitting}
          >
            {submitting === 'deletion'
              ? <ActivityIndicator size="small" color={colors.destructive} />
              : <Text style={styles.actionBtnDangerText}>Delete</Text>}
          </TouchableOpacity>
        </Card>

        <Text style={styles.sectionEyebrow}>YOUR REQUESTS</Text>
        {loading ? (
          <ActivityIndicator size="small" color={colors.textPrimary} />
        ) : loadError ? (
          <View style={styles.errorBox}>
            <Text style={styles.errorText}>{loadError}</Text>
            <TouchableOpacity onPress={loadRequests} activeOpacity={0.7} style={styles.retryBtn} accessibilityRole="button">
              <Text style={styles.retryBtnText}>Retry</Text>
            </TouchableOpacity>
          </View>
        ) : requests.length === 0 ? (
          <Text style={styles.emptyText}>No requests submitted yet.</Text>
        ) : (
          <Card style={{ padding: 0 }}>
            {requests.map((r, i, arr) => (
              <View key={r.id} style={[styles.reqRow, i < arr.length - 1 && styles.divider]}>
                <Clock size={14} color={colors.muted} />
                <View style={{ flex: 1 }}>
                  <Text style={styles.reqTitle}>{r.request_type === 'export' ? 'Data export' : 'Account deletion'}</Text>
                  <Text style={styles.reqSub}>{new Date(r.requested_at).toLocaleDateString()}</Text>
                </View>
                <View style={[styles.statusChip, r.status === 'completed' && styles.statusChipDone]}>
                  <Text style={[styles.statusChipText, r.status === 'completed' && styles.statusChipTextDone]}>{r.status}</Text>
                </View>
              </View>
            ))}
          </Card>
        )}

        <Text style={styles.legalText}>{LEGAL_ENTITY_LINE}</Text>
      </ScrollView>
    </View>
  )
}

function getStyles(colors) {
  return StyleSheet.create({
  screen: { flex: 1, backgroundColor: colors.background },
  scrollView: { flex: 1 },
  header: { backgroundColor: colors.chromeBg, paddingHorizontal: spacing.md, paddingBottom: spacing.md },
  headerTitle: { fontFamily: fonts.serif, fontSize: 26, color: colors.chromeFg },

  scroll: { paddingHorizontal: spacing.md, paddingTop: spacing.lg },

  policyLink: {
    flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 8,
    paddingVertical: 12, marginBottom: spacing.lg,
    borderRadius: radius.button, borderWidth: 1, borderColor: 'rgba(30,58,95,0.12)',
  },
  policyLinkText: { fontFamily: fonts.sansMedium, fontSize: 13, color: colors.textPrimary },

  actionCard: { flexDirection: 'row', alignItems: 'center', gap: 12, marginBottom: 12 },
  actionIconWrap: {
    width: 36, height: 36, borderRadius: 10, backgroundColor: 'rgba(30,58,95,0.06)',
    alignItems: 'center', justifyContent: 'center', flexShrink: 0,
  },
  actionTitle: { fontFamily: fonts.sansSemiBold, fontSize: 14, color: colors.textPrimary, marginBottom: 2 },
  actionSub: { fontFamily: fonts.sans, fontSize: 12, color: colors.muted, lineHeight: 16 },
  // radius.button, not radius.pill — this was the one pill-shaped button
  // sitting alone among the rest of the app's square-cornered convention.
  actionBtn: { backgroundColor: colors.accentBg, borderRadius: radius.button, paddingHorizontal: 16, paddingVertical: 9, minWidth: 78, alignItems: 'center' },
  actionBtnText: { fontFamily: fonts.sansSemiBold, fontSize: 12, color: colors.accentFg },
  actionBtnDanger: { backgroundColor: 'rgba(220,38,38,0.08)' },
  actionBtnDangerText: { fontFamily: fonts.sansSemiBold, fontSize: 12, color: colors.destructive },

  sectionEyebrow: {
    fontFamily: fonts.sansSemiBold, fontSize: 11, color: colors.muted,
    letterSpacing: 0.8, textTransform: 'uppercase', marginTop: spacing.lg, marginBottom: 10,
  },
  emptyText: { fontFamily: fonts.sans, fontSize: 13, color: colors.muted, fontStyle: 'italic' },
  errorBox: {
    backgroundColor: 'rgba(220,38,38,0.08)', borderRadius: radius.button,
    padding: 14, flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: 12,
  },
  errorText: { flex: 1, fontFamily: fonts.sans, fontSize: 13, color: colors.destructive, lineHeight: 18 },
  retryBtn: { paddingHorizontal: 12, paddingVertical: 6, borderRadius: radius.pill, backgroundColor: 'rgba(220,38,38,0.1)' },
  retryBtnText: { fontFamily: fonts.sansSemiBold, fontSize: 12, color: colors.destructive },
  legalText: {
    fontFamily: fonts.sans, fontSize: 11, color: colors.light,
    textAlign: 'center', marginTop: spacing.xl, lineHeight: 16,
  },

  reqRow: { flexDirection: 'row', alignItems: 'center', gap: 10, padding: 14 },
  divider: { borderBottomWidth: 1, borderBottomColor: 'rgba(30,58,95,0.06)' },
  reqTitle: { fontFamily: fonts.sansSemiBold, fontSize: 13, color: colors.textPrimary },
  reqSub: { fontFamily: fonts.sans, fontSize: 11, color: colors.muted, marginTop: 2 },
  statusChip: { backgroundColor: 'rgba(30,58,95,0.06)', borderRadius: radius.badge, paddingHorizontal: 9, paddingVertical: 4 },
  statusChipDone: { backgroundColor: colors.successBg },
  statusChipText: { fontFamily: fonts.sansSemiBold, fontSize: 11, color: colors.muted, textTransform: 'capitalize' },
  statusChipTextDone: { color: colors.success },
  })
}
