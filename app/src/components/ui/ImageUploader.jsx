/**
 * ImageUploader — shared pick / compress / upload component.
 *
 * Used in four contexts:
 *   profile-pictures  — ProfileScreen "Edit Profile" (self-serve, fixed path, upsert)
 *   coach-photos      — admin/operations only, no mobile UI yet
 *   partner-logos     — admin/operations only, no mobile UI yet
 *   ad-images         — PostAdModal (self-serve, timestamp path)
 *
 * Props:
 *   bucket       — Supabase Storage bucket name
 *   storagePath  — path within the bucket, e.g. `${userId}/avatar.jpg`
 *   currentUrl   — existing public URL shown as preview
 *   onUpload     — (url: string) => void or a promise. Called with the public URL on success.
 *                  If it throws, the member sees the error and can retry.
 *   label        — optional label above the picker (default 'Photo')
 *   size         — preview circle diameter in px (default 80)
 *   autoUpload   — upload as soon as a photo is picked, with no second button. Used for
 *                  the profile photo, where the crop screen is already the confirm step.
 */

import { useState } from 'react'
import {
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
  ActivityIndicator,
  Alert,
  Platform,
} from 'react-native'
import Image from './Img'
import * as ImagePicker from 'expo-image-picker'
import { manipulateAsync, SaveFormat } from 'expo-image-manipulator'
import { Camera, Upload, X, RefreshCw } from 'lucide-react-native'
import { supabase } from '../../lib/supabase'
import { fonts, radius } from '../../constants/theme'
import { useTheme } from '../../context/ThemeContext'
import { readFileBody } from '../../lib/uploadBody'

// ── Config ────────────────────────────────────────────────────────────────────

// Max longest-edge dimension after resize, per bucket
const MAX_DIM = {
  'profile-pictures':    600,
  'coach-photos':        800,
  'partner-logos':       400,
  'ad-images':           1200,
  'campus-board-photos': 1200,
}

const MAX_BYTES = 5 * 1024 * 1024  // 5 MB

// ── Component ─────────────────────────────────────────────────────────────────

export default function ImageUploader({
  bucket,
  storagePath,
  currentUrl  = null,
  onUpload,
  label       = 'Photo',
  size        = 80,
  autoUpload  = false,
}) {
  const { colors } = useTheme()
  const s = getStyles(colors)
  const [localUri,  setLocalUri]  = useState(null)   // picked, awaiting user confirmation
  const [uploading, setUploading] = useState(false)
  const [errorMsg,  setErrorMsg]  = useState(null)
  const [uploaded,  setUploaded]  = useState(null)   // the photo's URL once this session uploaded

  // ── Pick ────────────────────────────────────────────────────────────────────

  async function pickImage() {
    // iOS asks for the photo library. Android uses the system photo picker, which needs
    // no permission (the build declares no photo permission, Google Play photo policy).
    if (Platform.OS === 'ios') {
      const { status } = await ImagePicker.requestMediaLibraryPermissionsAsync()
      if (status !== 'granted') {
        Alert.alert(
          'Permission required',
          'Please allow access to your photo library in Settings to upload an image.',
          [{ text: 'OK' }],
        )
        return
      }
    }

    const result = await ImagePicker.launchImageLibraryAsync({
      mediaTypes:    ImagePicker.MediaTypeOptions.Images,
      allowsEditing: true,
      aspect:        [1, 1],
      quality:       0.9,
    })

    if (result.canceled || !result.assets?.length) return

    const asset = result.assets[0]

    // Any picture type and any size is fine here, including iPhone HEIC photos.
    // uploadImage() shrinks it and turns it into a JPEG, and checks the size after that.
    if (asset.type && asset.type !== 'image') {
      Alert.alert('Not a picture', 'Please choose a photo.')
      return
    }

    setLocalUri(asset.uri)
    setErrorMsg(null)
    if (autoUpload) uploadImage(asset.uri)
  }

  // ── Upload ──────────────────────────────────────────────────────────────────

  async function uploadImage(pickedUri) {
    const uri = typeof pickedUri === 'string' ? pickedUri : localUri
    if (!uri || uploading) return
    setUploading(true)
    setErrorMsg(null)

    try {
      // 1. Resize and compress
      const maxDim    = MAX_DIM[bucket] ?? 800
      const processed = await manipulateAsync(
        uri,
        [{ resize: { width: maxDim } }],
        { compress: 0.82, format: SaveFormat.JPEG },
      )

      // 2. Read as blob for upload
      const file     = await readFileBody(processed.uri)

      // 3. Post-compression size guard
      if (file.size > MAX_BYTES) {
        setErrorMsg('Image is still over 5 MB after compression. Please choose a smaller image.')
        setUploading(false)
        return
      }

      // 4. Upload. The path can change between renders (many callers put the time in it),
      //    so hold on to the one used here. Overwriting is only asked for on a fixed path
      //    (…/avatar.jpg, …/photo.jpg). ad-images has no overwrite rule, so asking for it
      //    there would be refused.
      //    Other paths get a few extra letters, so choosing a second photo in the same
      //    form never lands on the name of the first.
      const fixed = !/\d{10,}/.test(storagePath.split('/').pop())
      const path  = fixed ? storagePath : storagePath.replace(/(\.\w+)?$/, ext => `-${Math.random().toString(36).slice(2, 6)}${ext}`)
      const { error: uploadErr } = await supabase.storage
        .from(bucket)
        .upload(path, file.buffer, { contentType: 'image/jpeg', upsert: fixed })

      if (uploadErr) throw uploadErr

      // 5. Resolve the public URL. On a fixed path the address never changes, so phones
      //    would keep showing the old photo they already have. The version on the end
      //    makes it a new address each time.
      const { data: { publicUrl } } = supabase.storage
        .from(bucket)
        .getPublicUrl(path)
      const url = fixed ? `${publicUrl}?v=${Date.now()}` : publicUrl

      // 6. Hand it to the screen. A screen that saves it straight away can throw, and
      //    then the member sees the error and Retry instead of a photo that was not saved.
      await onUpload(url)

      // The photo it replaced is left alone. Most forms only save when the member presses
      // Save, so deleting it here left a broken picture on the live page if they did not.
      setUploaded(url)
      setLocalUri(null)

    } catch {
      setErrorMsg('Upload failed. Please try again.')
    } finally {
      setUploading(false)
    }
  }

  function cancelPick() {
    setLocalUri(null)
    setErrorMsg(null)
  }

  // ── Render ──────────────────────────────────────────────────────────────────

  // Preview hierarchy: local pick → just uploaded → current remote URL → empty
  const previewUri = localUri ?? uploaded ?? currentUrl ?? null

  return (
    <View style={s.root}>
      {!!label && <Text style={s.label}>{label}</Text>}

      {/* Preview circle — tap to pick when idle */}
      <TouchableOpacity
        style={[s.circle, { width: size, height: size, borderRadius: size / 2 }]}
        onPress={!localUri && !uploading ? pickImage : undefined}
        activeOpacity={0.7}
        accessibilityRole="button"
        accessibilityLabel={previewUri ? 'Change photo' : 'Choose photo'}
      >
        {previewUri ? (
          <Image
            source={{ uri: previewUri }}
            style={{ width: size, height: size }}
            resizeMode="cover"
          />
        ) : (
          <Camera size={size * 0.36} color={colors.muted} strokeWidth={1.4} />
        )}
      </TouchableOpacity>

      {/* Confirm row — shown after picking, before upload */}
      {localUri && !uploading && !autoUpload && (
        <View style={s.row}>
          <TouchableOpacity accessibilityRole="button" style={s.uploadBtn} onPress={() => uploadImage()} activeOpacity={0.8}>
            <Upload size={13} color={colors.accentFg} strokeWidth={2} />
            <Text style={s.uploadBtnText}>Upload</Text>
          </TouchableOpacity>
          <TouchableOpacity accessibilityRole="button" style={s.cancelBtn} onPress={cancelPick} activeOpacity={0.8}>
            <X size={13} color={colors.muted} strokeWidth={2} />
            <Text style={s.cancelBtnText}>Cancel</Text>
          </TouchableOpacity>
        </View>
      )}

      {/* Upload progress */}
      {uploading && (
        <View style={s.row}>
          <ActivityIndicator size="small" color={colors.textPrimary} />
          <Text style={s.statusText}>Uploading…</Text>
        </View>
      )}

      {/* Error with retry */}
      {!!errorMsg && !uploading && (
        <View style={s.errorWrap}>
          <Text style={s.errorText}>{errorMsg}</Text>
          <View style={s.row}>
            <TouchableOpacity accessibilityRole="button" onPress={() => uploadImage()} activeOpacity={0.8} hitSlop={10}>
              <Text style={s.retryText}>Retry</Text>
            </TouchableOpacity>
            {autoUpload && (
              <TouchableOpacity accessibilityRole="button" onPress={cancelPick} activeOpacity={0.8} hitSlop={10}>
                <Text style={s.retryText}>Cancel</Text>
              </TouchableOpacity>
            )}
          </View>
        </View>
      )}

      {/* Pick / change button — shown when idle (no local pick in progress) */}
      {!localUri && !uploading && (
        <TouchableOpacity accessibilityRole="button" style={s.changeBtn} onPress={pickImage} activeOpacity={0.8}>
          <RefreshCw size={12} color={colors.textPrimary} strokeWidth={2} />
          <Text style={s.changeBtnText}>
            {currentUrl || uploaded ? 'Change photo' : 'Choose photo'}
          </Text>
        </TouchableOpacity>
      )}
    </View>
  )
}

// ── Styles ────────────────────────────────────────────────────────────────────

function getStyles(colors) {
  return StyleSheet.create({
  root:  { alignItems: 'center', gap: 12 },
  label: {
    fontFamily: fonts.sansSemiBold, fontSize: 11,
    color: colors.muted, textTransform: 'uppercase', letterSpacing: 0.7,
  },

  circle: {
    backgroundColor: colors.tabFill,
    borderWidth: 1.5, borderColor: colors.border,
    alignItems: 'center', justifyContent: 'center',
    overflow: 'hidden',
  },

  row: { flexDirection: 'row', alignItems: 'center', gap: 10 },

  uploadBtn: {
    flexDirection: 'row', alignItems: 'center', gap: 6,
    backgroundColor: colors.accentBg, borderRadius: radius.pill,
    paddingHorizontal: 18, paddingVertical: 9,
  },
  uploadBtnText: { fontFamily: fonts.sansSemiBold, fontSize: 13, color: colors.accentFg },

  cancelBtn: {
    flexDirection: 'row', alignItems: 'center', gap: 6,
    borderRadius: radius.pill,
    borderWidth: 1, borderColor: colors.border,
    paddingHorizontal: 14, paddingVertical: 9,
  },
  cancelBtnText: { fontFamily: fonts.sansSemiBold, fontSize: 13, color: colors.muted },

  statusText: { fontFamily: fonts.sans, fontSize: 13, color: colors.muted },

  errorWrap: { alignItems: 'center', gap: 6 },
  errorText: {
    fontFamily: fonts.sans, fontSize: 13, color: colors.destructive,
    textAlign: 'center', lineHeight: 19,
  },
  retryText: { fontFamily: fonts.sansSemiBold, fontSize: 13, color: colors.textPrimary },

  changeBtn: {
    flexDirection: 'row', alignItems: 'center', gap: 6,
    borderRadius: radius.pill,
    borderWidth: 1, borderColor: colors.border,
    paddingHorizontal: 16, paddingVertical: 8,
  },
  changeBtnText: { fontFamily: fonts.sansMedium, fontSize: 13, color: colors.textPrimary },
  })
}
