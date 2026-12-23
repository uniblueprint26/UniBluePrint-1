import { useEffect, useState, useCallback } from 'react'
import { View, Text, StyleSheet, ScrollView, TouchableOpacity, TextInput, Alert, ActivityIndicator, Switch, KeyboardAvoidingView, Platform } from 'react-native'
import { useSafeAreaInsets } from 'react-native-safe-area-context'
import { usePreventRemove } from '@react-navigation/native'
import { ChevronLeft, Plus, Save, CheckCircle2, Newspaper } from 'lucide-react-native'
import Card from '../../components/ui/Card'
import EmptyState from '../../components/ui/EmptyState'
import { fonts, spacing, radius } from '../../constants/theme'
import { useTheme } from '../../context/ThemeContext'
import { useAuth } from '../../context/AuthContext'
import { supabase } from '../../lib/supabase'
import { useSafeGoBack } from '../../hooks/useSafeGoBack'
import { issueStatus, STATUS_LABELS } from '../../lib/weekly/publish'

// Editorial content for the 10 Weekly Blueprint content sections that have
// no other real data source (see supabase/migrations/20260829160000_weekly_blueprint.sql
// for why — the other pages pull from deals, coach_profiles, Foundation
// services, Lifestyle partners, and the ads table instead). These 10
// sections occupy 12 of the magazine's 26 pages (Campus Connect: Events and
// Student Spotlight each span more than one page; The UBP Board and The
// Week Ahead share a single page).
//
// 'lines' fields store one entry per line as a pipe-separated row, parsed
// into structured data by AdBoardScreen.jsx at render time — a plain
// textarea beats building a full repeatable-row form for a v1 editor, and
// the hint under each field shows the exact format expected.
const PAGE_FIELDS = {
  campus_events: {
    label: 'Campus Connect: Events (pages 10 to 12)',
    fields: [{ key: 'lines', type: 'lines', label: 'One event per line', hint: 'Institution | Event | Date | Location' }],
  },
  student_spotlight: {
    label: 'Student Spotlight (pages 13 to 14)',
    fields: [
      { key: 'lines', type: 'lines', label: 'Short story cards (page 13)', hint: 'Student name | Headline | Short teaser' },
      { key: 'featuredName', type: 'text', label: 'Featured story: student name (page 14)' },
      { key: 'featuredTeaser', type: 'textarea', label: 'Featured story: opening hook', hint: 'A few sentences, then cut off, links out to the full story on the blog.' },
      { key: 'featuredSlug', type: 'text', label: 'Blog post slug to link to', hint: "The blog post's URL slug, e.g. back-to-campus-guide" },
    ],
  },
  campus_guide: {
    label: 'Campus Guide (page 15)',
    fields: [
      { key: 'title', type: 'text', label: 'Guide title' },
      { key: 'body', type: 'textarea', label: 'Excerpt shown in the magazine' },
    ],
  },
  team: {
    label: 'Meet the Team (page 19)',
    fields: [
      { key: 'name', type: 'text', label: 'Name' },
      { key: 'role', type: 'text', label: 'Role / team' },
      { key: 'intro', type: 'textarea', label: 'Short personal introduction' },
    ],
  },
  money_moves: {
    label: "This Week's Financial Tip (page 20)",
    fields: [
      { key: 'coachName', type: 'text', label: 'Coach name', hint: 'e.g. Zainab Adeyemi (Soft Life Investing)' },
      { key: 'tip', type: 'textarea', label: 'This week\'s tip' },
    ],
  },
  coach_board: {
    label: 'The Coach Board (page 21)',
    fields: [{ key: 'lines', type: 'lines', label: 'One quote per line', hint: 'Coach name | Their role | "Quote"' }],
  },
  ubp_board: {
    label: 'The UBP Board (page 22, top half, shares the page with The Week Ahead)',
    fields: [{ key: 'lines', type: 'lines', label: 'One update per line' }],
  },
  week_ahead: {
    label: 'The Week Ahead (page 22, bottom half, shares the page with The UBP Board)',
    fields: [{ key: 'lines', type: 'lines', label: 'One item per line', hint: 'What | When' }],
  },
  blueprint_feature: {
    label: 'Blueprint Feature (page 24)',
    fields: [
      { key: 'kicker', type: 'text', label: 'Feature type', hint: 'e.g. "Opportunity of the Week"' },
      { key: 'title', type: 'text', label: 'Title' },
      { key: 'body', type: 'textarea', label: 'Body' },
    ],
  },
  founders_note: {
    label: "Founders' Note (page 25)",
    fields: [{ key: 'body', type: 'textarea', label: 'The note itself, in your own voice' }],
  },
}

function ContentField({ field, value, onChange }) {
  const { colors } = useTheme()
  const s = __gs_s(colors)
  if (field.type === 'lines') {
    return (
      <>
        <Text style={s.fieldLabel}>{field.label}</Text>
        {!!field.hint && <Text style={s.fieldHint}>Format: {field.hint}</Text>}
        <TextInput
          accessibilityLabel={field.label}
          style={[s.input, s.textArea, { minHeight: 110 }]}
          value={(value || []).join('\n')}
          onChangeText={t => onChange(t.split('\n'))}
          multiline
          textAlignVertical="top"
          placeholder="One entry per line…"
          placeholderTextColor={colors.light}
        />
      </>
    )
  }
  return (
    <>
      <Text style={s.fieldLabel}>{field.label}</Text>
      {!!field.hint && <Text style={s.fieldHint}>{field.hint}</Text>}
      <TextInput
        accessibilityLabel={field.label || field.key}
        style={[s.input, field.type === 'textarea' && s.textArea]}
        value={value || ''}
        onChangeText={onChange}
        multiline={field.type === 'textarea'}
        textAlignVertical={field.type === 'textarea' ? 'top' : 'center'}
        placeholderTextColor={colors.light}
      />
    </>
  )
}

export default function WeeklyIssueEditorScreen({ navigation }) {
  const { colors } = useTheme()
  const s = __gs_s(colors)
  const insets = useSafeAreaInsets()
  const { user } = useAuth()
  const safeGoBack = useSafeGoBack(navigation)

  const [issues, setIssues] = useState([])
  const [loading, setLoading] = useState(true)
  const [activeIssue, setActiveIssue] = useState(null) // issue row being edited, or null = list view
  const [content, setContent] = useState({}) // page_key -> { field_key: value }
  const [saving, setSaving] = useState(null) // page_key currently saving, or null
  const [savedFlash, setSavedFlash] = useState(null)
  const [dirtyPages, setDirtyPages] = useState(new Set()) // page_keys edited since their last save
  const hasUnsavedChanges = dirtyPages.size > 0
  // Ireland Wrapped pages are edited as raw JSON (page_key 'wrapped'), kept
  // as text here so a half typed edit is never lost. Shape: see
  // docs/release/weekly-issue-1/wrapped-schema.md
  const [wrappedText, setWrappedText] = useState('')
  const [wrappedError, setWrappedError] = useState('')

  // Guard against losing up to 10 cards' worth of unsaved edits to a
  // hardware-back press or an iOS swipe-back gesture while any page is
  // dirty — the in-screen "All Issues" button has its own confirm below,
  // this covers actually leaving the screen.
  usePreventRemove(hasUnsavedChanges, ({ data }) => {
    Alert.alert(
      'Discard unsaved changes?',
      'You have unsaved edits on one or more sections of this issue. Leaving now will lose them.',
      [
        { text: 'Keep Editing', style: 'cancel' },
        { text: 'Discard', style: 'destructive', onPress: () => { setDirtyPages(new Set()); navigation.dispatch(data.action) } },
      ]
    )
  })

  const loadIssues = useCallback(async () => {
    setLoading(true)
    const { data } = await supabase.from('weekly_issues').select('*').order('week_of', { ascending: false })
    setIssues(data || [])
    setLoading(false)
  }, [])

  useEffect(() => { loadIssues() }, [loadIssues])

  async function openIssue(issue) {
    setActiveIssue(issue)
    setDirtyPages(new Set())
    const { data } = await supabase.from('weekly_issue_content').select('page_key, content').eq('issue_id', issue.id)
    const byKey = {}
    for (const row of data || []) byKey[row.page_key] = row.content
    setContent(byKey)
    setWrappedError('')
    setWrappedText(byKey.wrapped && typeof byKey.wrapped === 'object' && Object.keys(byKey.wrapped).length ? JSON.stringify(byKey.wrapped, null, 2) : '')
  }

  function closeIssue() {
    if (!hasUnsavedChanges) { setActiveIssue(null); return }
    Alert.alert(
      'Discard unsaved changes?',
      'You have unsaved edits on one or more sections of this issue. Going back to All Issues will lose them.',
      [
        { text: 'Keep Editing', style: 'cancel' },
        { text: 'Discard', style: 'destructive', onPress: () => { setDirtyPages(new Set()); setActiveIssue(null) } },
      ]
    )
  }

  async function createIssue() {
    const nextNumber = (issues[0]?.issue_number || 0) + 1
    const today = new Date()
    const nextMonday = new Date(today)
    nextMonday.setDate(today.getDate() + ((8 - today.getDay()) % 7 || 7))
    const { data, error } = await supabase
      .from('weekly_issues')
      .insert({ issue_number: nextNumber, week_of: nextMonday.toISOString().slice(0, 10), created_by: user?.id })
      .select()
      .single()
    if (error) { Alert.alert('Something went wrong', 'Please try again.'); return }
    setIssues(prev => [data, ...prev])
    openIssue(data)
  }

  async function updateIssueField(patch) {
    if (!activeIssue) return
    const { data, error } = await supabase.from('weekly_issues').update(patch).eq('id', activeIssue.id).select().single()
    if (!error) {
      setActiveIssue(data)
      setIssues(prev => prev.map(i => i.id === data.id ? data : i))
    } else {
      // The database refuses a publish that breaks the rules (not approved yet, or marked preview only).
      // Its message is written for people, so show it.
      const msg = typeof error.message === 'string' && /approv|preview|review/i.test(error.message) ? error.message : 'Please try again.'
      Alert.alert('Could not change this issue', msg)
    }
  }

  // Open the issue in the reader, the way members will see it. The team can open drafts and
  // preview only issues this way. The reader shows a banner when it is not live.
  function openAsReader(issue) {
    try { navigation.getParent()?.navigate('AdBoard', { screen: 'WeeklyBlueprint', params: { issueId: issue.id } }) } catch { /* nothing to open */ }
  }

  function requestSetPublished(v) {
    if (!v) {
      // Un-publishing needs no confirmation — it only ever takes the issue
      // offline, never puts anything live.
      updateIssueField({ published: false })
      return
    }
    if (hasUnsavedChanges) {
      Alert.alert(
        'Save your changes first',
        'One or more sections have unsaved edits. Save them before publishing, or your changes won\'t be part of what goes live.',
        [{ text: 'OK' }]
      )
      return
    }
    Alert.alert(
      `Publish Issue ${activeIssue?.issue_number}?`,
      'This makes it live to every student immediately, replacing whatever issue is currently showing on the Ad Board.',
      [
        { text: 'Cancel', style: 'cancel' },
        { text: 'Publish', onPress: () => updateIssueField({ published: true }) },
      ]
    )
  }

  async function savePage(pageKey) {
    if (!activeIssue) return
    setSaving(pageKey)
    const { error } = await supabase
      .from('weekly_issue_content')
      .upsert({ issue_id: activeIssue.id, page_key: pageKey, content: content[pageKey] || {} }, { onConflict: 'issue_id,page_key' })
    setSaving(null)
    if (error) { Alert.alert('Could not save', 'Please try again.'); return }
    setDirtyPages(prev => { const next = new Set(prev); next.delete(pageKey); return next })
    setSavedFlash(pageKey)
    setTimeout(() => setSavedFlash(f => f === pageKey ? null : f), 1800)
  }

  // Check the text is JSON of the right shape and say clearly what is wrong.
  function checkWrapped(text) {
    const t = (text || '').trim()
    if (!t) return { ok: true, value: {} }
    let parsed
    try { parsed = JSON.parse(t) } catch (e) {
      return { ok: false, message: `This is not valid JSON. ${e && e.message ? e.message : ''}`.trim() }
    }
    if (!parsed || typeof parsed !== 'object' || Array.isArray(parsed)) {
      return { ok: false, message: 'The top level must be an object like { "sections": [], "pages": [] }.' }
    }
    if (!Array.isArray(parsed.pages)) return { ok: false, message: 'Missing "pages". It must be a list.' }
    if (parsed.sections !== undefined && !Array.isArray(parsed.sections)) return { ok: false, message: '"sections" must be a list.' }
    return { ok: true, value: parsed }
  }

  async function saveWrapped() {
    if (!activeIssue) return
    const res = checkWrapped(wrappedText)
    if (!res.ok) {
      setWrappedError(res.message)
      Alert.alert('Wrapped pages not saved', res.message)
      return
    }
    setWrappedError('')
    setSaving('wrapped')
    const { error } = await supabase
      .from('weekly_issue_content')
      .upsert({ issue_id: activeIssue.id, page_key: 'wrapped', content: res.value }, { onConflict: 'issue_id,page_key' })
    setSaving(null)
    if (error) { Alert.alert('Could not save', 'Please try again.'); return }
    setDirtyPages(prev => { const next = new Set(prev); next.delete('wrapped'); return next })
    setSavedFlash('wrapped')
    setTimeout(() => setSavedFlash(f => f === 'wrapped' ? null : f), 1800)
  }

  function onWrappedChange(text) {
    setWrappedText(text)
    if (wrappedError) setWrappedError('')
    setDirtyPages(prev => (prev.has('wrapped') ? prev : new Set(prev).add('wrapped')))
  }

  function setFieldValue(pageKey, fieldKey, value) {
    setContent(prev => ({ ...prev, [pageKey]: { ...(prev[pageKey] || {}), [fieldKey]: value } }))
    setDirtyPages(prev => (prev.has(pageKey) ? prev : new Set(prev).add(pageKey)))
  }

  return (
    <View style={s.screen}>
      <View style={[s.header, { paddingTop: insets.top + 12 }]}>
        <TouchableOpacity accessibilityRole="button"
          style={s.backBtn}
          onPress={() => activeIssue ? closeIssue() : safeGoBack()}
          activeOpacity={0.7}
        >
          <ChevronLeft size={20} color={colors.chromeFg} strokeWidth={2} />
          <Text style={s.backBtnText}>{activeIssue ? 'All Issues' : 'Founder Dashboard'}</Text>
        </TouchableOpacity>
        <Text style={s.headerTitle}>{activeIssue ? `Issue ${activeIssue.issue_number}` : 'The Weekly Blueprint'}</Text>
        <Text style={s.headerSub}>
          {activeIssue
            ? 'Editorial content for this week’s issue. Everything else pulls from real platform data automatically.'
            : 'Manage weekly issues of the in-app magazine.'}
        </Text>
      </View>

      {loading ? (
        <ActivityIndicator size="small" color={colors.textPrimary} style={{ marginTop: 40 }} />
      ) : !activeIssue ? (
        <ScrollView style={s.scrollView} contentContainerStyle={[s.scroll, { paddingBottom: insets.bottom + 40 }]} showsVerticalScrollIndicator={false}>
          <TouchableOpacity accessibilityRole="button" style={s.newIssueBtn} activeOpacity={0.8} onPress={createIssue}>
            <Plus size={16} color={colors.accentFg} strokeWidth={2.5} />
            <Text style={s.newIssueBtnText}>New Issue</Text>
          </TouchableOpacity>
          {issues.length === 0 ? (
            <EmptyState icon={Newspaper} title="No issues yet" subtitle="Create the first one above." />
          ) : issues.map(issue => (
            <TouchableOpacity accessibilityRole="button" key={issue.id} activeOpacity={0.8} onPress={() => openIssue(issue)}>
              <Card style={s.issueCard}>
                <View style={{ flex: 1 }}>
                  <Text style={s.issueTitle}>Issue {issue.issue_number}{issue.theme ? `, ${issue.theme}` : ''}</Text>
                  <Text style={s.issueSub}>Week of {issue.week_of}</Text>
                </View>
                <View style={[s.statusBadge, issueStatus(issue) === 'live' && s.statusBadgeLive]}>
                  <Text style={[s.statusBadgeText, issueStatus(issue) === 'live' && s.statusBadgeTextLive]}>
                    {STATUS_LABELS[issueStatus(issue)] || 'Draft'}
                  </Text>
                </View>
              </Card>
            </TouchableOpacity>
          ))}
        </ScrollView>
      ) : (
        <KeyboardAvoidingView
          style={s.scrollView}
          behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
        >
        <ScrollView style={s.scrollView} contentContainerStyle={[s.scroll, { paddingBottom: insets.bottom + 60 }]} showsVerticalScrollIndicator={false} keyboardShouldPersistTaps="handled">

          <Card style={{ marginBottom: 16 }}>
            <Text style={s.fieldLabel}>Theme / headline for this issue</Text>
            <TextInput
              accessibilityLabel="Issue theme"
              style={s.input}
              defaultValue={activeIssue.theme || ''}
              onEndEditing={e => updateIssueField({ theme: e.nativeEvent.text })}
              placeholder="e.g. Back to Campus"
              placeholderTextColor={colors.light}
            />
            <TouchableOpacity style={[s.saveBtn, { marginTop: 14 }]} activeOpacity={0.8} onPress={() => navigation.navigate('WeeklyCover', { issueId: activeIssue.id })} accessibilityRole="button">
              <Text style={s.saveBtnText}>Design the cover</Text>
            </TouchableOpacity>
            <TouchableOpacity style={[s.saveBtn, { marginTop: 10 }]} activeOpacity={0.8} onPress={() => openAsReader(activeIssue)} accessibilityRole="button">
              <Text style={s.saveBtnText}>Open as a reader</Text>
            </TouchableOpacity>
            <Text style={[s.fieldHint, { marginTop: 8 }]}>
              Status: {STATUS_LABELS[issueStatus(activeIssue)] || 'Draft'}. Pages, templates, scheduling and review are in the Weekly Blueprint editor in the Tools tab on the website.
            </Text>
            <View style={s.publishRow}>
              <View style={{ flex: 1 }}>
                <Text style={s.fieldLabel}>Published</Text>
                <Text style={s.fieldHint}>Live issues are what every student sees when they open the Ad Board.</Text>
              </View>
              <Switch
                value={activeIssue.published}
                onValueChange={requestSetPublished}
                trackColor={{ false: 'rgba(30,58,95,0.15)', true: colors.accentBg }}
              />
            </View>
          </Card>

          {Object.entries(PAGE_FIELDS).map(([pageKey, page]) => (
            <Card key={pageKey} style={{ marginBottom: 16 }}>
              <Text style={s.pageLabel}>{page.label}</Text>
              {page.fields.map(field => (
                <View key={field.key} style={{ marginTop: 12 }}>
                  <ContentField
                    field={field}
                    value={content[pageKey]?.[field.key]}
                    onChange={v => setFieldValue(pageKey, field.key, v)}
                  />
                </View>
              ))}
              <TouchableOpacity accessibilityRole="button"
                style={[s.saveBtn, saving === pageKey && { opacity: 0.7 }]}
                activeOpacity={0.8}
                onPress={() => savePage(pageKey)}
                disabled={saving === pageKey}
              >
                {savedFlash === pageKey
                  ? <><CheckCircle2 size={14} color={colors.accentFg} /><Text style={s.saveBtnText}>Saved</Text></>
                  : <><Save size={14} color={colors.accentFg} /><Text style={s.saveBtnText}>{saving === pageKey ? 'Saving…' : 'Save'}</Text></>
                }
              </TouchableOpacity>
            </Card>
          ))}

          <Card style={{ marginBottom: 16 }}>
            <Text style={s.pageLabel}>Wrapped pages (JSON)</Text>
            <Text style={[s.fieldHint, { marginTop: 6 }]}>
              Ireland Wrapped pages. When this has pages, they sit after the contents page and before the usual pages. Leave it empty for a normal issue. Shape: sections and pages, as in wrapped-schema.md.
            </Text>
            <TextInput
              style={[s.input, s.textArea, s.mono, { minHeight: 220, marginTop: 8 }, !!wrappedError && s.inputError]}
              value={wrappedText}
              onChangeText={onWrappedChange}
              multiline
              autoCapitalize="none"
              autoCorrect={false}
              spellCheck={false}
              textAlignVertical="top"
              placeholder={'{ "sections": [], "pages": [] }'}
              placeholderTextColor={colors.light}
              accessibilityLabel="Wrapped pages JSON"
            />
            {!!wrappedError && <Text style={s.errorText} accessibilityLiveRegion="polite">{wrappedError}</Text>}
            <TouchableOpacity accessibilityRole="button"
              style={[s.saveBtn, saving === 'wrapped' && { opacity: 0.7 }]}
              activeOpacity={0.8}
              onPress={saveWrapped}
              disabled={saving === 'wrapped'}
            >
              {savedFlash === 'wrapped'
                ? <><CheckCircle2 size={14} color={colors.accentFg} /><Text style={s.saveBtnText}>Saved</Text></>
                : <><Save size={14} color={colors.accentFg} /><Text style={s.saveBtnText}>{saving === 'wrapped' ? 'Saving…' : 'Save'}</Text></>
              }
            </TouchableOpacity>
          </Card>
        </ScrollView>
        </KeyboardAvoidingView>
      )}
    </View>
  )
}

function __gs_s(colors) {
  return StyleSheet.create({
  screen: { flex: 1, backgroundColor: colors.background },
  scrollView: { flex: 1 },
  header: { backgroundColor: colors.chromeBg, paddingHorizontal: spacing.md, paddingBottom: spacing.md },
  backBtn: { flexDirection: 'row', alignItems: 'center', gap: 4, marginBottom: 20 },
  backBtnText: { fontFamily: fonts.sansMedium, fontSize: 14, color: colors.chromeFg },
  headerTitle: { fontFamily: fonts.serif, fontSize: 24, color: colors.chromeFg, marginBottom: 6 },
  headerSub: { fontFamily: fonts.sans, fontSize: 12.5, color: 'rgba(245,240,232,0.65)', lineHeight: 18 },

  scroll: { paddingHorizontal: spacing.md, paddingTop: spacing.lg },

  newIssueBtn: {
    flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 8,
    backgroundColor: colors.accentBg, borderRadius: radius.button, paddingVertical: 14, marginBottom: 16,
  },
  newIssueBtnText: { fontFamily: fonts.sansSemiBold, fontSize: 14, color: colors.accentFg },

  issueCard: { flexDirection: 'row', alignItems: 'center', gap: 12, marginBottom: 10 },
  issueTitle: { fontFamily: fonts.sansSemiBold, fontSize: 14, color: colors.textPrimary },
  issueSub: { fontFamily: fonts.sans, fontSize: 12, color: colors.muted, marginTop: 2 },
  statusBadge: { backgroundColor: 'rgba(30,58,95,0.08)', borderRadius: radius.badge, paddingHorizontal: 10, paddingVertical: 4 },
  statusBadgeLive: { backgroundColor: colors.successBg },
  statusBadgeText: { fontFamily: fonts.sansSemiBold, fontSize: 11, color: colors.muted },
  statusBadgeTextLive: { color: colors.success },

  pageLabel: { fontFamily: fonts.sansSemiBold, fontSize: 14, color: colors.textPrimary },
  fieldLabel: { fontFamily: fonts.sansSemiBold, fontSize: 11, color: colors.muted, textTransform: 'uppercase', letterSpacing: 0.6, marginBottom: 6 },
  fieldHint: { fontFamily: fonts.sans, fontSize: 11, color: colors.light, marginBottom: 8, lineHeight: 15 },
  input: {
    backgroundColor: colors.surfaceAlt, borderRadius: radius.card,
    borderWidth: 1, borderColor: 'rgba(30,58,95,0.1)',
    paddingHorizontal: 14, paddingVertical: 12,
    fontFamily: fonts.sans, fontSize: 14, color: colors.textPrimary,
  },
  textArea: { minHeight: 72 },
  mono: { fontFamily: Platform.OS === 'ios' ? 'Menlo' : 'monospace', fontSize: 12.5, lineHeight: 18 },
  inputError: { borderColor: colors.destructive, borderWidth: 1.5 },
  errorText: { fontFamily: fonts.sansMedium, fontSize: 12.5, color: colors.destructive, marginTop: 8, lineHeight: 18 },
  publishRow: { flexDirection: 'row', alignItems: 'center', gap: 12, marginTop: 18, paddingTop: 16, borderTopWidth: 1, borderTopColor: 'rgba(30,58,95,0.08)' },

  saveBtn: {
    flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 6,
    backgroundColor: colors.accentBg, borderRadius: radius.button, paddingVertical: 11, marginTop: 14,
  },
  saveBtnText: { fontFamily: fonts.sansSemiBold, fontSize: 13, color: colors.accentFg },
  })
}
