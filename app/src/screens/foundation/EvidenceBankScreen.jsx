import { useCallback, useEffect, useState } from 'react'
import { ActivityIndicator, Alert, KeyboardAvoidingView, Platform, ScrollView, StyleSheet, Text, TouchableOpacity, View } from 'react-native'
import { useSafeAreaInsets } from 'react-native-safe-area-context'
import { BookOpen, ChevronLeft, Pencil, Plus, Trash2, X } from 'lucide-react-native'
import { supabase } from '../../lib/supabase'
import { useAuth } from '../../context/AuthContext'
import { spacing } from '../../constants/theme'
import { useTheme } from '../../context/ThemeContext'
import { useSafeGoBack } from '../../hooks/useSafeGoBack'
import { FieldLabel, FormTextArea, FormTextInput } from '../../components/forms/FormControls'
import AppHeader, { PageTitle } from '../../components/ui/AppHeader'
import { envelopePaper } from '../../components/foundation/envelopePaper'
import EmptyState from '../../components/ui/EmptyState'
import Button from '../../components/ui/Button'
import { ADD_STEPS, CATEGORIES, EMPTY_ADD_VALUES, categoryMeta, deriveTitle, isBlank } from '../../components/foundation/evidenceBankData'
import { RadioOptions } from '../../components/foundation/evidenceBankParts'
import { getStyles } from '../../components/foundation/evidenceBankStyles'
export { CATEGORIES } from './../../components/foundation/evidenceBankData'

// Evidence Bank — real STAR stories (Situation/Task/Action/Result) a student
// builds up once and reuses across services. Application Form Assistance
// hard-requires at least one story (generate-application-answers/index.ts
// errors "Add at least one story..." on an empty bank); Interview Preparation
// and Application Answers both draw on it as supporting evidence when present.
// Matches the evidence_bank_stories table (see
// supabase/migrations/20260724120000_application_form_assistance.sql plus the
// category column added in 20260915130000_evidence_bank_story_category.sql):
// title, situation, task, action, result all required text; category one of
// the six below; competency_tags a text[] (kept as an empty default here —
// the guided add flow below matches the brief's five plain-language STAR
// questions exactly and doesn't add a sixth "pick your competencies" step).
//
// The add flow is deliberately NOT a single big form. It's a discrete,
// one-question-at-a-time walk (QuestionFlow, the same pattern the other 7
// Foundation Blueprint intakes use) that happens to collect Situation/Task/
// Action/Result — STAR — without ever naming it that to the student. Once
// saved, a story renders as a populated card (category tag + preview) that
// opens into a full editable detail view on tap.

export default function EvidenceBankScreen({ navigation }) {
  const { colors, isDark } = useTheme()
  const styles = getStyles(colors)
  const paper = envelopePaper(isDark)
  const { user } = useAuth()
  const insets = useSafeAreaInsets()
  const safeGoBack = useSafeGoBack(navigation)

  const [stories, setStories] = useState([])
  const [loading, setLoading] = useState(true)
  const [statCounts, setStatCounts] = useState({ applications: null, interviews: null })

  // 'list' | 'add' | 'detail'
  const [mode, setMode] = useState('list')
  const [addValues, setAddValues] = useState(EMPTY_ADD_VALUES)
  const [addStep, setAddStep] = useState(0)
  const [addError, setAddError] = useState(null)
  const [saving, setSaving] = useState(false)

  const [selectedStory, setSelectedStory] = useState(null)
  const [detailDraft, setDetailDraft] = useState(null)
  const [detailError, setDetailError] = useState(null)
  const [detailSaving, setDetailSaving] = useState(false)

  const loadStories = useCallback(async () => {
    if (!user) return
    setLoading(true)
    const { data, error: fetchErr } = await supabase
      .from('evidence_bank_stories')
      .select('*')
      .eq('user_id', user.id)
      .order('created_at', { ascending: false })
    if (!fetchErr) setStories(data || [])
    setLoading(false)
  }, [user])

  // Real counts for the stats row — never fabricated. Applications and
  // Interviews come from the same tables Application Form Assistance and
  // Interview Preparation actually write to, scoped to this user.
  const loadStatCounts = useCallback(async () => {
    if (!user) return
    const [applications, interviews] = await Promise.all([
      supabase.from('application_forms').select('id', { count: 'exact', head: true }).eq('user_id', user.id),
      supabase.from('interview_prep_packs').select('id', { count: 'exact', head: true }).eq('user_id', user.id),
    ])
    setStatCounts({
      applications: applications.error ? 0 : (applications.count ?? 0),
      interviews: interviews.error ? 0 : (interviews.count ?? 0),
    })
  }, [user])

  useEffect(() => { loadStories(); loadStatCounts() }, [loadStories, loadStatCounts])

  function startAdd(presetCategory) {
    setAddValues({ ...EMPTY_ADD_VALUES, category: presetCategory || null })
    setAddStep(0)
    setAddError(null)
    setMode('add')
  }

  function setAddField(key, v) {
    setAddValues(prev => ({ ...prev, [key]: v }))
  }

  function addStepBack() {
    setAddError(null)
    if (addStep === 0) { setMode('list'); return }
    setAddStep(i => i - 1)
  }

  async function addStepNext() {
    const step = ADD_STEPS[addStep]
    const err = step.validate ? step.validate(addValues[step.key]) : null
    if (err) { setAddError(err); return }
    setAddError(null)
    if (addStep < ADD_STEPS.length - 1) {
      setAddStep(i => i + 1)
      return
    }
    if (!user) { setAddError('You need to be signed in to add a story.'); return }
    setSaving(true)
    const { error: insertErr } = await supabase.from('evidence_bank_stories').insert({
      user_id: user.id,
      title: deriveTitle(addValues.situation),
      situation: addValues.situation,
      task: addValues.task,
      action: addValues.action,
      result: addValues.result,
      category: addValues.category,
      competency_tags: [],
    })
    setSaving(false)
    if (insertErr) { setAddError(insertErr.message || 'Could not save your story. Please try again.'); return }
    setAddValues(EMPTY_ADD_VALUES)
    setMode('list')
    loadStories()
  }

  function openDetail(story) {
    setSelectedStory(story)
    setDetailDraft({
      title: story.title, situation: story.situation, task: story.task,
      action: story.action, result: story.result, category: story.category || 'work',
    })
    setDetailError(null)
    setMode('detail')
  }

  function closeDetail() {
    setSelectedStory(null)
    setDetailDraft(null)
    setDetailError(null)
    setMode('list')
  }

  function setDetailField(key, v) {
    setDetailDraft(prev => ({ ...prev, [key]: v }))
  }

  async function saveDetail() {
    if (isBlank(detailDraft.title) || isBlank(detailDraft.situation) || isBlank(detailDraft.task) || isBlank(detailDraft.action) || isBlank(detailDraft.result)) {
      setDetailError('Every field is required.')
      return
    }
    setDetailSaving(true)
    setDetailError(null)
    const { error: updateErr } = await supabase.from('evidence_bank_stories').update({
      title: detailDraft.title,
      situation: detailDraft.situation,
      task: detailDraft.task,
      action: detailDraft.action,
      result: detailDraft.result,
      category: detailDraft.category,
      updated_at: new Date().toISOString(),
    }).eq('id', selectedStory.id)
    setDetailSaving(false)
    if (updateErr) { setDetailError(updateErr.message || 'Could not save your changes. Please try again.'); return }
    closeDetail()
    loadStories()
  }

  async function removeStory(id) {
    closeDetail()
    setStories(prev => prev.filter(s => s.id !== id)) // optimistic
    const { error: deleteErr } = await supabase.from('evidence_bank_stories').delete().eq('id', id)
    if (deleteErr) loadStories() // reconcile on failure
  }

  function deleteDetail() {
    Alert.alert(
      'Delete this story?',
      'This removes it from your Evidence Bank for good. This can\'t be undone.',
      [
        { text: 'Cancel', style: 'cancel' },
        { text: 'Delete', style: 'destructive', onPress: () => removeStory(selectedStory.id) },
      ],
    )
  }

  // ── Guided add flow ──────────────────────────────────────────────────────
  if (mode === 'add') {
    const step = ADD_STEPS[addStep]
    const progress = (addStep + 1) / ADD_STEPS.length
    return (
      <KeyboardAvoidingView style={styles.screen} behavior={Platform.OS === 'ios' ? 'padding' : 'height'}>
        <View style={[styles.flowHeader, { paddingTop: insets.top + 8 }]}>
          <TouchableOpacity
            onPress={addStepBack}
            activeOpacity={0.7}
            style={styles.headerBtn}
            accessibilityRole="button"
            accessibilityLabel={addStep === 0 ? 'Close' : 'Go back to previous question'}
          >
            {addStep === 0 ? <X size={20} color={colors.textPrimary} /> : <ChevronLeft size={20} color={colors.textPrimary} />}
          </TouchableOpacity>
          <View style={styles.progressTrack} accessibilityRole="progressbar" accessibilityValue={{ min: 1, max: ADD_STEPS.length, now: addStep + 1 }}>
            <View style={[styles.progressFill, { width: `${progress * 100}%` }]} />
          </View>
          <Text style={styles.stepCount} accessibilityElementsHidden importantForAccessibility="no">{addStep + 1}/{ADD_STEPS.length}</Text>
        </View>

        <ScrollView style={styles.scrollView} contentContainerStyle={[styles.scroll, { paddingBottom: insets.bottom + 32 }]} keyboardShouldPersistTaps="handled">
          <View style={[styles.paperCard, { backgroundColor: paper.body, borderColor: paper.edge }]}>
            <View style={[styles.paperSeal, { backgroundColor: paper.sealBg }]}>
              <Text style={[styles.paperSealText, { color: paper.sealFg }]}>{addStep + 1}</Text>
            </View>
            <Text style={styles.flowTitle} accessibilityRole="header">{step.title}</Text>
            {!!step.subtitle && <Text style={styles.flowSubtitle}>{step.subtitle}</Text>}
            <View style={{ marginTop: spacing.lg }}>
              {step.render(addValues[step.key], v => setAddField(step.key, v))}
            </View>
          </View>
          {!!addError && (
            <View style={styles.errorBox} accessibilityLiveRegion="polite" accessibilityRole="alert">
              <Text style={styles.errorText}>{addError}</Text>
            </View>
          )}
        </ScrollView>

        <View style={[styles.flowFooter, { paddingBottom: insets.bottom + 12 }]}>
          <TouchableOpacity
            onPress={addStepNext}
            activeOpacity={0.85}
            disabled={saving}
            style={[styles.nextBtn, saving && { opacity: 0.7 }]}
            accessibilityRole="button"
            accessibilityState={{ disabled: saving, busy: saving }}
          >
            <Text style={styles.nextBtnText}>
              {saving ? 'Saving…' : addStep === ADD_STEPS.length - 1 ? 'Save story' : 'Continue'}
            </Text>
          </TouchableOpacity>
        </View>
      </KeyboardAvoidingView>
    )
  }

  // ── Story detail / edit ──────────────────────────────────────────────────
  if (mode === 'detail' && selectedStory && detailDraft) {
    const DetailIcon = categoryMeta(detailDraft.category).icon
    return (
      <KeyboardAvoidingView style={styles.screen} behavior={Platform.OS === 'ios' ? 'padding' : 'height'}>
        <View style={[styles.header, { paddingTop: insets.top + 8 }]}>
          <TouchableOpacity onPress={closeDetail} activeOpacity={0.7} style={styles.headerBtn} accessibilityRole="button" accessibilityLabel="Back">
            <ChevronLeft size={20} color={colors.textPrimary} />
          </TouchableOpacity>
          <Text style={styles.headerTitle}>Your story</Text>
          <TouchableOpacity onPress={deleteDetail} activeOpacity={0.7} style={styles.headerBtn} accessibilityRole="button" accessibilityLabel="Delete story">
            <Trash2 size={18} color={colors.destructive} />
          </TouchableOpacity>
        </View>

        <ScrollView style={styles.scrollView} contentContainerStyle={[styles.scroll, { paddingBottom: insets.bottom + 32 }]} keyboardShouldPersistTaps="handled">
          <View style={[styles.paperCard, { backgroundColor: paper.body, borderColor: paper.edge, gap: 18 }]}>
            <View style={[styles.paperSeal, { backgroundColor: paper.sealBg, marginBottom: 0 }]}>
              <DetailIcon size={16} color={paper.sealFg} strokeWidth={2} />
            </View>
            <View>
              <FieldLabel required>Title</FieldLabel>
              <FormTextInput value={detailDraft.title} onChangeText={t => setDetailField('title', t)} />
            </View>
            <View>
              <FieldLabel required>Where</FieldLabel>
              <RadioOptions
                options={CATEGORIES.map(c => ({ value: c.value, label: c.label, icon: c.icon }))}
                value={detailDraft.category}
                onChange={v => setDetailField('category', v)}
              />
            </View>
            <View>
              <FieldLabel required>What happened?</FieldLabel>
              <FormTextArea value={detailDraft.situation} onChangeText={t => setDetailField('situation', t)} />
            </View>
            <View>
              <FieldLabel required>What were you responsible for?</FieldLabel>
              <FormTextArea value={detailDraft.task} onChangeText={t => setDetailField('task', t)} />
            </View>
            <View>
              <FieldLabel required>What did you do?</FieldLabel>
              <FormTextArea value={detailDraft.action} onChangeText={t => setDetailField('action', t)} />
            </View>
            <View>
              <FieldLabel required>What happened as a result?</FieldLabel>
              <FormTextArea value={detailDraft.result} onChangeText={t => setDetailField('result', t)} />
            </View>

            {!!detailError && (
              <View style={styles.errorBox} accessibilityLiveRegion="polite" accessibilityRole="alert">
                <Text style={styles.errorText}>{detailError}</Text>
              </View>
            )}

            <View style={styles.formActions}>
              <TouchableOpacity onPress={closeDetail} activeOpacity={0.7} style={styles.cancelBtn} accessibilityRole="button">
                <Text style={styles.cancelBtnText}>Cancel</Text>
              </TouchableOpacity>
              <Button
                label={detailSaving ? 'Saving…' : 'Save changes'}
                onPress={saveDetail}
                variant="primary"
                loading={detailSaving}
                style={styles.saveBtn}
              />
            </View>
          </View>
        </ScrollView>
      </KeyboardAvoidingView>
    )
  }

  // ── List view ──────────────────────────────────────────────────────────
  const storiesCount = stories.length
  return (
    <View style={styles.screen}>
      <AppHeader navigation={navigation} showBack />

      <ScrollView style={styles.scrollView} contentContainerStyle={[styles.scroll, { paddingBottom: 24 }]} keyboardShouldPersistTaps="handled">
        <PageTitle title="Evidence Bank" subtitle="Your experiences, organised." style={{ paddingHorizontal: 0 }} />

        {/* Counts in one envelope card */}
        <View style={[styles.counts, { backgroundColor: paper.body, borderColor: paper.edge }]}>
          {[
            [loading ? '...' : storiesCount, 'Stories'],
            [statCounts.applications === null ? '...' : statCounts.applications, 'Applications'],
            [statCounts.interviews === null ? '...' : statCounts.interviews, 'Interviews'],
          ].map(([n, label], i) => (
            <View key={label} style={[styles.countCell, i > 0 && { borderLeftWidth: StyleSheet.hairlineWidth, borderLeftColor: paper.edge }]}>
              <Text style={styles.countNum}>{n}</Text>
              <Text style={styles.countLabel}>{label}</Text>
            </View>
          ))}
        </View>
        <Text style={styles.bannerLine}>Build your bank once. Reuse your strongest experiences whenever an application or interview asks for them.</Text>

        {/* Category prompts as small envelopes with a seal */}
        <Text style={styles.sectionLabel}>Add by category</Text>
        <View style={styles.categoryGrid}>
          {CATEGORIES.map(cat => {
            const Icon = cat.icon
            return (
              <TouchableOpacity
                key={cat.value}
                onPress={() => startAdd(cat.value)}
                activeOpacity={0.8}
                style={[styles.categoryTile, { backgroundColor: paper.body, borderColor: paper.edge }]}
                accessibilityRole="button"
                accessibilityLabel={`Add a ${cat.label.toLowerCase()} story`}
              >
                <View style={[styles.categorySeal, { backgroundColor: paper.sealBg }]}>
                  <Icon size={15} color={paper.sealFg} strokeWidth={2} />
                </View>
                <Text style={styles.categoryTileText} numberOfLines={2}>{cat.label}</Text>
              </TouchableOpacity>
            )
          })}
        </View>

        {/* Stories */}
        <Text style={styles.sectionLabel}>Your stories</Text>
        {loading ? (
          <ActivityIndicator color={colors.textPrimary} style={{ marginTop: 24 }} />
        ) : storiesCount === 0 ? (
          <EmptyState
            icon={BookOpen}
            title="No stories yet"
            subtitle="Your evidence bank is empty. Add your first story to start building real, reusable proof for applications and interviews."
            ctaLabel="Add your first story"
            onCtaPress={() => startAdd(null)}
          />
        ) : (
          <View style={{ gap: 12 }}>
            {stories.map(story => {
              const meta = categoryMeta(story.category)
              return (
                <TouchableOpacity
                  key={story.id}
                  onPress={() => openDetail(story)}
                  activeOpacity={0.85}
                  style={styles.storyCard}
                  accessibilityRole="button"
                  accessibilityLabel={`View story: ${story.title}`}
                >
                  <View style={styles.storyCardTop}>
                    <View style={styles.tagChip}>
                      <Text style={styles.tagChipText}>{meta.label}</Text>
                    </View>
                    <Pencil size={15} color={colors.textSecondary} />
                  </View>
                  <Text style={styles.storyTitle}>{story.title}</Text>
                  {[['Situation', story.situation], ['Action', story.action], ['Result', story.result]].map(([lbl, txt]) => (
                    !!txt && (
                      <Text key={lbl} style={styles.storyPreview} numberOfLines={1}>
                        <Text style={styles.storyPreviewLabel}>{lbl}  </Text>{txt}
                      </Text>
                    )
                  ))}
                </TouchableOpacity>
              )
            })}
          </View>
        )}
      </ScrollView>

      <View style={[styles.pinFooter, { paddingBottom: insets.bottom + 12, backgroundColor: colors.surface, borderTopColor: colors.border }]}>
        <TouchableOpacity onPress={() => startAdd(null)} activeOpacity={0.85} style={styles.pinBtn} accessibilityRole="button" accessibilityLabel="Add a story">
          <Plus size={18} color={colors.accentFg} />
          <Text style={styles.pinBtnText}>Add a story</Text>
        </TouchableOpacity>
      </View>
    </View>
  )
}

