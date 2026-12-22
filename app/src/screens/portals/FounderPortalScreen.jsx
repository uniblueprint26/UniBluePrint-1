import DragSheet from '../../components/ui/DragSheet'
import { useEffect, useState } from 'react'
import { ActivityIndicator, Alert, Modal, ScrollView, Text, TextInput, TouchableOpacity, View } from 'react-native'
import { useSafeAreaInsets } from 'react-native-safe-area-context'
import { ArrowRight, CheckCircle2, ChevronRight, Clock, Image as ImageIcon, Inbox, Newspaper, Plus, Receipt, ShieldAlert, Sparkles, Trash2, Users, X } from 'lucide-react-native'
import Card from '../../components/ui/Card'
import SwitchesPanel from '../../components/portals/SwitchesPanel'
import ScreenHeader from '../../components/ui/ScreenHeader'
import StatTile, { StatTileRow } from '../../components/ui/StatTile'
import PartnerTieringAdmin from '../../components/portals/PartnerTieringAdmin'
import { spacing } from '../../constants/theme'
import { useTheme } from '../../context/ThemeContext'
import { formatNumber } from '../../utils/formatNumber'
import { useAuth } from '../../context/AuthContext'
import { supabase } from '../../lib/supabase'
import { coachSlug } from '../ElevationScreen'
import { useRoster } from '../../lib/rosterStore'
import { FEATURED_TYPES, FEATURED_TYPE_LABEL, LIVE_COACHES, LIVE_PARTNERS, nameForFeatured } from '../../components/portals/founderPortalData'
import { PhotoPickerModal } from '../../components/portals/founderPortalParts'
import { founderPortalPm, founderPortalStyles } from '../../components/portals/founderPortalStyles'

export default function FounderPortalScreen({ navigation }) {
  const { colors } = useTheme()
  const styles = founderPortalStyles(colors)
  const pm = founderPortalPm(colors)
  const insets = useSafeAreaInsets()
  const { setPortalMode } = useAuth()
  useRoster() // LIVE_COACHES and LIVE_PARTNERS are rebuilt when the roster changes

  const [loading, setLoading]   = useState(true)
  const [loadError, setLoadError] = useState(null)
  const [userCount, setUserCount] = useState(null)
  const [roleCounts, setRoleCounts] = useState({})
  const [proCount, setProCount] = useState(null)
  const [queue, setQueue]       = useState(null)
  const [gdprPending, setGdprPending] = useState(null)
  const [photoEntity, setPhotoEntity] = useState(null)
  const [ticketLookupId, setTicketLookupId] = useState('')

  // ── Spotlight carousel curation ──────────────────────────────────────────
  const [featuredList, setFeaturedList]     = useState([])
  const [featuredLoading, setFeaturedLoading] = useState(true)
  const [addOpen, setAddOpen]     = useState(false)
  const [addType, setAddType]     = useState(FEATURED_TYPES[0].type)
  const [addRefId, setAddRefId]   = useState(null)
  const [addCaption, setAddCaption] = useState('')
  const [saving, setSaving] = useState(false)

  async function loadFeatured() {
    setFeaturedLoading(true)
    const { data } = await supabase
      .from('featured_content').select('*')
      .order('priority', { ascending: true }).order('created_at', { ascending: true })
    setFeaturedList(data || [])
    setFeaturedLoading(false)
  }
  useEffect(() => { loadFeatured() }, [])

  function openAdd() {
    setAddType(FEATURED_TYPES[0].type)
    setAddRefId(null)
    setAddCaption('')
    setAddOpen(true)
  }

  async function confirmAdd() {
    if (!addRefId || saving) return
    setSaving(true)
    const nextPriority = featuredList.reduce((max, r) => Math.max(max, r.priority), -1) + 1
    const { error } = await supabase.from('featured_content').insert({
      content_type: addType,
      ref_id: addRefId,
      caption: addCaption.trim() || null,
      priority: nextPriority,
    })
    setSaving(false)
    if (error) {
      Alert.alert('Couldn\'t add to Spotlight', 'Please try again.')
      return
    }
    setAddOpen(false)
    loadFeatured()
  }

  async function removeFeatured(id) {
    const { error } = await supabase.from('featured_content').delete().eq('id', id)
    if (error) {
      Alert.alert('Couldn\'t remove', 'Please try again.')
      return
    }
    // Only drop it from local state once the delete has actually succeeded —
    // previously this ran unconditionally, so a failed delete still made the
    // item disappear from the list even though it was still live on Home.
    setFeaturedList(list => list.filter(r => r.id !== id))
  }

  function confirmRemoveFeatured(row) {
    Alert.alert(
      'Remove from Spotlight?',
      `"${nameForFeatured(row)}" will stop showing on the Home dashboard's Spotlight carousel.`,
      [
        { text: 'Cancel', style: 'cancel' },
        { text: 'Remove', style: 'destructive', onPress: () => removeFeatured(row.id) },
      ]
    )
  }

  function backToMyBlueprint() {
    setPortalMode('personal')
    // React Navigation v7's navigate() pushes rather than pops, which would
    // grow the stack on every switch; popTo returns to the existing HomeMain.
    navigation.popTo('HomeMain')
  }

  // See OperationsPortalScreen's identical lookup for why this exists —
  // TicketDetailScreen already has the Refund action (foundation_refund_
  // flow.sql) and Founder can now read any submission row there too (same
  // migration), but there's no submissions browser anywhere in the app to
  // find a ticket id from first.
  function openTicketLookup() {
    const id = ticketLookupId.trim()
    if (!id) return
    navigation.navigate('TicketDetail', { ticketId: id })
  }

  async function loadDashboard() {
    setLoading(true)
    setLoadError(null)
    try {
      const [
        { data: platformStats, error: statsErr },
        { data: queueSnapshot, error: queueErr },
        { count: pendingGdpr, error: gdprErr },
      ] = await Promise.all([
        // profiles/user_roles/subscriptions are RLS-scoped to "your own row",
        // so querying them directly from here (as this used to) always read
        // the founder's own single row back — Total Users = 1, Active Pro
        // Members = 0 or 1. get_founder_platform_stats() is a SECURITY
        // DEFINER RPC (migration 20260926090000) that checks the caller's
        // own role, then returns the real, unscoped platform totals.
        supabase.rpc('get_founder_platform_stats'),
        supabase.rpc('get_ops_queue_snapshot'),
        supabase.from('gdpr_requests').select('id', { count: 'exact', head: true }).eq('status', 'pending'),
      ])
      if (statsErr || queueErr || gdprErr) throw statsErr || queueErr || gdprErr
      const stats = platformStats?.[0] || null
      setUserCount(stats?.total_users ?? 0)
      setRoleCounts(stats?.role_counts || {})
      setProCount(stats?.active_pro_members ?? 0)
      setQueue(queueSnapshot?.[0] || null)
      setGdprPending(pendingGdpr ?? 0)
    } catch {
      // Without this, any network failure here left every metric tile
      // showing "—" forever with no indication anything had gone wrong.
      setLoadError('Could not load platform stats.')
    } finally {
      setLoading(false)
    }
  }
  useEffect(() => { loadDashboard() }, [])

  return (
    <View style={styles.screen}>
      <ScreenHeader
        variant="navy"
        eyebrow="FOUNDER DASHBOARD"
        exitTo={{ label: 'My Blueprint', onPress: backToMyBlueprint }}
        title="Platform Overview"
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
        {loading ? (
          <ActivityIndicator size="small" color={colors.textPrimary} style={{ marginTop: 40 }} />
        ) : (
        <>
        {!!loadError && (
          <View style={styles.errorBox}>
            <Text style={styles.errorText}>{loadError}</Text>
            <TouchableOpacity onPress={loadDashboard} activeOpacity={0.7} style={styles.retryBtn} accessibilityRole="button">
              <Text style={styles.retryBtnText}>Retry</Text>
            </TouchableOpacity>
          </View>
        )}

        <View style={styles.sectionRow}>
          <Text style={styles.sectionEyebrow}>SWITCHES</Text>
        </View>
        <SwitchesPanel />

        <View style={[styles.sectionRow, { marginTop: spacing.xl }]}>
          <Users size={14} color={colors.textPrimary} />
          <Text style={styles.sectionEyebrow}>PLATFORM</Text>
        </View>
        <StatTileRow>
          <StatTile
            icon={Users} iconBg={colors.infoTint} iconColor={colors.textPrimary}
            value={userCount != null ? formatNumber(userCount) : 'n/a'} label="Total Users" border
          />
          <StatTile
            icon={Sparkles} iconBg="#FEF9C3" iconColor={colors.goldDeep}
            value={proCount != null ? formatNumber(proCount) : 'n/a'} label="Active Pro Members"
          />
        </StatTileRow>
        <View style={styles.pillWrap}>
          {Object.entries(roleCounts).map(([role, count]) => (
            <View key={role} style={styles.rolePill}>
              <Text style={styles.rolePillText}>{role}: {count}</Text>
            </View>
          ))}
          {Object.keys(roleCounts).length === 0 && (
            <Text style={styles.emptyText}>No roles assigned to any account yet.</Text>
          )}
        </View>

        <View style={[styles.sectionRow, { marginTop: spacing.xl }]}>
          <Inbox size={14} color={colors.textPrimary} />
          <Text style={styles.sectionEyebrow}>REQUEST QUEUE</Text>
        </View>
        <Card style={styles.queueCard}>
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
        </Card>

        <View style={[styles.sectionRow, { marginTop: spacing.xl }]}>
          <Receipt size={14} color={colors.textPrimary} />
          <Text style={styles.sectionEyebrow}>FOUNDATION PAYMENTS: OPEN A TICKET</Text>
        </View>
        <Card>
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
          <Text style={styles.sectionEyebrow}>COMPLIANCE</Text>
        </View>
        <Card style={styles.complianceCard}>
          <Text style={styles.complianceValue}>{gdprPending ?? 0}</Text>
          <Text style={styles.complianceLabel}>GDPR requests awaiting action</Text>
        </Card>
        </>
        )}

        <View style={[styles.sectionRow, { marginTop: spacing.xl }]}>
          <Newspaper size={14} color={colors.textPrimary} />
          <Text style={styles.sectionEyebrow}>THE WEEKLY BLUEPRINT</Text>
        </View>
        <TouchableOpacity accessibilityRole="button" activeOpacity={0.8} onPress={() => navigation.navigate('WeeklyIssueEditor')}>
          <Card style={styles.weeklyLinkCard}>
            <View style={{ flex: 1 }}>
              <Text style={styles.weeklyLinkTitle}>Manage this week's issue</Text>
              <Text style={styles.weeklyLinkSub}>Theme, events, student spotlight, coach board, founders' note, and more.</Text>
            </View>
            <ChevronRight size={16} color={colors.light} />
          </Card>
        </TouchableOpacity>

        <View style={[styles.sectionRow, { marginTop: spacing.xl }]}>
          <Sparkles size={14} color={colors.textPrimary} />
          <Text style={styles.sectionEyebrow}>HOME SPOTLIGHT CAROUSEL</Text>
        </View>
        <Text style={styles.sectionCaption}>
          What rotates on the Home dashboard's Spotlight carousel. Every item is real,
          live-pulled content (a real service, coach, partner, or board), never a placeholder.
        </Text>

        {!featuredLoading && featuredList.length === 0 && (
          <Text style={styles.emptyText}>Nothing pinned yet. The carousel is hidden on Home until you add something.</Text>
        )}

        {featuredList.map(row => (
          <Card key={row.id} style={styles.featuredRow}>
            <View style={{ flex: 1 }}>
              <Text style={styles.featuredType}>{FEATURED_TYPE_LABEL[row.content_type]}</Text>
              <Text style={styles.featuredName} numberOfLines={1}>{nameForFeatured(row)}</Text>
              {!!row.caption && <Text style={styles.featuredCaption} numberOfLines={1}>“{row.caption}”</Text>}
            </View>
            <TouchableOpacity
              onPress={() => confirmRemoveFeatured(row)}
              style={styles.featuredRemoveBtn}
              activeOpacity={0.7}
              accessibilityRole="button"
              accessibilityLabel={`Remove ${nameForFeatured(row)} from the Spotlight carousel`}
            >
              <Trash2 size={14} color={colors.destructive} />
            </TouchableOpacity>
          </Card>
        ))}

        <TouchableOpacity accessibilityRole="button" style={styles.addFeaturedBtn} activeOpacity={0.8} onPress={openAdd}>
          <Plus size={15} color={colors.textPrimary} strokeWidth={2.2} />
          <Text style={styles.addFeaturedBtnText}>Add to Spotlight</Text>
        </TouchableOpacity>

        <View style={[styles.sectionRow, { marginTop: spacing.xl }]}>
          <ImageIcon size={14} color={colors.textPrimary} />
          <Text style={styles.sectionEyebrow}>MANAGE PHOTOS</Text>
        </View>
        <Text style={styles.sectionCaption}>
          Tap any coach or partner to replace their live photo instantly, no separate upload
          step for them.
        </Text>

        <Text style={styles.photoGroupLabel}>Coaches</Text>
        <View style={styles.pillWrap}>
          {LIVE_COACHES.map(c => (
            <TouchableOpacity accessibilityRole="button"
              key={c.id}
              style={styles.photoPill}
              activeOpacity={0.7}
              onPress={() => setPhotoEntity({ kind: 'coach', slug: coachSlug(c.id), name: c.name })}
            >
              <Text style={styles.photoPillText}>{c.name}</Text>
            </TouchableOpacity>
          ))}
        </View>

        <Text style={styles.photoGroupLabel}>Lifestyle Partners</Text>
        <View style={styles.pillWrap}>
          {LIVE_PARTNERS.map(p => (
            <TouchableOpacity accessibilityRole="button"
              key={p.id}
              style={styles.photoPill}
              activeOpacity={0.7}
              onPress={() => setPhotoEntity({ kind: 'partner', slug: p.id, name: p.brand })}
            >
              <Text style={styles.photoPillText}>{p.brand}</Text>
            </TouchableOpacity>
          ))}
        </View>

        <View style={{ marginTop: spacing.xl }}>
          <PartnerTieringAdmin />
        </View>

      </ScrollView>

      <PhotoPickerModal
        visible={!!photoEntity}
        onClose={() => setPhotoEntity(null)}
        entity={photoEntity}
      />

      <Modal visible={addOpen} transparent animationType="fade" onRequestClose={() => setAddOpen(false)}>
        <View style={pm.backdrop}>
          <DragSheet onClose={() => setAddOpen(false)} style={[pm.sheet, { maxHeight: '80%' }]}>
            <View style={pm.headerRow}>
              <Text style={pm.title}>Add to Spotlight</Text>
              <TouchableOpacity onPress={() => setAddOpen(false)} activeOpacity={0.7} hitSlop={{ top: 14, bottom: 14, left: 14, right: 14 }} accessibilityRole="button" accessibilityLabel="Close">
                <X size={18} color={colors.muted} />
              </TouchableOpacity>
            </View>
            <Text style={pm.sub}>Pick a real item already in the app. Nothing here is fabricated.</Text>

            <ScrollView showsVerticalScrollIndicator={false}>
              <Text style={styles.addLabel}>Type</Text>
              <View style={styles.pillWrap}>
                {FEATURED_TYPES.map(t => (
                  <TouchableOpacity accessibilityRole="button" accessibilityState={{ selected: addType === t.type }}
                    key={t.type}
                    style={[styles.typePill, addType === t.type && styles.typePillActive]}
                    activeOpacity={0.7}
                    onPress={() => { setAddType(t.type); setAddRefId(null) }}
                  >
                    <Text style={[styles.typePillText, addType === t.type && styles.typePillTextActive]}>{t.label}</Text>
                  </TouchableOpacity>
                ))}
              </View>

              <Text style={styles.addLabel}>Item</Text>
              <View style={styles.pillWrap}>
                {FEATURED_TYPES.find(t => t.type === addType)?.options.map(o => (
                  <TouchableOpacity accessibilityRole="button" accessibilityState={{ selected: addRefId === o.refId }}
                    key={o.refId}
                    style={[styles.typePill, addRefId === o.refId && styles.typePillActive]}
                    activeOpacity={0.7}
                    onPress={() => setAddRefId(o.refId)}
                  >
                    <Text style={[styles.typePillText, addRefId === o.refId && styles.typePillTextActive]} numberOfLines={1}>{o.name}</Text>
                  </TouchableOpacity>
                ))}
              </View>

              <Text style={styles.addLabel}>Caption (optional)</Text>
              <TextInput
                accessibilityLabel="Caption"
                value={addCaption}
                onChangeText={setAddCaption}
                placeholder="e.g. Founder's pick this month"
                placeholderTextColor={colors.light}
                style={styles.captionInput}
                maxLength={80}
              />

              <TouchableOpacity accessibilityRole="button"
                style={[styles.confirmAddBtn, !addRefId && { opacity: 0.4 }]}
                activeOpacity={0.8}
                disabled={!addRefId || saving}
                onPress={confirmAdd}
              >
                <Text style={styles.confirmAddBtnText}>{saving ? 'Adding…' : 'Add to carousel'}</Text>
              </TouchableOpacity>
            </ScrollView>
          </DragSheet>
        </View>
      </Modal>
    </View>
  )
}

