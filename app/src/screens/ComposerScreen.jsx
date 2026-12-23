import DragSheet from '../components/ui/DragSheet'
import { useEffect, useState } from 'react'
import { ActivityIndicator, Alert, KeyboardAvoidingView, Modal, Platform, Pressable, ScrollView, Text, TextInput, TouchableOpacity, View } from 'react-native'
import { useSafeAreaInsets } from 'react-native-safe-area-context'
import * as ImagePicker from 'expo-image-picker'
import { SaveFormat, manipulateAsync } from 'expo-image-manipulator'
import AsyncStorage from '@react-native-async-storage/async-storage'
import { Archive, Camera, ChevronDown, ChevronLeft, ChevronUp, Play, RefreshCw, Video, X } from 'lucide-react-native'
import { spacing } from '../constants/theme'
import { success } from '../lib/haptics'
import SuccessTick from '../components/ui/SuccessTick'
import { useTheme } from '../context/ThemeContext'
import { COMPOSER_MOODS, MOOD_FIRST_GROUPS, MOOD_MORE_GROUPS, isFirstMood, moodDef } from '../constants/moods'
import { DEFAULT_AUDIENCE } from '../constants/pillars'
import { GUIDELINES_MESSAGE, checkText } from '../lib/moderation'
import { useAuth } from '../context/AuthContext'
import { supabase } from '../lib/supabase'
import { AUDIENCE_KEYS, MAX_POST_IMAGES, createClip, createPost, createThread } from '../lib/feed'
import AudiencePicker, { AudienceChip } from '../components/feed/AudiencePicker'
import PostTypeTiles from '../components/feed/PostTypeTiles'
import ImageStrip from '../components/feed/ImageStrip'
import { AUDIENCE_KEY_PREFIX, CLIP_TYPES, MAX_BYTES, MAX_CLIP_SECONDS, MAX_DIM, MAX_VIDEO_BYTES, initialsOf } from '../components/composer/composerScreenData'
import { composerStyles } from '../components/composer/composerScreenStyles'
import { readFileBody } from '../lib/uploadBody'

// Composer: two steps, all writing to public.feed_posts.
//
//   Step 1 "Post sheet": pick what to make (Take, Post, Clip or Live) and where
//                  it goes (Course Connect, Campus Connect or Friends only),
//                  then Continue. Course Connect is listed first and is the
//                  default. The last audience is remembered per user in
//                  AsyncStorage. Live opens the camera instead: its audience
//                  is chosen after the shot.
//   Step 2 compose: the compose UI for the chosen type:
//     Take  -> post_type = 'thread': the Mood Board (nine words first: three
//              happy, three in between, three bad, then "More feelings" for
//              the rest), then a short text.
//     Post  -> post_type = 'post': one to six pictures (required) + optional
//              caption. Pictures can be reordered and removed. The first is
//              the cover (photo_url); all are saved in image_urls.
//     Clip  -> post_type = 'clip': a short video (required) + optional caption.
//     Live  -> LiveCapture, then LiveCompose (see screens/Live*Screen.jsx).
//   A small audience chip at the top of step 2 changes the audience.
//
// "Mood Board" now means only the mood picker. The word "Thread" is never
// shown to a user: a Take is stored as post_type 'thread'.
//
// Anything typed (Take text and both captions) goes through lib/moderation.js
// checkText before it is submitted; the database repeats a shorter check
// (20261118121000_feed_text_guard.sql).
//
// Pictures upload to the feed-photos bucket under the member's own folder, 10MB
// a picture. Clips upload to feed-clips (20261116233209_feed_clips.sql).
//
// route.params (all optional) support the contextual share-prompt flow:
//   initialTab   - 'thread' (Take) | 'post' | 'clip'. When set, the Post sheet
//                  is skipped and step 2 opens directly.
//   initialAudience - 'course' | 'campus' | 'friends'. Starts on that audience
//                  instead of the last one used (Course Connect's share row
//                  passes 'course').
//   initialText  - pre-filled body text
//   initialMood  - pre-selected mood id (Take only)

export default function ComposerScreen({ navigation, route }) {
  const insets = useSafeAreaInsets()
  const { colors } = useTheme()
  const s = composerStyles(colors)
  const { user } = useAuth()
  const fullName = user?.user_metadata?.full_name || user?.email?.split('@')[0] || 'You'
  const initials = initialsOf(fullName)

  const initialTabParam = route?.params?.initialTab
  const hasInitialTab = ['thread', 'post', 'clip'].includes(initialTabParam)
  const [step, setStep] = useState(hasInitialTab ? 'compose' : 'pick')
  const [tab, setTab] = useState(hasInitialTab ? initialTabParam : 'thread')
  const audienceParam = AUDIENCE_KEYS.includes(route?.params?.initialAudience) ? route.params.initialAudience : null
  const [audience, setAudience] = useState(audienceParam || DEFAULT_AUDIENCE)
  const [moreMoods, setMoreMoods] = useState(false)
  const [audienceSheetOpen, setAudienceSheetOpen] = useState(false)
  const [uploadNote, setUploadNote] = useState(null)
  const initialMood = COMPOSER_MOODS.some(m => m.id === route?.params?.initialMood) ? route.params.initialMood : 'flying_it'
  const [mood, setMood] = useState(initialMood)
  const [threadText, setThreadText] = useState(route?.params?.initialText || '')
  const [caption, setCaption] = useState(initialTabParam === 'post' ? (route?.params?.initialText || '') : '')
  const [clipCaption, setClipCaption] = useState('')
  const [photos, setPhotos] = useState([]) // [{ key, uri, width }] in the member's order
  const [localVideoUri, setLocalVideoUri] = useState(null)
  const [posting, setPosting] = useState(false)
  const [done, setDone] = useState(false)
  const [firstPost, setFirstPost] = useState(false)
  const [errorMsg, setErrorMsg] = useState(null)

  const activeMood = moodDef(mood) || COMPOSER_MOODS[0]
  const isThread = tab === 'thread'
  const isPost   = tab === 'post'
  const isClip   = tab === 'clip'
  const isLive   = tab === 'live'
  const moreOpenByPick = !isFirstMood(mood)
  const canPost = isThread
    ? threadText.trim().length > 0
    : isPost
      ? photos.length > 0
      : !!localVideoUri

  // Remember the last audience per user. Reads once; a first-time user stays on
  // Course Connect.
  useEffect(() => {
    if (!user?.id || audienceParam) return undefined
    let cancelled = false
    AsyncStorage.getItem(AUDIENCE_KEY_PREFIX + user.id)
      .then(v => { if (!cancelled && AUDIENCE_KEYS.includes(v)) setAudience(v) })
      .catch(() => {})
    return () => { cancelled = true }
  }, [user?.id])

  function chooseAudience(key) {
    setAudience(key)
    if (user?.id) AsyncStorage.setItem(AUDIENCE_KEY_PREFIX + user.id, key).catch(() => {})
  }

  function onContinue() {
    if (isLive) {
      navigation.navigate('LiveCapture')
      return
    }
    setErrorMsg(null)
    setStep('compose')
  }

  function onBack() {
    if (step === 'compose') { setStep('pick'); setErrorMsg(null) } else navigation.goBack()
  }

  async function pickPhotos() {
    const room = MAX_POST_IMAGES - photos.length
    if (room <= 0) {
      Alert.alert('That is six pictures', 'A post can have up to 6 pictures. Remove one to add another.')
      return
    }
    // Android uses the system photo picker and needs no permission.
    if (Platform.OS === 'ios') {
      const { status } = await ImagePicker.requestMediaLibraryPermissionsAsync()
      if (status !== 'granted') {
        Alert.alert('Permission required', 'Please allow access to your photo library in Settings to add pictures.', [{ text: 'OK' }])
        return
      }
    }
    const result = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ['images'],
      allowsMultipleSelection: true,
      selectionLimit: room,
      orderedSelection: true,
      quality: 0.9,
    })
    if (result.canceled || !result.assets?.length) return

    const added = []
    let skipped = 0
    for (const asset of result.assets.slice(0, room)) {
      const mime = (asset.mimeType || '').toLowerCase()
      const uri = (asset.uri || '').toLowerCase()
      const validType =
        mime.startsWith('image/jpeg') || mime.startsWith('image/png') || mime.startsWith('image/webp') ||
        uri.endsWith('.jpg') || uri.endsWith('.jpeg') || uri.endsWith('.png') || uri.endsWith('.webp') ||
        uri.startsWith('blob:') || uri.startsWith('data:image') || uri.startsWith('ph://') || uri.startsWith('content://')
      if ((asset.fileSize && asset.fileSize > MAX_BYTES) || !validType) { skipped += 1; continue }
      added.push({ key: `${Date.now()}-${added.length}-${Math.random().toString(36).slice(2, 6)}`, uri: asset.uri, width: asset.width || 0 })
    }
    if (skipped > 0) {
      Alert.alert(
        skipped === 1 ? 'One picture skipped' : `${skipped} pictures skipped`,
        'Pictures must be a JPG, PNG or WebP under 10 MB.',
      )
    }
    if (added.length) {
      setPhotos(prev => [...prev, ...added].slice(0, MAX_POST_IMAGES))
      setErrorMsg(null)
    }
  }

  function removePhoto(key) {
    setPhotos(prev => prev.filter(p => p.key !== key))
  }

  function movePhoto(key, dir) {
    setPhotos(prev => {
      const i = prev.findIndex(p => p.key === key)
      const j = i + dir
      if (i < 0 || j < 0 || j >= prev.length) return prev
      const next = prev.slice()
      ;[next[i], next[j]] = [next[j], next[i]]
      return next
    })
  }

  async function pickVideo() {
    // Android uses the system photo picker and needs no permission.
    if (Platform.OS === 'ios') {
      const { status } = await ImagePicker.requestMediaLibraryPermissionsAsync()
      if (status !== 'granted') {
        Alert.alert('Permission required', 'Please allow access to your photo library in Settings to add a clip.', [{ text: 'OK' }])
        return
      }
    }
    const result = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ImagePicker.MediaTypeOptions.Videos,
      quality: 1,
      videoMaxDuration: MAX_CLIP_SECONDS, // best-effort, honoured on iOS, ignored on Android/web
    })
    if (result.canceled || !result.assets?.length) return
    const asset = result.assets[0]

    if (asset.fileSize && asset.fileSize > MAX_VIDEO_BYTES) {
      Alert.alert('File too large', 'Please choose a clip under 50 MB.')
      return
    }
    if (asset.duration && asset.duration / 1000 > MAX_CLIP_SECONDS + 2) {
      Alert.alert('Clip too long', `Please choose a clip under ${MAX_CLIP_SECONDS} seconds.`)
      return
    }
    setLocalVideoUri(asset.uri)
    setErrorMsg(null)
  }

  // Uploads one picture to the member's own folder. Large pictures are resized
  // to MAX_DIM wide and every picture is saved as JPEG. Returns { url, path }.
  async function uploadPhoto(photo, index) {
    const actions = !photo.width || photo.width > MAX_DIM ? [{ resize: { width: MAX_DIM } }] : []
    const processed = await manipulateAsync(photo.uri, actions, { compress: 0.85, format: SaveFormat.JPEG })
    const file = await readFileBody(processed.uri)
    if (file.size > MAX_BYTES) {
      throw new Error('A picture is still over 10 MB after compression. Please choose a smaller one.')
    }
    const storagePath = `${user.id}/${Date.now()}-${index}.jpg`
    const { error: uploadErr } = await supabase.storage
      .from('feed-photos')
      .upload(storagePath, file.buffer, { contentType: 'image/jpeg', upsert: false })
    if (uploadErr) throw uploadErr
    const { data: { publicUrl } } = supabase.storage.from('feed-photos').getPublicUrl(storagePath)
    return { url: publicUrl, path: storagePath }
  }

  async function uploadVideo() {
    const file = await readFileBody(localVideoUri)
    if (file.size > MAX_VIDEO_BYTES) {
      throw new Error('Clip is over 50 MB. Please choose a shorter clip.')
    }
    const contentType = CLIP_TYPES[file.type] ? file.type : 'video/mp4'
    const storagePath = `${user.id}/${Date.now()}.${CLIP_TYPES[contentType]}`
    const { error: uploadErr } = await supabase.storage
      .from('feed-clips')
      .upload(storagePath, file.buffer, { contentType, upsert: false })
    if (uploadErr) throw uploadErr
    const { data: { publicUrl } } = supabase.storage.from('feed-clips').getPublicUrl(storagePath)
    return publicUrl
  }

  async function submit() {
    if (!canPost || posting) return
    const text = isThread ? threadText : isPost ? caption : clipCaption
    if (!checkText(text).ok) {
      setErrorMsg(GUIDELINES_MESSAGE)
      return
    }
    setPosting(true)
    setErrorMsg(null)
    try {
      // Is this their very first post? Asked before it is saved, so the answer is not 1 too late.
      let first = false
      try {
        const { count } = await supabase.from('feed_posts').select('id', { count: 'exact', head: true }).eq('user_id', user.id)
        first = count === 0
      } catch { /* the moment is a bonus, never a blocker */ }
      if (isThread) {
        await createThread({ userId: user.id, mood, body: threadText.trim(), audience })
      } else if (isPost) {
        const uploaded = []
        try {
          for (let i = 0; i < photos.length; i += 1) {
            setUploadNote(photos.length > 1 ? `Uploading ${i + 1} of ${photos.length}` : null)
            uploaded.push(await uploadPhoto(photos[i], i))
          }
          await createPost({ userId: user.id, photoUrls: uploaded.map(u => u.url), caption: caption.trim(), audience })
        } catch (e) {
          // Do not leave half a post's pictures in storage.
          if (uploaded.length) supabase.storage.from('feed-photos').remove(uploaded.map(u => u.path)).catch(() => {})
          throw e
        }
      } else {
        const videoUrl = await uploadVideo()
        await createClip({ userId: user.id, videoUrl, caption: clipCaption.trim(), audience })
      }
      success()
      setFirstPost(first)
      setDone(true)
      await new Promise(r => setTimeout(r, first ? 2200 : 700))
      navigation.goBack()
    } catch (e) {
      // The database repeats the guideline check; show the same calm line.
      const raw = String(e?.message || '')
      setErrorMsg(
        /feed_text_guard/.test(raw) ? GUIDELINES_MESSAGE
          : /network request failed|failed to fetch|network error|timed out|offline/i.test(raw) ? 'Could not reach UniBlueprint. Check your connection and try again.'
          : (raw || 'Could not post. Please try again.'),
      )
    } finally {
      setPosting(false)
      setUploadNote(null)
    }
  }

  function renderMoodGrid(moods) {
    return (
      <View style={s.moodGrid}>
        {moods.map(m => {
          const selected = m.id === mood
          return (
            <TouchableOpacity
              key={m.id}
              style={[
                s.moodChip,
                selected
                  ? { backgroundColor: m.bg, borderColor: m.color }
                  : { backgroundColor: colors.surface, borderColor: colors.border },
              ]}
              onPress={() => setMood(m.id)}
              activeOpacity={0.8}
              accessibilityRole="radio"
              accessibilityState={{ selected }}
              accessibilityLabel={m.label}
            >
              <Text style={s.moodEmoji}>{m.emoji}</Text>
              <Text style={[s.moodLabel, { color: colors.textPrimary }]} numberOfLines={2}>{m.label}</Text>
            </TouchableOpacity>
          )
        })}
      </View>
    )
  }

  if (step === 'pick') {
    return (
      <View style={{ flex: 1, backgroundColor: colors.surface }}>
        <View style={{ paddingTop: insets.top }}>
          <View style={s.sheetHandle} />
          <View style={s.sheetHeader}>
            <Text style={s.sheetTitle}>Post</Text>
            <TouchableOpacity
              style={s.closeBtn}
              onPress={() => navigation.goBack()}
              accessibilityRole="button"
              accessibilityLabel="Close"
            >
              <X size={14} color={colors.textPrimary} strokeWidth={2} />
            </TouchableOpacity>
          </View>
        </View>

        <ScrollView
          contentContainerStyle={{ paddingHorizontal: 22, paddingTop: 8, paddingBottom: 24 }}
          showsVerticalScrollIndicator={false}
        >
          <PostTypeTiles value={tab} onChange={setTab} />

          {isLive ? (
            <View style={s.liveNote}>
              <View style={s.liveNoteRow}>
                <Camera size={18} color={colors.textPrimary} strokeWidth={1.8} style={{ marginTop: 2 }} />
                <Text style={s.liveNoteText}>
                  <Text style={s.liveNoteBold}>Live uses both cameras at once. </Text>
                  You can post it at any time. There is no gallery, only what is in front of you. Others see it for 24 hours. You choose who sees it after the shot.
                </Text>
              </View>
              <TouchableOpacity
                style={s.archiveLink}
                onPress={() => navigation.navigate('LiveArchive')}
                accessibilityRole="button"
                accessibilityLabel="Your Live archive"
              >
                <Archive size={14} color={colors.textSecondary} strokeWidth={1.9} />
                <Text style={s.archiveLinkText}>Your Live archive</Text>
              </TouchableOpacity>
            </View>
          ) : (
            <>
              <Text style={s.pickLabel}>Post to</Text>
              <AudiencePicker value={audience} onChange={chooseAudience} />
            </>
          )}
        </ScrollView>

        <View style={[s.continueBar, { paddingBottom: insets.bottom + 16 }]}>
          <TouchableOpacity style={[s.postBtn, s.postBtnRow]} onPress={onContinue} activeOpacity={0.8} accessibilityRole="button">
            {isLive && <Camera size={18} color={colors.accentFg} strokeWidth={1.9} />}
            <Text style={s.postBtnText}>{isLive ? 'Open camera' : 'Continue'}</Text>
          </TouchableOpacity>
        </View>
      </View>
    )
  }

  return (
    <KeyboardAvoidingView
      style={{ flex: 1, backgroundColor: colors.background }}
      behavior={Platform.OS === 'ios' ? 'padding' : undefined}
    >
      <View style={{ paddingTop: insets.top }}>
        <View style={s.header}>
          <TouchableOpacity
            style={s.closeBtn}
            onPress={onBack}
            accessibilityRole="button"
            accessibilityLabel="Back"
          >
            <ChevronLeft size={16} color={colors.textPrimary} strokeWidth={2} />
          </TouchableOpacity>
          <Text style={s.headerTitle}>Post</Text>
          <TouchableOpacity
            style={s.closeBtn}
            onPress={() => navigation.goBack()}
            accessibilityRole="button"
            accessibilityLabel="Close"
          >
            <X size={14} color={colors.textPrimary} strokeWidth={2} />
          </TouchableOpacity>
        </View>
      </View>

      <ScrollView contentContainerStyle={{ paddingBottom: insets.bottom + 28 }} keyboardShouldPersistTaps="handled">
        <View style={s.postingAs}>
          <View style={s.avatar}><Text style={s.avatarText}>{initials}</Text></View>
          <Text style={s.postingAsText} numberOfLines={1}>{fullName}</Text>
          <AudienceChip value={audience} onPress={() => setAudienceSheetOpen(true)} />
        </View>

        <View style={s.body}>
          {isThread ? (
            <>
              <Text style={s.sectionLabel}>Mood Board</Text>
              <Text style={s.sectionHint}>Pick how you feel. It goes with your take.</Text>
              {MOOD_FIRST_GROUPS.map(group => (
                <View key={group.key} style={s.moodGroup}>
                  <Text style={s.moodGroupTitle}>{group.title}</Text>
                  {renderMoodGrid(group.moods)}
                </View>
              ))}
              <TouchableOpacity
                style={s.moreBtn}
                onPress={() => setMoreMoods(v => !v)}
                activeOpacity={0.7}
                accessibilityRole="button"
                accessibilityState={{ expanded: moreMoods || moreOpenByPick }}
                accessibilityLabel={(moreMoods || moreOpenByPick) ? 'Show fewer feelings' : 'Show more feelings'}
              >
                <Text style={s.moreBtnText}>{(moreMoods || moreOpenByPick) ? 'Fewer feelings' : 'More feelings'}</Text>
                {(moreMoods || moreOpenByPick)
                  ? <ChevronUp size={14} color={colors.textSecondary} strokeWidth={2} />
                  : <ChevronDown size={14} color={colors.textSecondary} strokeWidth={2} />}
              </TouchableOpacity>
              {(moreMoods || moreOpenByPick) && MOOD_MORE_GROUPS.map(group => (
                <View key={group.key} style={s.moodGroup}>
                  <Text style={s.moodGroupTitle}>{group.title}</Text>
                  {renderMoodGrid(group.moods)}
                </View>
              ))}

              <Text style={s.sectionLabel}>Your take</Text>
              <TextInput
                accessibilityLabel="Write your Take"
                multiline
                numberOfLines={4}
                maxLength={280}
                value={threadText}
                onChangeText={t => { setThreadText(t); if (errorMsg === GUIDELINES_MESSAGE) setErrorMsg(null) }}
                placeholder={`What's your take? You are feeling ${activeMood.label.toLowerCase()}.`}
                placeholderTextColor={colors.textTertiary}
                style={s.textArea}
              />
              <Text style={s.charCount}>{threadText.length}/280</Text>
            </>
          ) : isPost ? (
            <>
              {photos.length > 0 ? (
                <ImageStrip photos={photos} max={MAX_POST_IMAGES} onAdd={pickPhotos} onRemove={removePhoto} onMove={movePhoto} />
              ) : (
                <TouchableOpacity style={s.dropzone} onPress={pickPhotos} activeOpacity={0.8} accessibilityRole="button" accessibilityLabel="Add pictures">
                  <Camera size={26} color={colors.textTertiary} strokeWidth={1.6} />
                  <Text style={s.dropzoneTitle}>Add pictures</Text>
                  <Text style={s.dropzoneSub}>Up to {MAX_POST_IMAGES} pictures, JPG, PNG or WebP, 10MB each</Text>
                </TouchableOpacity>
              )}

              <Text style={s.sectionLabel}>Caption</Text>
              <TextInput
                accessibilityLabel="Write a caption"
                multiline
                numberOfLines={3}
                maxLength={500}
                value={caption}
                onChangeText={t => { setCaption(t); if (errorMsg === GUIDELINES_MESSAGE) setErrorMsg(null) }}
                placeholder="Write a caption…"
                placeholderTextColor={colors.textTertiary}
                style={s.textArea}
              />
            </>
          ) : (
            <>
              {localVideoUri ? (
                <View style={s.photoPreviewWrap}>
                  <View style={s.clipPreview}>
                    <View style={s.clipPlayBadge}>
                      <Play size={20} color="#fff" strokeWidth={1.8} />
                    </View>
                    <Text style={s.clipPreviewText}>Clip selected</Text>
                  </View>
                  <TouchableOpacity accessibilityRole="button" style={s.changePhotoBtn} onPress={pickVideo} activeOpacity={0.8}>
                    <RefreshCw size={12} color={colors.textPrimary} strokeWidth={2} />
                    <Text style={s.changePhotoBtnText}>Change clip</Text>
                  </TouchableOpacity>
                </View>
              ) : (
                <TouchableOpacity accessibilityRole="button" style={s.dropzone} onPress={pickVideo} activeOpacity={0.8}>
                  <Video size={26} color={colors.textTertiary} strokeWidth={1.6} />
                  <Text style={s.dropzoneTitle}>Add a clip</Text>
                  <Text style={s.dropzoneSub}>Up to {MAX_CLIP_SECONDS}s, 50MB</Text>
                </TouchableOpacity>
              )}

              <Text style={s.sectionLabel}>Caption</Text>
              <TextInput
                accessibilityLabel="Write a caption"
                multiline
                numberOfLines={3}
                maxLength={500}
                value={clipCaption}
                onChangeText={t => { setClipCaption(t); if (errorMsg === GUIDELINES_MESSAGE) setErrorMsg(null) }}
                placeholder="Write a caption…"
                placeholderTextColor={colors.textTertiary}
                style={s.textArea}
              />
            </>
          )}
        </View>

        {!!errorMsg && <Text style={s.errorText}>{errorMsg}</Text>}

        <View style={{ marginHorizontal: spacing.md, marginTop: spacing.md }}>
          <TouchableOpacity accessibilityRole="button"
            style={[s.postBtn, !canPost && s.postBtnDisabled]}
            onPress={submit}
            disabled={!canPost || posting}
            activeOpacity={0.8}
          >
            {posting
              ? (
                <View style={s.postingRow}>
                  <ActivityIndicator size="small" color={colors.accentFg} />
                  {!!uploadNote && <Text style={s.postBtnText}>{uploadNote}</Text>}
                </View>
              )
              : <Text style={s.postBtnText}>Post</Text>}
          </TouchableOpacity>
        </View>
      </ScrollView>

      <Modal visible={audienceSheetOpen} transparent animationType="fade" onRequestClose={() => setAudienceSheetOpen(false)}>
        <Pressable accessibilityRole="button" accessibilityLabel="Close" style={s.backdrop} onPress={() => setAudienceSheetOpen(false)}>
          <DragSheet onClose={() => setAudienceSheetOpen(false)} style={[s.audienceSheet, { paddingBottom: insets.bottom + 24 }]}>
            <View style={s.sheetHandleInline} />
            <Text style={s.audienceSheetTitle}>Post to</Text>
            <AudiencePicker
              value={audience}
              onChange={key => { chooseAudience(key); setAudienceSheetOpen(false) }}
            />
          </DragSheet>
        </Pressable>
      </Modal>
      {done ? <SuccessTick title={firstPost ? 'Your first post is up' : undefined} sub={firstPost ? 'Welcome to the network. Everyone on Course Connect can see it.' : undefined} /> : null}
    </KeyboardAvoidingView>
  )
}

