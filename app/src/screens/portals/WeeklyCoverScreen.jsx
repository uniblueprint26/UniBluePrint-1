import { useCallback, useEffect, useMemo, useState } from 'react'
import { ActivityIndicator, Alert, Image, ScrollView, TouchableOpacity, View, useWindowDimensions } from 'react-native'
import * as ImagePicker from 'expo-image-picker'
import Svg, { Rect } from 'react-native-svg'
import { useSafeAreaInsets } from 'react-native-safe-area-context'
import { ArrowLeft } from 'lucide-react-native'
import { useTheme } from '../../context/ThemeContext'
import { LAYOUTS, layoutById, DEFAULT_LAYOUT, emptySlotCount } from '../../lib/weekly/collage'
import { COVER_LIMITS } from '../../lib/weekly/cover'
import { buildLayoutPages, normaliseLayout } from '../../lib/weekly/layout'
import { TEMPLATES, instantiateTemplate } from '../../lib/weekly/templates'
import { layoutFrom, photoPlaces, setPhotoAt, swapPhotos, updatePage, saveExtras } from '../../lib/weekly/editorState'
import { loadIssueLayout, saveLayout, uploadPicture } from '../../lib/weekly/editorApi'
import CoverPage from '../../components/weeklyBlueprint/CoverPage'
import { Btn, Card, Chips, Field, Input, Sub, Txt } from '../portal/portalKit'

// The cover designer, on the phone. Pick a collage layout, put a photo in each place, set how dark
// the cover is and write the label, title and subtitle. The preview redraws on every change. Saves
// the issue layout the same way the website editor does, so the two always agree.

const STRENGTHS = [{ key: '25', label: 'Light' }, { key: '45', label: 'Soft' }, { key: '62', label: 'Normal' }, { key: '80', label: 'Dark' }, { key: '92', label: 'Darkest' }]
const nearest = n => STRENGTHS.reduce((a, b) => (Math.abs(Number(b.key) - n) < Math.abs(Number(a.key) - n) ? b : a)).key

function Thumb({ layout, on, onPick }) {
  const { colors } = useTheme()
  const fill = on ? '#fff' : colors.textSecondary
  return (
    <TouchableOpacity onPress={() => onPick(layout.id)} accessibilityRole="button" accessibilityState={{ selected: on }} accessibilityLabel={`${layout.name}, ${layout.count} photos`}
      style={{ width: 66, alignItems: 'center', paddingVertical: 8, borderRadius: 12, borderWidth: 1.5, borderColor: on ? '#1E3A5F' : colors.border, backgroundColor: on ? '#1E3A5F' : colors.surfaceAlt }}>
      <Svg width={42} height={68} viewBox="0 0 100 100" preserveAspectRatio="none">
        {layout.slots.map((s, i) => <Rect key={i} x={s.x + 2} y={s.y + 2} width={Math.max(2, s.w - 4)} height={Math.max(2, s.h - 4)} fill={fill} opacity={0.75} />)}
      </Svg>
      <Txt weight="bold" size={11} color={on ? '#fff' : colors.textSecondary} style={{ marginTop: 4 }}>{layout.count}</Txt>
    </TouchableOpacity>
  )
}

export default function WeeklyCoverScreen({ navigation, route }) {
  const { colors } = useTheme()
  const insets = useSafeAreaInsets()
  const { width } = useWindowDimensions()
  const issueId = route?.params?.issueId
  const [state, setState] = useState({ loading: true, error: '', issue: null, savedAt: null })
  const [layout, setLayout] = useState(null)
  const [dirty, setDirty] = useState(false)
  const [busy, setBusy] = useState('')
  const [note, setNote] = useState('')

  const load = useCallback(async () => {
    setState(s => ({ ...s, loading: true, error: '' }))
    try {
      const r = await loadIssueLayout(issueId)
      setState({ loading: false, error: '', issue: r.issue, savedAt: r.layoutSavedAt })
      setLayout(r.layout ? layoutFrom(r.layout) : null)
      setDirty(false)
    } catch (e) { setState({ loading: false, error: e.message, issue: null, savedAt: null }) }
  }, [issueId])
  useEffect(() => { load() }, [load])

  const coverIndex = layout ? layout.pages.findIndex(p => p.kind === 'cover') : -1
  const page = coverIndex >= 0 ? layout.pages[coverIndex] : null
  const change = patch => { setLayout(l => updatePage(l, coverIndex, patch)); setDirty(true) }

  const preview = useMemo(() => {
    if (!layout || coverIndex < 0) return null
    try {
      const built = buildLayoutPages(normaliseLayout(layout), { content: {}, foundationOpen: true })
      return built.find(p => p.type === 'cover-v2') || null
    } catch { return null }
  }, [layout, coverIndex])

  async function startFrom(template) {
    setLayout(layoutFrom(instantiateTemplate(template)))
    setDirty(true)
  }

  async function addPhoto(i) {
    const perm = await ImagePicker.requestMediaLibraryPermissionsAsync()
    if (!perm.granted) { Alert.alert('Photos', 'Allow photo access in Settings to add pictures.'); return }
    const res = await ImagePicker.launchImageLibraryAsync({ mediaTypes: ['images'], quality: 0.85 })
    if (res.canceled || !res.assets?.length) return
    setBusy(`photo${i}`)
    try {
      const url = await uploadPicture(issueId, res.assets[0])
      const old = (page.photos || [])[i] || {}
      change({ photos: setPhotoAt(page.photos, i, { url, alt: old.alt || '', credit: old.credit || '', focus: old.focus || { x: 50, y: 50 } }) })
    } catch (e) { Alert.alert('Could not add the picture', e.message) } finally { setBusy('') }
  }

  async function save() {
    setBusy('save'); setNote('')
    try {
      const extras = saveExtras(layout)
      const at = await saveLayout(issueId, layout, { label: 'Cover from the phone', readingMinutes: extras.readingMinutes, coverUrl: extras.coverUrl, expectedAt: state.savedAt })
      setState(s => ({ ...s, savedAt: typeof at === 'string' ? at : s.savedAt }))
      setDirty(false); setNote('Saved. Open the issue as a reader to see it.')
    } catch (e) { Alert.alert('Could not save', e.message) } finally { setBusy('') }
  }

  function back() {
    if (!dirty) { navigation.goBack(); return }
    Alert.alert('Discard changes?', 'Your cover changes are not saved.', [{ text: 'Keep editing', style: 'cancel' }, { text: 'Discard', style: 'destructive', onPress: () => navigation.goBack() }])
  }

  const prevW = Math.min(width - 32, 300)
  const layoutId = page && layoutById(page.layout) ? page.layout : DEFAULT_LAYOUT
  const places = page ? photoPlaces(layoutId, page.photos) : []
  const overlay = page && page.overlay && typeof page.overlay === 'object' ? page.overlay : { strength: 62, tint: 'navy' }
  const empty = page ? emptySlotCount(layoutId, page.photos) : 0
  const accent = layout && typeof layout.accent === 'string' ? layout.accent : '#1E3A5F'

  return (
    <View style={{ flex: 1, backgroundColor: colors.background }}>
      <View style={{ paddingTop: insets.top + 6, paddingBottom: 10, paddingHorizontal: 14, flexDirection: 'row', alignItems: 'center', backgroundColor: colors.chromeBg || '#10213A' }}>
        <TouchableOpacity onPress={back} hitSlop={12} accessibilityLabel="Back" style={{ width: 40, height: 40, alignItems: 'center', justifyContent: 'center' }}><ArrowLeft size={22} color="#F5F0E8" /></TouchableOpacity>
        <Txt weight="serif" size={21} color="#F5F0E8" style={{ flex: 1, textAlign: 'center' }}>Design the cover</Txt>
        <View style={{ width: 40 }} />
      </View>
      <ScrollView contentContainerStyle={{ padding: 16, paddingBottom: insets.bottom + 120, gap: 14 }} keyboardShouldPersistTaps="handled" automaticallyAdjustKeyboardInsets>
        {state.loading ? <ActivityIndicator color="#1E3A5F" style={{ marginTop: 40 }} /> : state.error ? (
          <Card title="Could not open"><Sub>{state.error}</Sub><Btn label="Try again" onPress={load} /></Card>
        ) : !page ? (
          <Card title="Start a design">
            <Sub>{`Issue ${state.issue?.issue_number ?? ''} has no designed pages yet. Pick a starting point. It brings a cover and the usual pages, and you can change them on the website too.`}</Sub>
            {TEMPLATES.filter(t => t.slug === 'weekly-standard' || t.slug === 'magazine-feature' || t.slug === 'campus-roundup').map(t => (
              <Btn key={t.slug} label={t.name} onPress={() => startFrom(t)} />
            ))}
          </Card>
        ) : (
          <>
            <View style={{ alignItems: 'center' }}>
              <View style={{ width: prevW, height: prevW * 1.55, borderRadius: 18, overflow: 'hidden', borderWidth: 1, borderColor: colors.border }}>
                {preview ? <CoverPage page={preview} index={0} total={24} issue={state.issue} accent={accent} onNext={() => {}} /> : <View style={{ flex: 1, backgroundColor: '#08121F' }} />}
              </View>
              <Sub style={{ marginTop: 6 }}>How the cover looks. It redraws as you change things.</Sub>
            </View>

            <Card title="Words">
              <Field label="Small label above the title"><Input value={page.label || ''} onChangeText={v => change({ label: v })} maxLength={COVER_LIMITS.label} autoCapitalize="characters" placeholder="THE WEEKLY BLUEPRINT" /></Field>
              <Field label="Title (new line where you want a break)"><Input value={page.title || ''} onChangeText={v => change({ title: v })} multiline maxLength={COVER_LIMITS.title * 2} autoCapitalize="words" /></Field>
              <Field label="Subtitle (italic)"><Input value={page.subtitle || ''} onChangeText={v => change({ subtitle: v })} maxLength={COVER_LIMITS.subtitle} /></Field>
              <Field label="Series code, top right"><Input value={page.series || ''} onChangeText={v => change({ series: v })} maxLength={COVER_LIMITS.series} autoCapitalize="characters" placeholder="S01 / E01" /></Field>
              <Field label="Cover style"><Chips value={page.style === 'newspaper' ? 'newspaper' : 'collage'} onChange={v => change({ style: v })} options={[{ key: 'collage', label: 'Photo collage' }, { key: 'newspaper', label: 'Newspaper front page' }]} /></Field>
              <Field label="Title sits"><Chips value={page.titleAt === 'bottom' ? 'bottom' : 'middle'} onChange={v => change({ titleAt: v })} options={[{ key: 'middle', label: 'In the middle' }, { key: 'bottom', label: 'Low' }]} /></Field>
              {[['caps', 'Capital letters'], ['mark', 'UBP mark top left'], ['swipe', 'SWIPE hint'], ['counter', 'Page counter']].map(([k, label]) => (
                <Field key={k} label={label}><Chips value={page[k] === false ? 'off' : 'on'} onChange={v => change({ [k]: v === 'on' })} options={[{ key: 'on', label: 'On' }, { key: 'off', label: 'Off' }]} /></Field>
              ))}
            </Card>

            <Card title="Collage layout">
              <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{ gap: 8, paddingVertical: 4 }}>
                {LAYOUTS.map(l => <Thumb key={l.id} layout={l} on={l.id === layoutId} onPick={id => change({ layout: id })} />)}
              </ScrollView>
              <Sub style={{ marginTop: 8 }}>{`${layoutById(layoutId).name}. The number is how many photos it holds. Changing layout keeps your photos in order.`}</Sub>
            </Card>

            <Card title="Darkening">
              <Chips value={nearest(Number(overlay.strength) || 62)} onChange={v => change({ overlay: { ...overlay, strength: Number(v) } })} options={STRENGTHS} />
              <View style={{ height: 10 }} />
              <Chips value={overlay.tint === 'issue' ? 'issue' : 'navy'} onChange={v => change({ overlay: { ...overlay, tint: v } })} options={[{ key: 'navy', label: 'Navy' }, { key: 'issue', label: 'Issue colour' }]} />
            </Card>

            <Card title={`Photos (${places.length} places${empty ? `, ${empty} empty` : ''})`}>
              {empty > 0 ? <Sub>An empty place shows a colour block. Add a photo or pick a layout with fewer places.</Sub> : null}
              {places.map((p, i) => (
                <View key={i} style={{ marginTop: 12, paddingTop: 12, borderTopWidth: 1, borderTopColor: colors.border }}>
                  <View style={{ flexDirection: 'row', alignItems: 'center', gap: 12 }}>
                    <View style={{ width: 64, height: 64, borderRadius: 12, overflow: 'hidden', backgroundColor: colors.surfaceAlt }}>
                      {p && p.url ? <Image source={{ uri: p.url }} style={{ width: 64, height: 64 }} /> : null}
                    </View>
                    <View style={{ flex: 1 }}>
                      <Txt weight="semi" size={14}>{`Place ${i + 1}`}</Txt>
                      <Btn ghost label={busy === `photo${i}` ? 'Uploading...' : p && p.url ? 'Replace photo' : 'Add a photo'} onPress={() => addPhoto(i)} disabled={!!busy} style={{ marginTop: 6, minHeight: 40 }} />
                    </View>
                  </View>
                  {p && p.url ? (
                    <>
                      <Field label="What the photo shows (for screen readers)"><Input value={p.alt || ''} onChangeText={v => change({ photos: setPhotoAt(page.photos, i, { ...p, alt: v }) })} maxLength={160} /></Field>
                      <View style={{ flexDirection: 'row', gap: 8 }}>
                        <Btn ghost label="Move up" disabled={i === 0} onPress={() => change({ photos: swapPhotos(page.photos, i - 1, i) })} style={{ flex: 1, marginTop: 0, minHeight: 40 }} />
                        <Btn ghost label="Move down" disabled={i === places.length - 1} onPress={() => change({ photos: swapPhotos(page.photos, i, i + 1) })} style={{ flex: 1, marginTop: 0, minHeight: 40 }} />
                        <Btn ghost label="Remove" onPress={() => change({ photos: setPhotoAt(page.photos, i, null) })} style={{ flex: 1, marginTop: 0, minHeight: 40 }} />
                      </View>
                    </>
                  ) : null}
                </View>
              ))}
            </Card>
          </>
        )}
      </ScrollView>
      {page ? (
        <View style={{ position: 'absolute', left: 0, right: 0, bottom: 0, paddingHorizontal: 16, paddingBottom: insets.bottom + 10, paddingTop: 10, backgroundColor: colors.surface, borderTopWidth: 1, borderTopColor: colors.border }}>
          {note ? <Sub style={{ textAlign: 'center' }}>{note}</Sub> : null}
          <Btn label={busy === 'save' ? 'Saving...' : dirty ? 'Save the cover' : 'Saved'} onPress={save} disabled={!dirty || !!busy} style={{ marginTop: 6 }} />
        </View>
      ) : null}
    </View>
  )
}
