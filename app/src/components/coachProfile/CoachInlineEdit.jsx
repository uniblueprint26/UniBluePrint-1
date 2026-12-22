import { useEffect, useState } from 'react'
import { ActivityIndicator, KeyboardAvoidingView, Modal, Platform, Pressable, ScrollView, StyleSheet, Text, TextInput, TouchableOpacity, View } from 'react-native'
import { X } from 'lucide-react-native'
import Image from '../ui/Img'
import DragSheet from '../ui/DragSheet'
import ImageUploader from '../ui/ImageUploader'
import { TagField, ideasFor, CATEGORY_IDEAS } from '../studio/coachStudioParts'
import { coachStudioStyles } from '../studio/coachStudioStyles'
import { fonts, radius } from '../../constants/theme'
import { useTheme } from '../../context/ThemeContext'
import { supabase } from '../../lib/supabase'

// The small editor that opens when a coach taps a part of their own page.
// One part at a time. Photos save the moment they change. Text saves with Save.
const TITLES = {
  name: 'Name and details', tagline: 'Tagline', bio: 'Bio', services: 'Specialities and services',
  gallery: 'Photos', cover: 'Cover photo', avatar: 'Profile photo',
}
const splitLines = (t) => (t || '').split('\n').map(x => x.trim()).filter(Boolean)

export default function CoachInlineEdit({ field, userId, slug, current, onClose, onSaved }) {
  const { colors } = useTheme()
  const styles = coachStudioStyles(colors)
  const [vals, setVals] = useState({})
  const [gallery, setGallery] = useState([])
  const [busy, setBusy] = useState(false)
  const [err, setErr] = useState(false)

  useEffect(() => {
    if (!field) return
    setErr(false)
    setVals({
      display_name: current.name || '', category: current.category || '', location: current.location || '', from_price: current.from || '',
      tagline: current.tagline || '', bio: current.bio || '', services: (current.services || []).join('\n'),
    })
    setGallery(current.galleryUrls || [])
  }, [field])

  if (!field) return null
  const set = (k) => (v) => setVals(p => ({ ...p, [k]: v }))

  async function write(patch) {
    setBusy(true); setErr(false)
    try {
      const { error } = await supabase.from('coach_profiles').update(patch).eq('user_id', userId)
      if (error) throw error
      onSaved && onSaved()
      return true
    } catch { setErr(true); return false } finally { setBusy(false) }
  }
  const t = (v) => (v || '').trim() || null
  async function save() {
    let patch = null
    if (field === 'name') patch = { display_name: t(vals.display_name), category: t(vals.category), location: t(vals.location), from_price: t(vals.from_price) }
    if (field === 'tagline') patch = { tagline: t(vals.tagline) }
    if (field === 'bio') patch = { bio: (vals.bio || '').trim() }
    if (field === 'services') patch = { services: splitLines(vals.services) }
    if (patch && await write(patch)) onClose()
  }
  const text = (k, label, opts = {}) => (
    <>
      <Text style={[styles.editLabel, { marginTop: 14 }]}>{label}</Text>
      <TextInput
        style={[styles.editInput, opts.lines ? { minHeight: 24 * opts.lines } : null]}
        value={vals[k] || ''}
        onChangeText={set(k)}
        multiline={!!opts.lines}
        textAlignVertical={opts.lines ? 'top' : 'center'}
        placeholder={opts.placeholder}
        placeholderTextColor={colors.light}
        maxLength={opts.max}
      />
    </>
  )
  const isText = ['name', 'tagline', 'bio', 'services'].includes(field)
  const folder = slug

  return (
    <Modal visible transparent animationType="fade" onRequestClose={onClose}>
      <Pressable style={s.backdrop} onPress={onClose} accessibilityRole="button" accessibilityLabel="Close">
        <KeyboardAvoidingView behavior={Platform.OS === 'ios' ? 'padding' : undefined} style={{ justifyContent: 'flex-end' }}>
          <DragSheet onClose={onClose} style={[s.sheet, { backgroundColor: colors.surface }]}>
            <View style={[s.handle, { backgroundColor: colors.border }]} />
            <View style={s.head}>
              <Text style={[s.title, { color: colors.textPrimary }]}>{TITLES[field]}</Text>
              <TouchableOpacity onPress={onClose} hitSlop={10} accessibilityRole="button" accessibilityLabel="Close"><X size={18} color={colors.textSecondary} /></TouchableOpacity>
            </View>
            <ScrollView keyboardShouldPersistTaps="handled" style={{ maxHeight: 460 }} showsVerticalScrollIndicator={false}>
              {field === 'name' && (
                <>
                  {text('display_name', 'Name', { max: 80 })}
                  {text('category', 'What you do', { max: 80, placeholder: 'e.g. Personal Training' })}
                  <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 8, marginTop: 8 }}>
                    {CATEGORY_IDEAS.slice(0, 8).map(x => (
                      <TouchableOpacity key={x} onPress={() => set('category')(x)} accessibilityRole="button" style={{ paddingHorizontal: 11, paddingVertical: 7, borderRadius: 999, borderWidth: 1, borderColor: vals.category === x ? colors.accentBg : colors.border, backgroundColor: vals.category === x ? colors.accentBg : 'transparent' }}>
                        <Text style={{ color: vals.category === x ? colors.accentFg : colors.textSecondary, fontSize: 13 }}>{x}</Text>
                      </TouchableOpacity>
                    ))}
                  </View>
                  {text('location', 'Where you work', { max: 60, placeholder: 'e.g. Dublin' })}
                  {text('from_price', 'Prices from', { max: 40, placeholder: 'e.g. 50 per session' })}
                </>
              )}
              {field === 'tagline' && text('tagline', 'One short line', { lines: 2, max: 120 })}
              {field === 'bio' && text('bio', 'Tell people what you help with and how you work', { lines: 7, max: 1200 })}
              {field === 'services' && (
                <TagField label="What you offer" hint="Tap one of yours to remove it." value={vals.services} onChange={set('services')} ideas={ideasFor(current.category)} placeholder="e.g. Fat loss" max={50} colors={colors} styles={styles} />
              )}
              {field === 'avatar' && (
                <ImageUploader bucket="coach-photos" storagePath={`${folder}/photo-${Date.now()}.jpg`} currentUrl={current.photoUrl} onUpload={async (u) => { if (await write({ photo_url: u })) onClose() }} label="Profile photo" size={96} />
              )}
              {field === 'cover' && (
                <ImageUploader bucket="coach-photos" storagePath={`${folder}/cover-${Date.now()}.jpg`} currentUrl={current.coverUrl} onUpload={async (u) => { if (await write({ hero_url: u })) onClose() }} label="Cover photo" size={96} />
              )}
              {field === 'gallery' && (
                <>
                  <Text style={[styles.editHint, { marginTop: 10 }]}>Tap a photo to remove it. Up to 8.</Text>
                  <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 8, marginTop: 10 }}>
                    {gallery.map((u, i) => (
                      <TouchableOpacity key={u + i} accessibilityRole="button" accessibilityLabel="Remove this photo" onPress={async () => { const next = gallery.filter((_, k) => k !== i); if (await write({ gallery_urls: next.length ? next : null })) setGallery(next) }}>
                        <Image source={{ uri: u }} style={{ width: 86, height: 86, borderRadius: 12, backgroundColor: colors.surfaceSunk }} />
                        <View style={{ position: 'absolute', top: 4, right: 4, backgroundColor: colors.overlay, borderRadius: 10, padding: 3 }}><X size={11} color="#FFFFFF" strokeWidth={2.4} /></View>
                      </TouchableOpacity>
                    ))}
                  </View>
                  {gallery.length < 8 && (
                    <ImageUploader key={gallery.length} bucket="coach-photos" storagePath={`${folder}/gallery-${Date.now()}.jpg`} currentUrl={null} onUpload={async (u) => { const next = [...gallery, u]; if (await write({ gallery_urls: next })) setGallery(next) }} label="Add a photo" size={64} />
                  )}
                </>
              )}
              {err && <Text style={[styles.editSavedText, { marginTop: 12 }]}>Could not save. Check your connection and try again.</Text>}
            </ScrollView>
            {isText ? (
              <TouchableOpacity accessibilityRole="button" style={[styles.editSaveBtn, { marginTop: 16 }, busy && { opacity: 0.7 }]} onPress={save} disabled={busy} activeOpacity={0.8}>
                {busy ? <ActivityIndicator size="small" color={colors.accentFg} /> : <Text style={styles.editSaveBtnText}>Save</Text>}
              </TouchableOpacity>
            ) : (
              <TouchableOpacity accessibilityRole="button" style={[styles.editSaveBtn, { marginTop: 16 }]} onPress={onClose} activeOpacity={0.8}>
                <Text style={styles.editSaveBtnText}>Done</Text>
              </TouchableOpacity>
            )}
          </DragSheet>
        </KeyboardAvoidingView>
      </Pressable>
    </Modal>
  )
}

const s = StyleSheet.create({
  backdrop: { flex: 1, backgroundColor: 'rgba(0,0,0,0.45)', justifyContent: 'flex-end' },
  sheet: { borderTopLeftRadius: radius.card + 4, borderTopRightRadius: radius.card + 4, paddingHorizontal: 20, paddingTop: 10, paddingBottom: 30 },
  handle: { alignSelf: 'center', width: 40, height: 4, borderRadius: 2, marginBottom: 12 },
  head: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', marginBottom: 4 },
  title: { fontFamily: fonts.serif, fontSize: 21 },
})
