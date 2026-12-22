import { useEffect, useState } from 'react'
import { ActivityIndicator, StyleSheet, Text, TextInput, TouchableOpacity, View } from 'react-native'
import { Save, UserCog } from 'lucide-react-native'
import Card from '../ui/Card'
import ImageUploader from '../ui/ImageUploader'
import { fonts, spacing } from '../../constants/theme'
import { useTheme } from '../../context/ThemeContext'
import { supabase } from '../../lib/supabase'
import { PARTNERS } from '../../data/lifestylePartners'

// Edit My Business Profile. A business edits its own public listing here.
// Whatever it has not saved yet starts from the listing already in the app.
const COLS = 'id, partner_slug, logo_url, display_name, tagline, description, category, county, services, pricelist'
const linesOf = (a) => (a || []).join('\n')
const splitLines = (t) => (t || '').split('\n').map(x => x.trim()).filter(Boolean)
const priceLinesOf = (a) => (a || []).map(r => `${r.label} | ${r.price}`).join('\n')
const parsePrice = (t) => splitLines(t).map(l => {
  const [label, ...rest] = l.split('|')
  return { label: (label || '').trim(), price: rest.join('|').trim() }
}).filter(r => r.label)

export default function PartnerEditProfile({ userId }) {
  const { colors } = useTheme()
  const st = makeStyles(colors)
  const [loading, setLoading] = useState(true)
  const [loadError, setLoadError] = useState(false)
  const [row, setRow] = useState(null)
  const [f, setF] = useState({})
  const [logo, setLogo] = useState(null)
  const [saving, setSaving] = useState(false)
  const [saved, setSaved] = useState(false)
  const [saveError, setSaveError] = useState(false)
  const set = (k) => (v) => { setF(p => ({ ...p, [k]: v })); setSaved(false) }

  useEffect(() => {
    if (!userId) return
    let off = false
    supabase.from('partner_users').select(`partners(${COLS})`).eq('user_id', userId).limit(1).maybeSingle()
      .then(({ data, error }) => {
        if (off) return
        if (error) { setLoadError(true); setLoading(false); return }
        const p = data?.partners || null
        setRow(p)
        const base = p ? (PARTNERS.find(x => x.id === p.partner_slug) || {}) : {}
        const pick = (k, alt) => p?.[k] ?? base[alt || k] ?? ''
        setF({
          display_name: pick('display_name', 'brand'),
          tagline: pick('tagline'),
          description: pick('description'),
          category: pick('category'),
          county: p?.county ?? base.county ?? (base.counties || []).join(', ') ?? '',
          services: linesOf(p?.services ?? base.services),
          pricelist: priceLinesOf(p?.pricelist ?? base.pricelist),
        })
        setLogo(p?.logo_url || null)
        setLoading(false)
      })
      .catch(() => { if (!off) { setLoadError(true); setLoading(false) } })
    return () => { off = true }
  }, [userId])

  async function save() {
    if (!row?.id) return
    setSaving(true); setSaved(false); setSaveError(false)
    const t = (v) => (v || '').trim() || null
    try {
      const { error } = await supabase.from('partners').update({
        logo_url: logo,
        display_name: t(f.display_name), tagline: t(f.tagline), description: t(f.description),
        category: t(f.category), county: t(f.county),
        services: splitLines(f.services), pricelist: parsePrice(f.pricelist),
      }).eq('id', row.id)
      if (error) throw error
      setSaved(true)
    } catch { setSaveError(true) } finally { setSaving(false) }
  }

  const field = (key, label, o = {}) => (
    <>
      <Text style={[st.label, { marginTop: spacing.md }]}>{label}</Text>
      {!!o.hint && <Text style={st.hint}>{o.hint}</Text>}
      <TextInput
        style={[st.input, o.lines ? { minHeight: 24 * o.lines } : null]}
        value={f[key] || ''} onChangeText={set(key)}
        multiline={!!o.lines} numberOfLines={o.lines || 1}
        textAlignVertical={o.lines ? 'top' : 'center'}
        placeholder={o.placeholder} placeholderTextColor={colors.light} maxLength={o.max}
      />
    </>
  )

  return (
    <>
      <View style={[st.sectionRow, { marginTop: spacing.xl }]}>
        <UserCog size={14} color={colors.textPrimary} />
        <Text style={st.eyebrow}>EDIT MY BUSINESS PROFILE</Text>
      </View>
      <Card style={st.card}>
        {loading ? <ActivityIndicator size="small" color={colors.textPrimary} />
        : loadError ? <Text style={st.note}>Could not load your profile. Close this screen and open it again.</Text>
        : !row ? <Text style={st.note}>Your account is not linked to a business listing yet. Contact Operations and you can edit it here once that is done.</Text>
        : (
          <>
            <ImageUploader
              bucket="partner-logos"
              storagePath={`${row.partner_slug}/photo.jpg`}
              currentUrl={logo}
              onUpload={setLogo}
              label="Logo"
              size={84}
            />
            {field('display_name', 'Business name', { max: 80 })}
            {field('category', 'What you do', { placeholder: 'e.g. Lashes and beauty', max: 80 })}
            {field('tagline', 'Tagline', { placeholder: 'One short line', max: 120 })}
            {field('county', 'Where you are', { placeholder: 'e.g. Dublin', max: 60 })}
            {field('description', 'About your business', { lines: 5, max: 1200 })}
            {field('services', 'Services', { lines: 5, hint: 'One per line.', max: 600 })}
            {field('pricelist', 'Price list (optional)', { lines: 5, hint: 'One per line, like: Full set | 50', max: 800 })}
            <TouchableOpacity accessibilityRole="button" style={[st.save, saving && { opacity: 0.7 }]} activeOpacity={0.8} onPress={save} disabled={saving}>
              {saving ? <ActivityIndicator size="small" color={colors.accentFg} /> : (
                <>
                  <Save size={14} color={colors.accentFg} strokeWidth={2} />
                  <Text style={st.saveText}>Save Changes</Text>
                </>
              )}
            </TouchableOpacity>
            {saved && <Text style={st.ok}>Saved. Operations has been notified.</Text>}
            {saveError && <Text style={st.ok}>Could not save. Check your connection and try again.</Text>}
          </>
        )}
      </Card>
    </>
  )
}

const makeStyles = (c) => StyleSheet.create({
  sectionRow: { flexDirection: 'row', alignItems: 'center', gap: 8, marginBottom: spacing.sm },
  eyebrow: { fontFamily: fonts.sansSemiBold || fonts.sans, fontSize: 11, letterSpacing: 1.4, color: c.textSecondary },
  card: { padding: spacing.md },
  label: { fontFamily: fonts.sansSemiBold || fonts.sans, fontSize: 13, color: c.textPrimary, marginBottom: 6 },
  hint: { fontFamily: fonts.sans, fontSize: 12, color: c.textSecondary, marginBottom: 6 },
  input: { fontFamily: fonts.sans, fontSize: 15, color: c.textPrimary, borderWidth: StyleSheet.hairlineWidth, borderColor: c.border, borderRadius: 12, paddingHorizontal: 12, paddingVertical: 10 },
  note: { fontFamily: fonts.sans, fontSize: 14, lineHeight: 20, color: c.textSecondary },
  save: { marginTop: spacing.lg, flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 8, backgroundColor: c.accentBg, borderRadius: 14, paddingVertical: 14 },
  saveText: { fontFamily: fonts.sansSemiBold || fonts.sans, fontSize: 15, color: c.accentFg },
  ok: { fontFamily: fonts.sans, fontSize: 13, color: c.textSecondary, marginTop: 10, textAlign: 'center' },
})
