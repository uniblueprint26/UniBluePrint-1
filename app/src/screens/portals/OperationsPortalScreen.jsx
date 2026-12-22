import DragSheet from '../../components/ui/DragSheet'
import { useEffect, useState } from 'react'
import { View, Text, StyleSheet, ScrollView, TouchableOpacity, Alert, Modal, TextInput, KeyboardAvoidingView, Platform, ActivityIndicator } from 'react-native'
import { useSafeAreaInsets } from 'react-native-safe-area-context'
import { Inbox, ShieldAlert, MessageSquare, Check, X, RotateCcw, Clock, CheckCircle2, Receipt, ArrowRight } from 'lucide-react-native'

import Card from '../../components/ui/Card'
import ScreenHeader from '../../components/ui/ScreenHeader'
import StatTile from '../../components/ui/StatTile'
import PartnerTieringAdmin from '../../components/portals/PartnerTieringAdmin'
import SwitchesPanel from '../../components/portals/SwitchesPanel'
import { fonts, spacing, radius } from '../../constants/theme'
import { useTheme } from '../../context/ThemeContext'
import { formatNumber } from '../../utils/formatNumber'
import { useAuth } from '../../context/AuthContext'
import { supabase } from '../../lib/supabase'

const GDPR_LABELS = {
  export: 'Data export', deletion: 'Account deletion',
  correction: 'Data correction', restriction: 'Restrict processing',
}

export default function OperationsPortalScreen({ navigation }) {
  const { colors } = useTheme()
  const styles = __gs_styles(colors)
  const insets = useSafeAreaInsets()
  const { setPortalMode, user } = useAuth()

  const [ticketLookupId, setTicketLookupId] = useState('')

  const [queue, setQueue] = useState(null)
  const [queueLoading, setQueueLoading] = useState(true)
  const [queueError, setQueueError] = useState(null)
  const [gdprRequests, setGdprRequests] = useState([])
  const [gdprLoading, setGdprLoading] = useState(true)
  const [gdprError, setGdprError] = useState(null)
  const [enquiries, setEnquiries] = useState([])
  const [enquiriesLoading, setEnquiriesLoading] = useState(true)
  const [enquiriesError, setEnquiriesError] = useState(null)
  const [markingDone, setMarkingDone] = useState(null) // the request being actioned, or null
  const [doneNote, setDoneNote] = useState('')
  const [savingDone, setSavingDone] = useState(false)

  function backToMyBlueprint() {
    setPortalMode('personal')
    // React Navigation v7's navigate() pushes rather than pops, which would
    // grow the stack on every switch; popTo returns to the existing HomeMain.
    navigation.popTo('HomeMain')
  }

  async function loadQueue() {
    setQueueLoading(true)
    setQueueError(null)
    const { data, error } = await supabase.rpc('get_ops_queue_snapshot')
    if (error) {
      setQueueError('Could not load the request queue.')
      setQueueLoading(false)
      return
    }
    setQueue(data?.[0] || null)
    setQueueLoading(false)
  }

  async function loadEnquiries() {
    setEnquiriesLoading(true)
    setEnquiriesError(null)
    const { data, error } = await supabase
      .from('coach_enquiries')
      .select('id, coach_name, status, created_at')
      .order('created_at', { ascending: false })
      .limit(10)
    if (error) {
      setEnquiriesError('Could not load coach enquiries.')
      setEnquiriesLoading(false)
      return
    }
    setEnquiries(data || [])
    setEnquiriesLoading(false)
  }

  async function loadGdpr() {
    setGdprLoading(true)
    setGdprError(null)
    const { data, error } = await supabase
      .from('gdpr_requests')
      .select('id, request_type, status, requested_at, due_at, name, email, user_id')
      .eq('status', 'pending')
      .order('due_at', { ascending: true })
      .limit(10)
    // A statutory DSAR backlog must never be silently hidden behind an
    // "empty" state — a failed load (RLS, network) is tracked and shown
    // distinctly from "nothing pending", never conflated with it.
    if (error) {
      setGdprError(error.message || 'Could not load GDPR requests.')
      setGdprLoading(false)
      return
    }
    setGdprRequests(data || [])
    setGdprLoading(false)
  }

  // Opens TicketDetailScreen directly by submission id — that screen already
  // has the Refund action (foundation_refund_flow.sql), but there's no
  // "browse all submissions" admin list anywhere in the app yet to get a
  // ticket id from in the first place. Operations already has RLS read
  // access to any submission row, so once Operations has an id in hand
  // (from a student complaint, a Handler's "Flag to Operations" note, etc.)
  // this is the smallest way to actually get there — not a substitute for a
  // real submissions browser, which is a bigger piece of work than tonight's
  // refund flow on its own.
  function openTicketLookup() {
    const id = ticketLookupId.trim()
    if (!id) return
    navigation.navigate('TicketDetail', { ticketId: id })
  }

  function openMarkDone(req) {
    setDoneNote('')
    setMarkingDone(req)
  }

  async function confirmMarkDone() {
    if (!markingDone || savingDone) return
    setSavingDone(true)
    const { error } = await supabase
      .from('gdpr_requests')
      .update({
        status: 'completed',
        processed_at: new Date().toISOString(),
        processed_by: user?.id,
        notes: doneNote.trim() || null,
      })
      .eq('id', markingDone.id)
    setSavingDone(false)
    if (!error) {
      setGdprRequests(prev => prev.filter(r => r.id !== markingDone.id))
      setMarkingDone(null)
    } else {
      Alert.alert('Something went wrong', 'Please try again.')
    }
  }

  useEffect(() => {
    // Three independent loads (own loading/error state each, like loadGdpr)
    // so a failure or slow connection on one never hides or blocks the others.
    loadQueue()
    loadGdpr()
    loadEnquiries()
  }, [])

  return (
    <View style={styles.screen}>
      <ScreenHeader
        variant="navy"
        eyebrow="OPERATIONS DASHBOARD"
        exitTo={{ label: 'My Blueprint', onPress: backToMyBlueprint }}
        title="Operations Queue"
        style={styles.header}
        titleStyle={styles.headerTitle}
      />

      <ScrollView
        automaticallyAdjustKeyboardInsets
        keyboardShouldPersistTaps="handled"
        style={styles.scrollView}
        contentContainerStyle={[styles.scroll, { paddingBottom: insets.bottom + 40 }]}
        showsVerticalScrollIndicator={false}
      >
        <View style={styles.sectionRow}>
          <Text style={styles.sectionEyebrow}>SWITCHES</Text>
        </View>
        <SwitchesPanel />

        <View style={[styles.sectionRow, { marginTop: spacing.xl }]}>
          <Inbox size={14} color={colors.textPrimary} />
          <Text style={styles.sectionEyebrow}>REQUEST QUEUE</Text>
        </View>
        <Card style={styles.queueCard}>
          {queueLoading ? (
            <View style={styles.gdprStateRow}>
              <ActivityIndicator size="small" color={colors.textPrimary} />
              <Text style={styles.gdprStateText}>Loading request queue…</Text>
            </View>
          ) : queueError ? (
            <View style={styles.gdprStateRow}>
              <View style={{ flex: 1 }}>
                <Text style={styles.gdprErrorText}>{queueError}</Text>
              </View>
              <TouchableOpacity accessibilityRole="button" style={styles.retryBtn} activeOpacity={0.8} onPress={loadQueue}>
                <RotateCcw size={13} color={colors.textPrimary} strokeWidth={2} />
                <Text style={styles.retryBtnText}>Retry</Text>
              </TouchableOpacity>
            </View>
          ) : (
            <>
              <View style={styles.queueRow}>
                <StatTile
                  icon={Inbox} iconBg={colors.infoTint} iconColor={colors.textPrimary}
                  value={queue?.queued != null ? formatNumber(queue.queued) : 'n/a'} label="Queued" border
                />
                <StatTile
                  icon={Clock} iconBg="#FEF9C3" iconColor={colors.goldDeep}
                  value={queue?.in_progress != null ? formatNumber(queue.in_progress) : 'n/a'} label="In Progress" border
                />
                <StatTile
                  icon={CheckCircle2} iconBg={colors.successBg} iconColor={colors.success}
                  value={queue?.completed_today != null ? formatNumber(queue.completed_today) : 'n/a'} label="Completed Today"
                />
              </View>
              <View style={styles.urgencyRow}>
                <View style={[styles.urgencyDot, { backgroundColor: colors.destructive }]} />
                <Text style={styles.urgencyText}>{formatNumber(queue?.red_count ?? 0)} red</Text>
                <View style={[styles.urgencyDot, { backgroundColor: '#F59E0B' }]} />
                <Text style={styles.urgencyText}>{formatNumber(queue?.amber_count ?? 0)} amber</Text>
                <View style={[styles.urgencyDot, { backgroundColor: colors.success }]} />
                <Text style={styles.urgencyText}>{formatNumber(queue?.green_count ?? 0)} green</Text>
              </View>
            </>
          )}
        </Card>

        <View style={[styles.sectionRow, { marginTop: spacing.xl }]}>
          <Receipt size={14} color={colors.textPrimary} />
          <Text style={styles.sectionEyebrow}>FOUNDATION PAYMENTS: OPEN A TICKET</Text>
        </View>
        <Card style={styles.lookupCard}>
          <Text style={styles.lookupHint}>
            Paste a submission id to open its ticket, issue a refund from there (Refund action, under PAYMENT).
          </Text>
          <View style={styles.lookupRow}>
            <TextInput
              accessibilityLabel="Submission ID"
              style={styles.lookupInput}
              placeholder="Submission ID"
              placeholderTextColor={colors.light}
              value={ticketLookupId}
              onChangeText={setTicketLookupId}
              autoCapitalize="none"
              autoCorrect={false}
            />
            <TouchableOpacity
              style={[styles.lookupBtn, !ticketLookupId.trim() && { opacity: 0.5 }]}
              activeOpacity={0.8}
              onPress={openTicketLookup}
              disabled={!ticketLookupId.trim()}
              accessibilityRole="button"
              accessibilityLabel="Look up submission"
            >
              <ArrowRight size={16} color={colors.accentFg} />
            </TouchableOpacity>
          </View>
        </Card>

        <View style={[styles.sectionRow, { marginTop: spacing.xl }]}>
          <ShieldAlert size={14} color={colors.textPrimary} />
          <Text style={styles.sectionEyebrow}>GDPR REQUESTS AWAITING ACTION</Text>
        </View>
        <Card style={{ padding: 0 }}>
          {gdprLoading ? (
            <View style={styles.gdprStateRow}>
              <ActivityIndicator size="small" color={colors.textPrimary} />
              <Text style={styles.gdprStateText}>Loading GDPR requests…</Text>
            </View>
          ) : gdprError ? (
            <View style={styles.gdprStateRow}>
              <View style={{ flex: 1 }}>
                <Text style={styles.gdprErrorText}>Couldn't load GDPR requests. This may be hiding a real backlog, please retry.</Text>
              </View>
              <TouchableOpacity accessibilityRole="button" style={styles.retryBtn} activeOpacity={0.8} onPress={loadGdpr}>
                <RotateCcw size={13} color={colors.textPrimary} strokeWidth={2} />
                <Text style={styles.retryBtnText}>Retry</Text>
              </TouchableOpacity>
            </View>
          ) : gdprRequests.length === 0 ? (
            <Text style={styles.emptyRow}>Nothing pending.</Text>
          ) : gdprRequests.map((r, i, arr) => {
            const overdue = new Date(r.due_at) < new Date()
            return (
              <View key={r.id} style={[styles.gdprRow, i < arr.length - 1 && styles.divider]}>
                <View style={{ flex: 1 }}>
                  <Text style={styles.listRowTitle}>{GDPR_LABELS[r.request_type] || r.request_type}</Text>
                  <Text style={styles.listRowSub}>
                    {r.name || r.email || 'Registered app user'} · Requested {new Date(r.requested_at).toLocaleDateString()}
                  </Text>
                  <Text style={[styles.dueText, overdue && styles.dueTextOverdue]}>
                    {overdue ? 'Overdue: was due' : 'Due'} {new Date(r.due_at).toLocaleDateString()}
                  </Text>
                </View>
                <TouchableOpacity accessibilityRole="button" style={styles.markDoneBtn} activeOpacity={0.8} onPress={() => openMarkDone(r)}>
                  <Check size={13} color={colors.textPrimary} />
                  <Text style={styles.markDoneBtnText}>Mark Done</Text>
                </TouchableOpacity>
              </View>
            )
          })}
        </Card>

        <View style={[styles.sectionRow, { marginTop: spacing.xl }]}>
          <MessageSquare size={14} color={colors.textPrimary} />
          <Text style={styles.sectionEyebrow}>RECENT COACH ENQUIRIES</Text>
        </View>
        <Card style={{ padding: 0 }}>
          {enquiriesLoading ? (
            <View style={styles.gdprStateRow}>
              <ActivityIndicator size="small" color={colors.textPrimary} />
              <Text style={styles.gdprStateText}>Loading coach enquiries…</Text>
            </View>
          ) : enquiriesError ? (
            <View style={styles.gdprStateRow}>
              <View style={{ flex: 1 }}>
                <Text style={styles.gdprErrorText}>{enquiriesError}</Text>
              </View>
              <TouchableOpacity accessibilityRole="button" style={styles.retryBtn} activeOpacity={0.8} onPress={loadEnquiries}>
                <RotateCcw size={13} color={colors.textPrimary} strokeWidth={2} />
                <Text style={styles.retryBtnText}>Retry</Text>
              </TouchableOpacity>
            </View>
          ) : enquiries.length === 0 ? (
            <Text style={styles.emptyRow}>No enquiries yet.</Text>
          ) : enquiries.map((e, i, arr) => (
            <View key={e.id} style={[styles.listRow, i < arr.length - 1 && styles.divider]}>
              <Text style={styles.listRowTitle}>{e.coach_name}</Text>
              <Text style={styles.listRowSub}>{e.status} · {new Date(e.created_at).toLocaleDateString()}</Text>
            </View>
          ))}
        </Card>

        <View style={{ marginTop: spacing.xl }}>
          <PartnerTieringAdmin />
        </View>
      </ScrollView>

      {/* Mark-done note — records what was actually done for the GDPR paper trail,
          instead of a bare confirm dialog with nothing kept for the record. */}
      <Modal visible={!!markingDone} transparent animationType="slide" onRequestClose={() => setMarkingDone(null)}>
        <KeyboardAvoidingView behavior={Platform.OS === 'ios' ? 'padding' : undefined} style={styles.modalBackdrop}>
          <DragSheet onClose={() => setMarkingDone(null)} style={styles.modalSheet}>
            <View style={styles.modalHeaderRow}>
              <Text style={styles.modalTitle}>Mark request completed</Text>
              <TouchableOpacity
                onPress={() => setMarkingDone(null)}
                activeOpacity={0.7}
                hitSlop={{ top: 14, bottom: 14, left: 14, right: 14 }}
                accessibilityRole="button"
                accessibilityLabel="Close"
              >
                <X size={18} color={colors.muted} />
              </TouchableOpacity>
            </View>
            {!!markingDone && (
              <Text style={styles.modalSub}>
                Confirm the {(GDPR_LABELS[markingDone.request_type] || markingDone.request_type).toLowerCase()} request from{' '}
                {markingDone.name || markingDone.email || 'this user'} has actually been actioned.
              </Text>
            )}
            <TextInput
              accessibilityLabel="What was done"
              style={styles.modalInput}
              placeholder="What was done? e.g. exported to CSV and emailed, or deleted per retention policy"
              placeholderTextColor={colors.light}
              value={doneNote}
              onChangeText={setDoneNote}
              multiline
              numberOfLines={3}
              textAlignVertical="top"
            />
            <TouchableOpacity accessibilityRole="button"
              style={[styles.modalSaveBtn, savingDone && { opacity: 0.7 }]}
              activeOpacity={0.8}
              onPress={confirmMarkDone}
              disabled={savingDone}
            >
              <Text style={styles.modalSaveBtnText}>{savingDone ? 'Saving…' : 'Mark Done'}</Text>
            </TouchableOpacity>
          </DragSheet>
        </KeyboardAvoidingView>
      </Modal>
    </View>
  )
}

function __gs_styles(colors) {
  return StyleSheet.create({
  screen: { flex: 1, backgroundColor: colors.background },
  scrollView: { flex: 1 },
  header: { backgroundColor: colors.chromeBg, paddingHorizontal: spacing.md, paddingBottom: spacing.md },
  headerTitle: { fontFamily: fonts.serif, fontSize: 28, color: colors.chromeFg },

  scroll: { paddingHorizontal: spacing.md, paddingTop: spacing.lg },
  sectionRow: { flexDirection: 'row', alignItems: 'center', gap: 7, marginBottom: 10 },
  sectionEyebrow: { fontFamily: fonts.sansSemiBold, fontSize: 11, color: colors.muted, letterSpacing: 0.8, textTransform: 'uppercase' },

  queueCard: {},
  lookupCard: {},
  lookupHint: { fontFamily: fonts.sans, fontSize: 12, color: colors.muted, lineHeight: 17, marginBottom: 10 },
  lookupRow: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  lookupInput: {
    flex: 1, backgroundColor: 'rgba(30,58,95,0.04)', borderRadius: radius.button,
    borderWidth: 1, borderColor: 'rgba(30,58,95,0.1)',
    paddingHorizontal: 14, paddingVertical: 10,
    fontFamily: fonts.sans, fontSize: 13, color: colors.textPrimary,
  },
  lookupBtn: {
    width: 40, height: 40, borderRadius: radius.button,
    backgroundColor: colors.accentBg, alignItems: 'center', justifyContent: 'center',
  },
  queueRow: { flexDirection: 'row', marginBottom: 14 },
  urgencyRow: { flexDirection: 'row', alignItems: 'center', gap: 6, paddingTop: 12, borderTopWidth: 1, borderTopColor: 'rgba(30,58,95,0.08)' },
  urgencyDot: { width: 8, height: 8, borderRadius: 4 },
  urgencyText: { fontFamily: fonts.sans, fontSize: 12, color: colors.muted, marginRight: 8 },

  listRow: { padding: 14 },
  gdprRow: { flexDirection: 'row', alignItems: 'center', gap: 10, padding: 14 },
  dueText: { fontFamily: fonts.sans, fontSize: 11, color: colors.muted, marginTop: 3 },
  dueTextOverdue: { color: colors.destructive, fontFamily: fonts.sansSemiBold },
  markDoneBtn: {
    flexDirection: 'row', alignItems: 'center', gap: 5, flexShrink: 0,
    backgroundColor: 'rgba(30,58,95,0.06)', borderRadius: radius.pill,
    paddingHorizontal: 12, paddingVertical: 7,
  },
  markDoneBtnText: { fontFamily: fonts.sansSemiBold, fontSize: 11, color: colors.textPrimary },
  divider: { borderBottomWidth: 1, borderBottomColor: 'rgba(30,58,95,0.06)' },
  listRowTitle: { fontFamily: fonts.sansSemiBold, fontSize: 13, color: colors.textPrimary, textTransform: 'capitalize' },
  listRowSub: { fontFamily: fonts.sans, fontSize: 11, color: colors.muted, marginTop: 2, textTransform: 'capitalize' },
  emptyRow: { fontFamily: fonts.sans, fontSize: 12, color: colors.muted, fontStyle: 'italic', padding: 14 },
  gdprStateRow: { flexDirection: 'row', alignItems: 'center', gap: 10, padding: 14 },
  gdprStateText: { fontFamily: fonts.sans, fontSize: 12, color: colors.muted },
  gdprErrorText: { fontFamily: fonts.sansMedium, fontSize: 12.5, color: colors.destructive, lineHeight: 18 },
  retryBtn: {
    flexDirection: 'row', alignItems: 'center', gap: 5, flexShrink: 0,
    backgroundColor: 'rgba(30,58,95,0.06)', borderRadius: radius.pill,
    paddingHorizontal: 12, paddingVertical: 7,
  },
  retryBtnText: { fontFamily: fonts.sansSemiBold, fontSize: 11, color: colors.textPrimary },

  modalBackdrop: { flex: 1, backgroundColor: 'rgba(15,23,42,0.5)', justifyContent: 'flex-end' },
  modalSheet: {
    backgroundColor: colors.surface, borderTopLeftRadius: 22, borderTopRightRadius: 22,
    padding: spacing.lg, paddingBottom: 34,
  },
  modalHeaderRow: { flexDirection: 'row', alignItems: 'flex-start', justifyContent: 'space-between', marginBottom: 10 },
  modalTitle: { fontFamily: fonts.serif, fontSize: 20, color: colors.textPrimary, flex: 1, marginRight: 12 },
  modalSub: { fontFamily: fonts.sans, fontSize: 13, color: colors.muted, lineHeight: 19, marginBottom: 14 },
  modalInput: {
    backgroundColor: colors.surfaceAlt, borderRadius: radius.card,
    borderWidth: 1, borderColor: 'rgba(30,58,95,0.1)',
    padding: 14, minHeight: 84,
    fontFamily: fonts.sans, fontSize: 14, color: colors.textPrimary,
    marginBottom: 14,
  },
  modalSaveBtn: { backgroundColor: colors.accentBg, borderRadius: radius.button, paddingVertical: 14, alignItems: 'center' },
  modalSaveBtnText: { fontFamily: fonts.sansSemiBold, fontSize: 14, color: colors.accentFg },
  })
}
