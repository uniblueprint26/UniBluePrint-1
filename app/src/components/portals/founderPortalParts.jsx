import DragSheet from '../ui/DragSheet'
import { useEffect, useState } from 'react'
import { ActivityIndicator, Modal, Text, TouchableOpacity, View } from 'react-native'
import { X } from 'lucide-react-native'
import ImageUploader from '../ui/ImageUploader'
import { useTheme } from '../../context/ThemeContext'
import { supabase } from '../../lib/supabase'
import { founderPortalPm } from './founderPortalStyles'

// ── Photo picker modal ──────────────────────────────────────────────────────
// One modal, reused for both coaches and partners — upserts by slug so a
// photo can be set even before that entity has any other live database
// record. See migration 20260811090000 for why coach_profiles.user_id is
// nullable: most coaches/partners are not registered platform accounts.
export function PhotoPickerModal({ visible, onClose, entity }) {
  const { colors } = useTheme()
  const pm = founderPortalPm(colors)
  const [currentUrl, setCurrentUrl] = useState(null)
  const [loading, setLoading] = useState(true)
  const [loadError, setLoadError] = useState(null)

  function loadPhoto() {
    if (!visible || !entity) return
    setLoading(true)
    setLoadError(null)
    const query = entity.kind === 'coach'
      ? supabase.from('coach_profiles').select('photo_url').eq('coach_slug', entity.slug).maybeSingle()
      : supabase.from('partners').select('logo_url').eq('partner_slug', entity.slug).maybeSingle()
    query.then(({ data, error }) => {
      if (error) {
        // Without this, a failed fetch left the modal showing just the
        // header with a blank body forever — no spinner, no error, no retry.
        setLoadError('Could not load the current photo.')
      } else {
        setCurrentUrl(entity.kind === 'coach' ? data?.photo_url : data?.logo_url)
      }
      setLoading(false)
    })
  }

  useEffect(loadPhoto, [visible, entity])

  async function handleUpload(url) {
    const { error } = entity.kind === 'coach'
      ? await supabase.from('coach_profiles')
        .upsert({ coach_slug: entity.slug, photo_url: url }, { onConflict: 'coach_slug' })
      : await supabase.from('partners')
        .upsert({ partner_slug: entity.slug, name: entity.name, logo_url: url }, { onConflict: 'partner_slug' })
    if (error) throw error // the uploader shows the error and a Retry
    setCurrentUrl(url)
  }

  if (!entity) return null

  return (
    <Modal visible={visible} transparent animationType="fade" onRequestClose={onClose}>
      <View style={pm.backdrop}>
        <DragSheet onClose={onClose} style={pm.sheet}>
          <View style={pm.headerRow}>
            <Text style={pm.title}>{entity.name}</Text>
            <TouchableOpacity
              onPress={onClose}
              activeOpacity={0.7}
              hitSlop={{ top: 14, bottom: 14, left: 14, right: 14 }}
              accessibilityRole="button"
              accessibilityLabel="Close"
            >
              <X size={18} color={colors.muted} />
            </TouchableOpacity>
          </View>
          <Text style={pm.sub}>
            Replacing this photo updates it live for every user. No re-upload elsewhere needed.
          </Text>
          {loading ? (
            <ActivityIndicator size="small" color={colors.textPrimary} style={{ marginTop: 16 }} />
          ) : loadError ? (
            <View style={pm.errorBox}>
              <Text style={pm.errorText}>{loadError}</Text>
              <TouchableOpacity onPress={loadPhoto} activeOpacity={0.7} style={pm.retryBtn} accessibilityRole="button">
                <Text style={pm.retryBtnText}>Retry</Text>
              </TouchableOpacity>
            </View>
          ) : (
            <ImageUploader
              bucket={entity.kind === 'coach' ? 'coach-photos' : 'partner-logos'}
              storagePath={`${entity.slug}/photo.jpg`}
              currentUrl={currentUrl}
              onUpload={handleUpload}
              label={entity.kind === 'coach' ? 'Coach Photo' : 'Partner Logo'}
              size={96}
            />
          )}
        </DragSheet>
      </View>
    </Modal>
  )
}
