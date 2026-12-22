import { useEffect, useState } from 'react'
import { Image } from 'react-native'
import { useNavigation } from '@react-navigation/native'
import { ActivityIndicator, Linking, Switch, Text, TextInput, TouchableOpacity, View } from 'react-native'
import { Award, CreditCard, ExternalLink, Pencil, Percent, Plus, Receipt, Save, UserCog, Wallet, X } from 'lucide-react-native'
import Card from '../ui/Card'
import ImageUploader from '../ui/ImageUploader'
import PartnerTierBadge from '../ui/PartnerTierBadge'
import FoundingPartnerBadge from '../ui/FoundingPartnerBadge'
import { spacing } from '../../constants/theme'
import { useTheme } from '../../context/ThemeContext'
import { supabase } from '../../lib/supabase'
import { describeTransferReason, formatEuros } from './coachStudioData'
import { bookingChartStyles, coachStudioStyles } from './coachStudioStyles'
import { COACHES, coachSlug } from '../../screens/ElevationScreen'

// ── Edit My Profile ──────────────────────────────────────────────────────────
// Self-serve bio/photo editing for a coach whose coach_profiles row has
// already been linked (coach_slug set) by Operations/Founder. A coach cannot
// create that link themselves — RLS only grants coaches UPDATE on their own
// row, not INSERT — so an unlinked coach sees a clear next step instead of a
// broken form. Every save is picked up by a database trigger that notifies
// Operations/Founder, so self-edit is never silent.
const FULL_COLS = 'coach_slug, bio, photo_url, share_prompt_text, display_name, category, title, tagline, location, from_price, quote, pricing_note, services, package, pricelist, hero_url, gallery_urls'

const linesOf = (arr) => (arr || []).join('\n')
const splitLines = (t) => (t || '').split('\n').map(x => x.trim()).filter(Boolean)
const priceLinesOf = (arr) => (arr || []).map(r => `${r.label} | ${r.price}`).join('\n')
const parsePriceLines = (t) => splitLines(t).map(l => {
  const [label, ...rest] = l.split('|')
  return { label: (label || '').trim(), price: rest.join('|').trim() }
}).filter(r => r.label)

// ── Pick, add and remove ─────────────────────────────────────────────────────
// Ideas a coach can tap to add. They are only ideas: anything can be typed too.
export const CATEGORY_IDEAS = ['Personal Training', 'Online Fitness Coaching', 'Sports Coaching', 'Physique Development', 'Yoga', 'Nutrition', 'Mental Health Coaching', 'Photography & Video', 'Digital Marketing', 'Finance and Investing', 'Career Coaching', 'Study Coaching']
const SERVICE_IDEAS = {
  fitness: ['Fat loss', 'Muscle gain', 'Strength training', 'Nutrition plan', 'Online coaching', 'In-person sessions', 'Home workouts', 'Mobility', 'Beginner programme', 'Check-ins and accountability', 'Photoshoot or contest prep'],
  yoga: ['Vinyasa', 'Yin', 'Breathwork', 'Stress relief', 'Flexibility', 'Beginner classes', 'One-to-one sessions', 'Group classes'],
  media: ['Portrait shoots', 'Event coverage', 'Brand content', 'Editing', 'Mentorship', 'Reels and short video'],
  money: ['Budgeting basics', 'Investing for beginners', 'Saving plans', 'Pensions', 'Tax in Ireland', 'Debt plan'],
  marketing: ['Social media plan', 'Content planning', 'Branding', 'Paid ads', 'Website and SEO', 'Email marketing'],
  career: ['CV review', 'Interview practice', 'Career plan', 'LinkedIn', 'Mock interviews'],
  general: ['One-to-one sessions', 'Group sessions', 'Online calls', 'Free intro call', 'Packages'],
}
export function ideasFor(category) {
  const c = String(category || '').toLowerCase()
  if (/yoga|pilates|wellbeing|mindful/.test(c)) return SERVICE_IDEAS.yoga
  if (/photo|video|film|media/.test(c)) return SERVICE_IDEAS.media
  if (/financ|invest|money|account/.test(c)) return SERVICE_IDEAS.money
  if (/market|digital|brand|social/.test(c)) return SERVICE_IDEAS.marketing
  if (/career|cv|interview|study/.test(c)) return SERVICE_IDEAS.career
  if (/fit|train|sport|physique|muscle|health|coach|gym|boxing|muay/.test(c)) return SERVICE_IDEAS.fitness
  return SERVICE_IDEAS.general
}

// A list of short items shown as chips. Tap the x to remove one, type to add one,
// or tap an idea underneath. The value is kept as one item per line.
export function TagField({ label, hint, value, onChange, ideas, placeholder, max = 40, colors, styles }) {
  const [draft, setDraft] = useState('')
  const items = splitLines(value)
  const write = (next) => onChange(next.join('\n'))
  const add = (text) => {
    const t = String(text || '').trim().slice(0, max)
    if (!t || items.some(i => i.toLowerCase() === t.toLowerCase())) { setDraft(''); return }
    write([...items, t]); setDraft('')
  }
  const remove = (i) => write(items.filter((_, k) => k !== i))
  const left = (ideas || []).filter(x => !items.some(i => i.toLowerCase() === x.toLowerCase()))
  const chip = { flexDirection: 'row', alignItems: 'center', gap: 6, paddingHorizontal: 11, paddingVertical: 7, borderRadius: 999, borderWidth: 1 }
  return (
    <>
      <Text style={[styles.editLabel, { marginTop: spacing.md }]}>{label}</Text>
      {!!hint && <Text style={styles.editHint}>{hint}</Text>}
      {items.length > 0 && (
        <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 8, marginTop: 8 }}>
          {items.map((it, i) => (
            <TouchableOpacity key={it + i} onPress={() => remove(i)} accessibilityRole="button" accessibilityLabel={`Remove ${it}`} style={[chip, { backgroundColor: colors.accentBg, borderColor: colors.accentBg }]}>
              <Text style={{ color: colors.accentFg, fontSize: 13 }}>{it}</Text>
              <X size={13} color={colors.accentFg} strokeWidth={2.2} />
            </TouchableOpacity>
          ))}
        </View>
      )}
      <View style={{ flexDirection: 'row', gap: 8, marginTop: 10, alignItems: 'center' }}>
        <TextInput
          style={[styles.editInput, { flex: 1 }]}
          value={draft}
          onChangeText={setDraft}
          onSubmitEditing={() => add(draft)}
          returnKeyType="done"
          placeholder={placeholder || 'Type one and tap Add'}
          placeholderTextColor={colors.light}
          maxLength={max}
        />
        <TouchableOpacity onPress={() => add(draft)} accessibilityRole="button" accessibilityLabel={`Add to ${label}`} style={[chip, { backgroundColor: colors.surfaceAlt, borderColor: colors.border, paddingVertical: 11 }]}>
          <Plus size={14} color={colors.textPrimary} strokeWidth={2.2} />
          <Text style={{ color: colors.textPrimary, fontSize: 13 }}>Add</Text>
        </TouchableOpacity>
      </View>
      {left.length > 0 && (
        <>
          <Text style={[styles.editHint, { marginTop: 10 }]}>Ideas, tap to add</Text>
          <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 8, marginTop: 6 }}>
            {left.slice(0, 12).map(x => (
              <TouchableOpacity key={x} onPress={() => add(x)} accessibilityRole="button" accessibilityLabel={`Add ${x}`} style={[chip, { backgroundColor: 'transparent', borderColor: colors.border }]}>
                <Plus size={12} color={colors.textSecondary} strokeWidth={2.2} />
                <Text style={{ color: colors.textSecondary, fontSize: 13 }}>{x}</Text>
              </TouchableOpacity>
            ))}
          </View>
        </>
      )}
    </>
  )
}

export function EditProfileSection({ userId, startEditing = false, onSaved, onCancel }) {
  const { colors } = useTheme()
  const styles = coachStudioStyles(colors)
  const [loading, setLoading]     = useState(true)
  const [loadError, setLoadError] = useState(false)
  const [profile, setProfile]   = useState(null) // row, or null if unlinked
  const [f, setF]               = useState({})
  const [photoUrl, setPhotoUrl] = useState(null)
  const [heroUrl, setHeroUrl]   = useState(null)
  const [gallery, setGallery]   = useState([])
  const [saving, setSaving]     = useState(false)
  const [saved, setSaved]       = useState(false)
  const [saveError, setSaveError] = useState(false)
  const [editing, setEditing]   = useState(startEditing)
  const navigation = useNavigation()
  const set = (k) => (v) => { setF(prev => ({ ...prev, [k]: v })); setSaved(false) }
  const publicCoach = profile ? COACHES.find(c => coachSlug(c.id) === profile.coach_slug) : null

  useEffect(() => {
    if (!userId) return
    let cancelled = false
    supabase
      .from('coach_profiles')
      .select(FULL_COLS)
      .eq('user_id', userId)
      .maybeSingle()
      .then(({ data, error }) => {
        if (cancelled) return
        if (error) { setLoadError(true); setLoading(false); return }
        setProfile(data || null)
        // Anything the coach has not saved yet starts from the listing they
        // already have in the app, so they see what is live and can fix it.
        const base = data ? (COACHES.find(c => coachSlug(c.id) === data.coach_slug) || {}) : {}
        const pick = (k, alt) => data?.[k] ?? base[alt || k] ?? ''
        setF({
          display_name: pick('display_name', 'name'),
          category:     pick('category'),
          title:        pick('title'),
          tagline:      pick('tagline'),
          location:     pick('location'),
          from_price:   pick('from_price', 'from'),
          bio:          pick('bio'),
          quote:        pick('quote'),
          services:     linesOf(data?.services ?? base.services),
          package:      linesOf(data?.package ?? base.package),
          pricelist:    priceLinesOf(data?.pricelist ?? base.pricelist),
          pricing_note: pick('pricing_note', 'pricingNote'),
          share_prompt_text: data?.share_prompt_text || '',
        })
        setPhotoUrl(data?.photo_url || null)
        setHeroUrl(data?.hero_url || base.heroImage?.uri || null)
        setGallery(Array.isArray(data?.gallery_urls) ? data.gallery_urls : [])
        setLoading(false)
      })
      .catch(() => { if (!cancelled) { setLoadError(true); setLoading(false) } })
    return () => { cancelled = true }
  }, [userId])

  async function save() {
    if (!profile?.coach_slug) return
    setSaving(true)
    setSaved(false)
    setSaveError(false)
    const t = (v) => (v || '').trim() || null
    try {
      const { error } = await supabase
        .from('coach_profiles')
        .update({
          photo_url: photoUrl,
          hero_url: heroUrl || null,
          gallery_urls: gallery.length ? gallery : null,
          display_name: t(f.display_name), category: t(f.category), title: t(f.title),
          tagline: t(f.tagline), location: t(f.location), from_price: t(f.from_price),
          bio: (f.bio || '').trim(), quote: t(f.quote), pricing_note: t(f.pricing_note),
          services: splitLines(f.services), package: splitLines(f.package),
          pricelist: parsePriceLines(f.pricelist),
          share_prompt_text: t(f.share_prompt_text),
        })
        .eq('user_id', userId)
      if (error) throw error
      setSaved(true)
      setEditing(false)
      if (onSaved) onSaved()
    } catch {
      setSaveError(true)
    } finally {
      setSaving(false)
    }
  }

  const field = (key, label, opts = {}) => (
    <>
      <Text style={[styles.editLabel, { marginTop: spacing.md }]}>{label}</Text>
      {!!opts.hint && <Text style={styles.editHint}>{opts.hint}</Text>}
      <TextInput
        style={[styles.editInput, opts.lines ? { minHeight: 24 * opts.lines } : null]}
        value={f[key] || ''}
        onChangeText={set(key)}
        multiline={!!opts.lines}
        numberOfLines={opts.lines || 1}
        textAlignVertical={opts.lines ? 'top' : 'center'}
        placeholder={opts.placeholder}
        placeholderTextColor={colors.light}
        maxLength={opts.max}
      />
    </>
  )

  return (
    <>
      <View style={[styles.sectionRow, { marginTop: spacing.xl }]}>
        <UserCog size={14} color={colors.textPrimary} />
        <Text style={styles.sectionEyebrow}>YOUR ELEVATION PROFILE</Text>
      </View>

      <Card style={styles.editCard}>
        {loading ? (
          <ActivityIndicator size="small" color={colors.textPrimary} />
        ) : loadError ? (
          <Text style={styles.editUnlinkedText}>Could not load your profile. Close this screen and open it again.</Text>
        ) : !profile ? (
          <Text style={styles.editUnlinkedText}>
            Your coach profile hasn't been linked yet. Contact Operations to get it
            connected to your live listing, once that's done you can edit it here anytime.
          </Text>
        ) : !editing ? (
          <>
            <View style={{ flexDirection: 'row', gap: 14, alignItems: 'center' }}>
              {photoUrl
                ? <Image source={{ uri: photoUrl }} style={{ width: 72, height: 72, borderRadius: 36, backgroundColor: colors.surfaceSunk }} />
                : <View style={{ width: 72, height: 72, borderRadius: 36, backgroundColor: colors.surfaceSunk, alignItems: 'center', justifyContent: 'center' }}><UserCog size={26} color={colors.textTertiary} /></View>}
              <View style={{ flex: 1 }}>
                <Text style={{ color: colors.textPrimary, fontSize: 18, fontWeight: '700' }} numberOfLines={2}>{f.display_name || 'Add your name'}</Text>
                {!!f.category && <Text style={{ color: colors.textSecondary, fontSize: 13, marginTop: 2 }}>{f.category}</Text>}
                {!!(f.location || f.from_price) && <Text style={{ color: colors.textTertiary, fontSize: 12, marginTop: 2 }}>{[f.location, f.from_price && `From ${f.from_price}`].filter(Boolean).join(' · ')}</Text>}
              </View>
            </View>
            {!!f.tagline && <Text style={{ color: colors.textPrimary, fontSize: 15, marginTop: 14, lineHeight: 21 }}>{f.tagline}</Text>}
            {!!f.bio && <Text style={{ color: colors.textSecondary, fontSize: 14, marginTop: 10, lineHeight: 21 }} numberOfLines={5}>{f.bio}</Text>}
            {splitLines(f.services).length > 0 && (
              <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 8, marginTop: 14 }}>
                {splitLines(f.services).map(x => (
                  <View key={x} style={{ paddingHorizontal: 11, paddingVertical: 6, borderRadius: 999, borderWidth: 1, borderColor: colors.border }}>
                    <Text style={{ color: colors.textSecondary, fontSize: 13 }}>{x}</Text>
                  </View>
                ))}
              </View>
            )}
            {!f.bio && splitLines(f.services).length === 0 && (
              <Text style={styles.editUnlinkedText}>Your profile is nearly empty. Tap Edit to add a bio and your specialities.</Text>
            )}
            <TouchableOpacity accessibilityRole="button" style={[styles.editSaveBtn, { marginTop: 18 }]} activeOpacity={0.8} onPress={() => { setSaved(false); setEditing(true) }}>
              <Pencil size={14} color={colors.accentFg} strokeWidth={2} />
              <Text style={styles.editSaveBtnText}>Edit profile</Text>
            </TouchableOpacity>
            {!!publicCoach && (
              <TouchableOpacity accessibilityRole="button" activeOpacity={0.7} onPress={() => navigation.navigate('CoachProfile', { coach: publicCoach })} style={{ flexDirection: 'row', gap: 6, alignItems: 'center', justifyContent: 'center', marginTop: 14 }}>
                <ExternalLink size={13} color={colors.textSecondary} />
                <Text style={{ color: colors.textSecondary, fontSize: 13 }}>See it as students do</Text>
              </TouchableOpacity>
            )}
            {saved && <Text style={styles.editSavedText}>Saved. Operations has been notified.</Text>}
          </>
        ) : (
          <>
            <ImageUploader
              bucket="coach-photos"
              storagePath={`${profile.coach_slug}/photo.jpg`}
              currentUrl={photoUrl}
              onUpload={setPhotoUrl}
              label="Profile Photo"
              size={84}
            />
            <Text style={[styles.editLabel, { marginTop: spacing.lg }]}>Cover photo</Text>
            <Text style={styles.editHint}>The big picture on your card and the top of your page.</Text>
            <ImageUploader
              bucket="coach-photos"
              storagePath={`${profile.coach_slug}/cover-${Date.now()}.jpg`}
              currentUrl={heroUrl}
              onUpload={setHeroUrl}
              label="Cover photo"
              size={84}
            />
            <Text style={[styles.editLabel, { marginTop: spacing.lg }]}>Gallery</Text>
            <Text style={styles.editHint}>More photos for your page. Tap a photo to remove it.</Text>
            {gallery.length > 0 && (
              <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 8, marginTop: 8 }}>
                {gallery.map((u, i) => (
                  <TouchableOpacity key={u + i} accessibilityRole="button" accessibilityLabel="Remove this photo" onPress={() => { setGallery(g => g.filter((_, k) => k !== i)); setSaved(false) }}>
                    <Image source={{ uri: u }} style={{ width: 72, height: 72, borderRadius: 12, backgroundColor: colors.surfaceSunk }} />
                    <View style={{ position: 'absolute', top: 4, right: 4, backgroundColor: colors.overlay, borderRadius: 10, padding: 3 }}><X size={11} color="#FFFFFF" strokeWidth={2.4} /></View>
                  </TouchableOpacity>
                ))}
              </View>
            )}
            {gallery.length < 8 && (
              <ImageUploader
                key={gallery.length}
                bucket="coach-photos"
                storagePath={`${profile.coach_slug}/gallery-${Date.now()}.jpg`}
                currentUrl={null}
                onUpload={(u) => { setGallery(g => [...g, u]); setSaved(false) }}
                label="Add a photo"
                size={64}
              />
            )}
            {field('display_name', 'Name', { placeholder: 'How your name shows on your profile', max: 80 })}
            {field('category', 'What you do', { placeholder: 'e.g. Personal Training', max: 80 })}
            <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 8, marginTop: 8 }}>
              {CATEGORY_IDEAS.slice(0, 8).map(x => (
                <TouchableOpacity key={x} onPress={() => set('category')(x)} accessibilityRole="button" accessibilityLabel={`Use ${x}`} style={{ paddingHorizontal: 11, paddingVertical: 7, borderRadius: 999, borderWidth: 1, borderColor: f.category === x ? colors.accentBg : colors.border, backgroundColor: f.category === x ? colors.accentBg : 'transparent' }}>
                  <Text style={{ color: f.category === x ? colors.accentFg : colors.textSecondary, fontSize: 13 }}>{x}</Text>
                </TouchableOpacity>
              ))}
            </View>
            {field('title', 'Credentials (optional)', { placeholder: 'e.g. Certified Personal Trainer', max: 160 })}
            {field('tagline', 'Tagline', { placeholder: 'One short line', max: 120 })}
            {field('location', 'Where you work', { placeholder: 'e.g. Dublin', max: 60 })}
            {field('from_price', 'Prices from', { placeholder: 'e.g. 50 per session', max: 40 })}
            {field('bio', 'Bio', { lines: 5, placeholder: 'Tell people what you help with and how you work…', max: 1200 })}
            {field('quote', 'Your promise (optional)', { lines: 3, placeholder: 'A short line that sums up how you coach', max: 300 })}
            <TagField label="Specialities and services" hint="Add what you offer. Tap an item to remove it." value={f.services} onChange={set('services')} ideas={ideasFor(f.category)} placeholder="e.g. Fat loss" max={50} colors={colors} styles={styles} />
            <TagField label="What's included (optional)" hint="Things every client gets. Tap an item to remove it." value={f.package} onChange={set('package')} ideas={['Weekly check-ins', 'Personal programme', 'Nutrition guide', 'Messages between sessions', 'Progress tracking', 'Free intro call']} placeholder="e.g. Weekly check-ins" max={60} colors={colors} styles={styles} />
            {field('pricelist', 'Price list (optional)', { lines: 5, hint: 'One per line, like: 1 hour session | 50', placeholder: '1 hour session | 50', max: 800 })}
            {field('pricing_note', 'Pricing note (optional)', { lines: 2, max: 240 })}
            {field('share_prompt_text', 'Share prompt (optional)', {
              lines: 2, max: 200,
              hint: "Shown to a student right after they send you a booking enquiry, inviting them to share the moment on the feed. Leave blank to use UniBlueprint's default line.",
              placeholder: 'e.g. Booked a session with me? Tell your feed about it.',
            })}
            <TouchableOpacity accessibilityRole="button"
              style={[styles.editSaveBtn, saving && { opacity: 0.7 }]}
              activeOpacity={0.8}
              onPress={save}
              disabled={saving}
            >
              {saving
                ? <ActivityIndicator size="small" color={colors.accentFg} />
                : <>
                    <Save size={14} color={colors.accentFg} strokeWidth={2} />
                    <Text style={styles.editSaveBtnText}>Save Changes</Text>
                  </>
              }
            </TouchableOpacity>
            <TouchableOpacity accessibilityRole="button" onPress={() => { setEditing(false); if (onCancel) onCancel() }} style={{ alignItems: 'center', marginTop: 12 }}>
              <Text style={{ color: colors.textSecondary, fontSize: 13 }}>Cancel</Text>
            </TouchableOpacity>
            {saveError && <Text style={styles.editSavedText}>Could not save. Check your connection and try again.</Text>}
          </>
        )}
      </Card>
    </>
  )
}

// ── Tier & Terms self-view ───────────────────────────────────────────────
// Read-only self-view of a coach's own Access/Plus/Signature tier,
// Founding Partner Badge, and payment option/negotiated rate, via
// get_my_tier_status() (20261012104351_partner_tiering_framework). Same
// RPC and shape as PartnerPortalScreen's "YOUR TIER & TERMS" section for
// business partners — this is the coach-facing equivalent the framework
// doc calls for ("Lifestyle Blueprint businesses and coaches sit under one
// unified tiering system"). Every real coach today reads back
// tier/payment_option = null (see the Earnings section's own comment
// above) -- that is shown honestly as "Not yet classified" / "Not yet
// set", the same empty state PartnerPortalScreen already uses, not hidden
// just because nothing is populated yet.
export function TierTermsSection({ userId }) {
  const { colors } = useTheme()
  const styles = coachStudioStyles(colors)
  const [loading, setLoading] = useState(true)
  const [loadError, setLoadError] = useState(null)
  const [tierStatus, setTierStatus] = useState(null)

  function load() {
    if (!userId) return
    let cancelled = false
    setLoading(true)
    setLoadError(null)
    supabase.rpc('get_my_tier_status').then(({ data, error }) => {
      if (cancelled) return
      if (error) {
        setLoadError('Could not load your tier and terms.')
      } else {
        setTierStatus((data && data[0]) || null)
      }
      setLoading(false)
    })
    return () => { cancelled = true }
  }
  useEffect(load, [userId])

  return (
    <>
      <View style={[styles.sectionRow, { marginTop: spacing.xl }]}>
        <Award size={14} color={colors.textPrimary} />
        <Text style={styles.sectionEyebrow}>YOUR TIER &amp; TERMS</Text>
      </View>
      {loading ? (
        <ActivityIndicator size="small" color={colors.textPrimary} />
      ) : loadError ? (
        <View style={styles.tierErrorRow}>
          <Text style={styles.tierErrorText}>{loadError}</Text>
          <TouchableOpacity onPress={load} activeOpacity={0.7} style={styles.tierRetryBtn} accessibilityRole="button">
            <Text style={styles.tierRetryBtnText}>Retry</Text>
          </TouchableOpacity>
        </View>
      ) : (
        <Card>
          <View style={styles.tierBadgeRow}>
            {tierStatus?.tier ? (
              <PartnerTierBadge tier={tierStatus.tier} />
            ) : (
              <Text style={styles.tierUnsetText}>Not yet classified</Text>
            )}
            <FoundingPartnerBadge founding={!!tierStatus?.founding_badge} />
          </View>

          <View style={styles.tierTermRow}>
            <Text style={styles.tierTermLabel}>Payment option</Text>
            <Text style={styles.tierTermValue}>
              {tierStatus?.payment_option === 'negotiated' ? 'Negotiated (Option B)'
                : tierStatus?.payment_option === 'fixed' ? 'Fixed (Option A)'
                : 'Not yet set'}
            </Text>
          </View>

          {tierStatus?.payment_option === 'negotiated' && (
            <View style={styles.tierNegotiatedBox}>
              <View style={styles.tierNegotiatedHeaderRow}>
                <Percent size={13} color={colors.goldDeep} />
                <Text style={styles.tierNegotiatedRate}>
                  {tierStatus?.negotiated_commission_pct != null
                    ? `${tierStatus.negotiated_commission_pct}% commission`
                    : 'Rate on file with Finance'}
                </Text>
              </View>
              {!!tierStatus?.negotiated_rationale && (
                <Text style={styles.tierNegotiatedRationale}>“{tierStatus.negotiated_rationale}”</Text>
              )}
            </View>
          )}
        </Card>
      )}
    </>
  )
}

// ── Intro Call Offer ─────────────────────────────────────────────────────
// Self-service "intro call" / taster-session tier (Desmond-approved — see
// migration 20261015150000_coach_intro_call_offers.sql). Desmond deliberately
// does NOT want this assigned centrally: every coach decides for themself
// whether to offer one and at what price (default OFF). This is a NEW,
// separate offer layered on top of a coach's existing pricelist (set
// centrally in ElevationScreen.jsx's COACHES array) — it never edits or
// replaces anything already there. Same unlinked-profile guard as
// EditProfileSection above — a coach without a linked coach_profiles row
// (coach_slug) has nothing to attach this offer to yet.
export function IntroCallOfferSection({ userId }) {
  const { colors } = useTheme()
  const styles = coachStudioStyles(colors)
  const [loading, setLoading]     = useState(true)
  const [loadError, setLoadError] = useState(false)
  const [coachSlugValue, setCoachSlugValue] = useState(null) // null if unlinked
  const [active, setActive]                 = useState(false)
  const [priceEuros, setPriceEuros]         = useState('0')
  const [durationMinutes, setDurationMinutes] = useState('15')
  const [saving, setSaving]       = useState(false)
  const [saved, setSaved]         = useState(false)
  const [saveError, setSaveError] = useState(null)

  useEffect(() => {
    if (!userId) return
    let cancelled = false

    async function load() {
      const { data: profile, error: profileErr } = await supabase
        .from('coach_profiles')
        .select('coach_slug')
        .eq('user_id', userId)
        .maybeSingle()
      if (cancelled) return
      if (profileErr || !profile?.coach_slug) {
        setLoadError(!!profileErr)
        setLoading(false)
        return
      }
      setCoachSlugValue(profile.coach_slug)

      // RLS lets a coach read their own row regardless of active state
      // (coach_manage_own_intro_call_offer) — unlike the authenticated
      // active-only read policy students get, so a coach can see and edit
      // a currently-OFF offer here.
      const { data: offer, error: offerErr } = await supabase
        .from('coach_intro_call_offers')
        .select('active, price_cents, duration_minutes')
        .eq('coach_slug', profile.coach_slug)
        .maybeSingle()
      if (cancelled) return
      if (offerErr) { setLoadError(true); setLoading(false); return }
      if (offer) {
        setActive(offer.active)
        setPriceEuros((offer.price_cents / 100).toFixed(2))
        setDurationMinutes(String(offer.duration_minutes))
      }
      setLoading(false)
    }

    load().catch(() => { if (!cancelled) { setLoadError(true); setLoading(false) } })
    return () => { cancelled = true }
  }, [userId])

  async function save() {
    if (!coachSlugValue) return
    const parsedPrice = Math.round(parseFloat(String(priceEuros).replace(',', '.')) * 100)
    const parsedDuration = parseInt(durationMinutes, 10)
    if (!Number.isFinite(parsedPrice) || parsedPrice < 0) {
      setSaveError('Enter a valid price, 0 or more (0 for a free intro call).')
      return
    }
    if (!Number.isInteger(parsedDuration) || parsedDuration <= 0) {
      setSaveError('Enter a valid duration in minutes, more than 0.')
      return
    }
    setSaving(true)
    setSaved(false)
    setSaveError(null)
    try {
      // Upsert — this is the coach's first save (insert) if they've never
      // set an offer before, or an update on every save after that; RLS's
      // "coach_manage_own_intro_call_offer" with-check covers both since
      // coach_slug always matches this coach's own linked row.
      const { error } = await supabase
        .from('coach_intro_call_offers')
        .upsert({
          coach_slug: coachSlugValue,
          active,
          price_cents: parsedPrice,
          duration_minutes: parsedDuration,
        }, { onConflict: 'coach_slug' })
      if (error) throw error
      setSaved(true)
    } catch (err) {
      setSaveError(err?.message || 'Could not save your intro call offer. Please try again.')
    } finally {
      setSaving(false)
    }
  }

  return (
    <>
      <View style={[styles.sectionRow, { marginTop: spacing.xl }]}>
        <Wallet size={14} color={colors.textPrimary} />
        <Text style={styles.sectionEyebrow}>INTRO CALL OFFER</Text>
      </View>

      <Card style={styles.editCard}>
        {loading ? (
          <ActivityIndicator size="small" color={colors.textPrimary} />
        ) : loadError ? (
          <Text style={styles.editUnlinkedText}>Couldn't load your intro call offer right now. Pull to refresh or check back shortly.</Text>
        ) : !coachSlugValue ? (
          <Text style={styles.editUnlinkedText}>
            Your coach profile hasn't been linked yet. Contact Operations to get your bio and listing
            connected, once that's done you can set up your own intro call offer here.
          </Text>
        ) : (
          <>
            <Text style={styles.introCallIntro}>
              Offer students a short intro / taster call at a price you set. Off by default, you decide
              whether to turn it on, what to charge (including free), and how long it runs.
            </Text>

            <View style={styles.introCallToggleRow}>
              <Text style={styles.introCallToggleLabel}>Show this offer to students</Text>
              <Switch
                value={active}
                onValueChange={setActive}
                trackColor={{ false: 'rgba(30,58,95,0.15)', true: colors.accentBg }}
              />
            </View>

            <Text style={styles.editLabel}>Price (EUR, 0 for a free intro call)</Text>
            <TextInput
              style={styles.introCallInput}
              value={priceEuros}
              onChangeText={setPriceEuros}
              keyboardType="decimal-pad"
              placeholder="0.00"
              placeholderTextColor={colors.light}
            />

            <Text style={styles.editLabel}>Duration (minutes)</Text>
            <TextInput
              style={styles.introCallInput}
              value={durationMinutes}
              onChangeText={setDurationMinutes}
              keyboardType="number-pad"
              placeholder="15"
              placeholderTextColor={colors.light}
            />

            {!!saveError && <Text style={styles.introCallError}>{saveError}</Text>}

            <TouchableOpacity accessibilityRole="button"
              style={[styles.editSaveBtn, saving && { opacity: 0.7 }]}
              activeOpacity={0.8}
              onPress={save}
              disabled={saving}
            >
              {saving
                ? <ActivityIndicator size="small" color={colors.accentFg} />
                : <>
                    <Save size={14} color={colors.accentFg} strokeWidth={2} />
                    <Text style={styles.editSaveBtnText}>Save Intro Call Offer</Text>
                  </>
              }
            </TouchableOpacity>
            {saved && (
              <Text style={styles.editSavedText}>
                Saved{active ? ', now visible to students on your profile and booking page.' : ', currently hidden from students.'}
              </Text>
            )}
          </>
        )}
      </Card>
    </>
  )
}

// Same grouped-bar-chart approach as PartnerPortalScreen's EngagementTrendChart
// (no charting library) — bars scaled against this window's own max so a
// quiet period still reads clearly instead of every bar maxing out.
export function BookingTrendChart({ trend, colors }) {
  const maxValue = Math.max(1, ...trend.map(d => d.bookings))
  const CHART_HEIGHT = 90

  return (
    <View style={bookingChartStyles.row}>
      {trend.map(d => {
        const h = Math.max(2, Math.round((d.bookings / maxValue) * CHART_HEIGHT))
        const label = new Date(d.day).toLocaleDateString(undefined, { day: 'numeric', month: 'short' })
        return (
          <View key={d.day} style={bookingChartStyles.col}>
            <View style={[bookingChartStyles.barWrap, { height: CHART_HEIGHT }]}>
              <View style={[bookingChartStyles.bar, { height: h, backgroundColor: colors.textPrimary }]} />
            </View>
            <Text style={[bookingChartStyles.dayLabel, { color: colors.muted }]} numberOfLines={1}>{label}</Text>
          </View>
        )
      })}
    </View>
  )
}

// ── Payout Account (Stripe Connect) ──────────────────────────────────────
// Self-service onboarding for the coach's Stripe Express Connect account —
// the piece that makes the Earnings section's "your share" figure above an
// actual bank transfer rather than just a computed number (20261015150039).
// Same unlinked-profile guard as the other self-service sections — a coach
// without a linked coach_profiles row has nothing to attach a Connect
// account to yet. Status (not started / pending / verified) is read
// straight from coach_connect_accounts (RLS: a coach reads only their own
// row) — never inferred from anything else, since Stripe is the only real
// source of truth for whether charges_enabled/payouts_enabled are true.
export function PayoutAccountSection({ userId }) {
  const { colors } = useTheme()
  const styles = coachStudioStyles(colors)
  const [loading, setLoading]     = useState(true)
  const [loadError, setLoadError] = useState(false)
  const [unlinked, setUnlinked]   = useState(false)
  const [connectStatus, setConnectStatus] = useState(null) // null = not started, else { charges_enabled, payouts_enabled }
  const [starting, setStarting]   = useState(false)
  const [startError, setStartError] = useState(null)

  function load() {
    if (!userId) return
    let cancelled = false
    setLoading(true)
    setLoadError(false)
    setStartError(null)

    async function run() {
      const { data: profile, error: profileErr } = await supabase
        .from('coach_profiles')
        .select('id, coach_slug')
        .eq('user_id', userId)
        .maybeSingle()
      if (cancelled) return
      if (profileErr) { setLoadError(true); setLoading(false); return }
      if (!profile?.coach_slug) { setUnlinked(true); setLoading(false); return }

      const { data: connect, error: connectErr } = await supabase
        .from('coach_connect_accounts')
        .select('charges_enabled, payouts_enabled')
        .eq('coach_profile_id', profile.id)
        .maybeSingle()
      if (cancelled) return
      if (connectErr) { setLoadError(true); setLoading(false); return }
      setConnectStatus(connect || null)
      setLoading(false)
    }

    run().catch(() => { if (!cancelled) { setLoadError(true); setLoading(false) } })
    return () => { cancelled = true }
  }
  useEffect(load, [userId])

  const verified = !!(connectStatus?.charges_enabled && connectStatus?.payouts_enabled)
  const started  = !!connectStatus

  async function startOnboarding() {
    setStarting(true)
    setStartError(null)
    try {
      const { data, error } = await supabase.functions.invoke('create-coach-connect-account')
      if (error || data?.error) {
        throw new Error(data?.error || error?.message || 'Could not start payout onboarding. Please try again.')
      }
      if (data.already_verified) {
        setConnectStatus({ charges_enabled: true, payouts_enabled: true })
        return
      }
      if (data.url) {
        await Linking.openURL(data.url)
        // Re-check once the coach comes back from Stripe's hosted flow —
        // there's no in-app callback, so a plain reload on return is the
        // simplest honest refresh (same "pull to refresh" shape every other
        // section on this screen already relies on for async state).
        load()
      }
    } catch (err) {
      setStartError(err?.message || 'Could not start payout onboarding. Please try again.')
    } finally {
      setStarting(false)
    }
  }

  return (
    <>
      <View style={[styles.sectionRow, { marginTop: spacing.xl }]}>
        <CreditCard size={14} color={colors.textPrimary} />
        <Text style={styles.sectionEyebrow}>PAYOUT ACCOUNT</Text>
      </View>
      <Card style={styles.editCard}>
        {loading ? (
          <ActivityIndicator size="small" color={colors.textPrimary} />
        ) : loadError ? (
          <Text style={styles.editUnlinkedText}>Couldn't load your payout account status right now. Pull to refresh or check back shortly.</Text>
        ) : unlinked ? (
          <Text style={styles.editUnlinkedText}>
            Your coach profile hasn't been linked yet. Contact Operations first, once that's done you can
            set up automatic payouts here.
          </Text>
        ) : (
          <>
            <View style={styles.payoutStatusRow}>
              <View style={[styles.payoutStatusDot, verified ? styles.payoutStatusDotVerified : started ? styles.payoutStatusDotPending : styles.payoutStatusDotNotStarted]} />
              <Text style={styles.payoutStatusText}>
                {verified ? 'Verified: payouts are active' : started ? 'Pending verification with Stripe' : 'Not started'}
              </Text>
            </View>
            <Text style={styles.introCallIntro}>
              {verified
                ? 'Your Stripe payout account is verified. Your share of every new paid booking is transferred automatically, no further action needed.'
                : started
                ? 'You started Stripe onboarding but it isn\'t fully verified yet. Continue where you left off to finish bank/identity verification with Stripe.'
                : 'Connect a bank account via Stripe so your share of each booking payment can be paid out to you automatically, as soon as it\'s collected.'}
            </Text>
            {!!startError && <Text style={styles.introCallError}>{startError}</Text>}
            {!verified && (
              <TouchableOpacity accessibilityRole="button"
                style={[styles.editSaveBtn, starting && { opacity: 0.7 }]}
                activeOpacity={0.8}
                onPress={startOnboarding}
                disabled={starting}
              >
                {starting
                  ? <ActivityIndicator size="small" color={colors.accentFg} />
                  : <>
                      <CreditCard size={14} color={colors.accentFg} strokeWidth={2} />
                      <Text style={styles.editSaveBtnText}>{started ? 'Continue Onboarding' : 'Set Up Payouts'}</Text>
                    </>
                }
              </TouchableOpacity>
            )}
          </>
        )}
      </Card>
    </>
  )
}

export function TransferHistorySection({ userId }) {
  const { colors } = useTheme()
  const styles = coachStudioStyles(colors)
  const [loading, setLoading]     = useState(true)
  const [loadError, setLoadError] = useState(false)
  const [unlinked, setUnlinked]   = useState(false)
  const [transfers, setTransfers] = useState([])

  useEffect(() => {
    if (!userId) return
    let cancelled = false

    async function load() {
      const { data: profile, error: profileErr } = await supabase
        .from('coach_profiles')
        .select('id')
        .eq('user_id', userId)
        .maybeSingle()
      if (cancelled) return
      if (profileErr) { setLoadError(true); setLoading(false); return }
      if (!profile?.id) { setUnlinked(true); setLoading(false); return }

      // RLS (coach_read_own_payment_transfers) already restricts this to
      // the caller's own rows regardless of the filter below; the explicit
      // .eq keeps the query's intent legible and matches the shape
      // PayoutAccountSection uses for coach_connect_accounts above.
      const { data, error } = await supabase
        .from('coach_payment_transfers')
        .select('id, gross_amount_cents, status, pending_reason, error_message, attempted_at')
        .eq('coach_profile_id', profile.id)
        .order('attempted_at', { ascending: false })
        .limit(50)
      if (cancelled) return
      if (error) { setLoadError(true); setLoading(false); return }
      setTransfers(data || [])
      setLoading(false)
    }

    load().catch(() => { if (!cancelled) { setLoadError(true); setLoading(false) } })
    return () => { cancelled = true }
  }, [userId])

  return (
    <>
      <View style={[styles.sectionRow, { marginTop: spacing.xl }]}>
        <Receipt size={14} color={colors.textPrimary} />
        <Text style={styles.sectionEyebrow}>PAYOUT HISTORY</Text>
      </View>
      {loading ? (
        <Card style={{ alignItems: 'center', paddingVertical: 20 }}>
          <ActivityIndicator size="small" color={colors.textPrimary} />
        </Card>
      ) : loadError ? (
        <Card>
          <Text style={styles.editUnlinkedText}>Couldn't load your payout history right now. Pull to refresh or check back shortly.</Text>
        </Card>
      ) : unlinked ? (
        <Card>
          <Text style={styles.editUnlinkedText}>
            Your coach profile hasn't been linked yet, so there's nothing to show here.
          </Text>
        </Card>
      ) : transfers.length === 0 ? (
        <Card>
          <Text style={styles.editUnlinkedText}>No payouts yet.</Text>
        </Card>
      ) : (
        <View style={{ gap: 8 }}>
          {transfers.map(t => {
            const reason = describeTransferReason(t)
            return (
              <Card key={t.id} style={styles.transferCard}>
                <View style={styles.transferHeaderRow}>
                  <Text style={styles.transferDate}>
                    {new Date(t.attempted_at).toLocaleDateString('en-IE', { day: '2-digit', month: 'short', year: 'numeric' })}
                  </Text>
                  <Text style={styles.transferAmount}>{formatEuros(t.gross_amount_cents)}</Text>
                </View>
                <View style={styles.transferStatusRow}>
                  <View
                    style={[
                      styles.transferStatusDot,
                      t.status === 'transferred' ? styles.transferStatusDotTransferred
                        : t.status === 'failed' ? styles.transferStatusDotFailed
                        : styles.transferStatusDotPending,
                    ]}
                  />
                  <Text style={styles.transferStatusText}>
                    {t.status === 'transferred' ? 'Transferred' : t.status === 'failed' ? 'Failed' : 'Pending'}
                  </Text>
                </View>
                {!!reason && <Text style={styles.transferReasonText}>{reason}</Text>}
              </Card>
            )
          })}
        </View>
      )}
    </>
  )
}
