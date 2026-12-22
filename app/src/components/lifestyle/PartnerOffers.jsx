import DragSheet from '../ui/DragSheet'
import { useEffect, useRef, useState } from 'react'
import { View, Text, Modal, Pressable, StyleSheet, ActivityIndicator } from 'react-native'
import { useSafeAreaInsets } from 'react-native-safe-area-context'
import { X } from 'lucide-react-native'
import Image from '../ui/Img'
import QrCode from './wallet/QrCode'
import ProUpgradeGate from '../ui/ProUpgradeGate'
import { ProfileSection } from '../profile/BrandProfile'
import { Btn } from '../explore/ToolBits'
import { listLiveOffers, claimOffer, offerWords, friendly } from '../../lib/coachToolkit'
import { supabase } from '../../lib/supabase'
import { fonts } from '../../constants/theme'
import { useTheme } from '../../context/ThemeContext'
import { useAuth } from '../../context/AuthContext'

// Offers a partner has made in the app, shown on their profile. Tapping one
// opens a pass: your name and photo, a QR code and a short countdown. The
// partner scans it. Hidden completely when the partner has made none.
export default function PartnerOffers({ partnerSlug }) {
  const { colors } = useTheme()
  const [offers, setOffers] = useState([])
  const [open, setOpen] = useState(null)
  useEffect(() => {
    let off = false
    supabase.from('partners').select('id').eq('partner_slug', partnerSlug).maybeSingle().then(({ data }) => {
      if (!data?.id || off) return
      listLiveOffers(data.id).then(r => { if (!off && !r.error) setOffers(r.data || []) })
    }).catch(() => {})
    return () => { off = true }
  }, [partnerSlug])
  if (!offers.length) return null
  return (
    <ProfileSection title="Member codes">
      <View style={{ gap: 10 }}>
        {offers.map(o => (
          <View key={o.id} style={[st.card, { borderColor: colors.border, backgroundColor: colors.surface }]}>
            <View style={{ flex: 1 }}>
              <Text style={[st.label, { color: colors.textPrimary }]}>{o.label}</Text>
              <Text style={[st.sub, { color: colors.textSecondary }]}>{offerWords(o)}{o.ends_on ? `, until ${new Date(`${o.ends_on}T12:00:00`).toLocaleDateString('en-IE', { day: 'numeric', month: 'short' })}` : ''}</Text>
            </View>
            <Btn label="Use" onPress={() => setOpen(o)} />
          </View>
        ))}
      </View>
      <PassSheet offer={open} onClose={() => setOpen(null)} />
    </ProfileSection>
  )
}

function PassSheet({ offer, onClose }) {
  const { colors } = useTheme()
  const insets = useSafeAreaInsets()
  const { user } = useAuth()
  const [state, setState] = useState({ loading: false, token: null, expiresAt: null, requiresPro: false, error: null })
  const [left, setLeft] = useState(0)
  const [me, setMe] = useState(null)
  const timer = useRef(null)

  useEffect(() => {
    if (!offer || !user?.id) return
    let off = false
    setState({ loading: true, token: null, expiresAt: null, requiresPro: false, error: null })
    supabase.from('profiles').select('full_name, avatar_url').eq('id', user.id).maybeSingle().then(({ data }) => { if (!off) setMe(data) }).catch(() => {})
    claimOffer(offer.id).then(r => {
      if (off) return
      const row = Array.isArray(r.data) ? r.data[0] : r.data
      if (r.error || !row) return setState(s => ({ ...s, loading: false, error: friendly(r.error, 'Could not open this offer.') }))
      setState({ loading: false, token: row.requires_pro ? null : row.token, expiresAt: row.requires_pro ? null : row.expires_at, requiresPro: !!row.requires_pro, error: null })
    })
    return () => { off = true }
  }, [offer, user?.id])

  useEffect(() => {
    clearInterval(timer.current)
    if (!state.expiresAt) { setLeft(0); return }
    const tick = () => setLeft(Math.max(0, Math.round((new Date(state.expiresAt).getTime() - Date.now()) / 1000)))
    tick(); timer.current = setInterval(tick, 1000)
    return () => clearInterval(timer.current)
  }, [state.expiresAt])

  if (!offer) return null
  const expired = !!state.expiresAt && left <= 0
  return (
    <Modal visible transparent animationType="fade" onRequestClose={onClose}>
      <Pressable accessibilityRole="button" accessibilityLabel="Close" style={st.backdrop} onPress={onClose}>
        <DragSheet onClose={onClose} style={[st.sheet, { backgroundColor: colors.surface, paddingBottom: insets.bottom + 20 }]}>
          <View style={st.top}>
            <Text style={[st.title, { color: colors.textPrimary }]}>{offer.label}</Text>
            <X size={22} color={colors.textSecondary} onPress={onClose} accessibilityLabel="Close" />
          </View>
          {state.loading ? <ActivityIndicator style={{ marginVertical: 40 }} color={colors.textSecondary} />
            : state.requiresPro ? <ProUpgradeGate variant="inline" title="This one is for Pro" message="Upgrade to use member codes." />
            : state.error ? <Text style={[st.err, { color: colors.textPrimary }]}>{state.error}</Text>
            : (
              <View style={{ alignItems: 'center' }}>
                <View style={st.who}>
                  {!!me?.avatar_url && <Image source={{ uri: me.avatar_url }} style={st.avatar} />}
                  <Text style={[st.name, { color: colors.textPrimary }]}>{me?.full_name || 'Member'}</Text>
                </View>
                <View style={[st.qr, expired && { opacity: 0.15 }]}><QrCode value={`UBP:${state.token}`} size={200} /></View>
                <Text style={[st.token, { color: colors.textPrimary }]} selectable>{state.token}</Text>
                <Text style={[st.count, { color: expired ? '#D4574A' : colors.textSecondary }]}>
                  {expired ? 'Expired. Close and open it again.' : `Valid for ${Math.floor(left / 60)}:${String(left % 60).padStart(2, '0')}`}
                </Text>
                <Text style={[st.how, { color: colors.textSecondary }]}>Show this to the team. It works once, and shows your name so a screenshot will not work for anyone else.</Text>
              </View>
            )}
        </DragSheet>
      </Pressable>
    </Modal>
  )
}

const st = StyleSheet.create({
  card: { flexDirection: 'row', alignItems: 'center', gap: 12, borderWidth: StyleSheet.hairlineWidth, borderRadius: 16, padding: 14 },
  label: { fontFamily: fonts.sansSemiBold, fontSize: 15 },
  sub: { fontFamily: fonts.sans, fontSize: 13, marginTop: 3 },
  backdrop: { flex: 1, backgroundColor: 'rgba(8,16,32,0.6)', justifyContent: 'flex-end' },
  sheet: { borderTopLeftRadius: 24, borderTopRightRadius: 24, padding: 22 },
  top: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: 12, marginBottom: 16 },
  title: { flex: 1, fontFamily: fonts.serif, fontSize: 22 },
  who: { flexDirection: 'row', alignItems: 'center', gap: 10, marginBottom: 14 },
  avatar: { width: 36, height: 36, borderRadius: 18 },
  name: { fontFamily: fonts.sansSemiBold, fontSize: 16 },
  qr: { backgroundColor: '#fff', padding: 10, borderRadius: 16 },
  token: { fontFamily: fonts.sansSemiBold, fontSize: 22, letterSpacing: 3, marginTop: 14 },
  count: { fontFamily: fonts.sansMedium, fontSize: 14, marginTop: 6 },
  how: { fontFamily: fonts.sans, fontSize: 13, lineHeight: 19, textAlign: 'center', marginTop: 14 },
  err: { fontFamily: fonts.sans, fontSize: 15, marginVertical: 24, textAlign: 'center' },
})
