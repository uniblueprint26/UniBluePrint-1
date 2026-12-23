import { useCallback, useEffect, useMemo, useState } from 'react'
import { Alert, Image, TouchableOpacity, View } from 'react-native'
import * as Clipboard from 'expo-clipboard'
import * as ImagePicker from 'expo-image-picker'
import base from '../../data/rosterBase.json'
import {
  AVAILABILITY, COACH_FILTERS, COACH_STATUS, FILTER_KEYS, PARTNER_STATUS, chunk, coachEntries, coachFormFrom, coachNeedsRow, coachRowFromForm,
  emptyCoachForm, emptyPartnerForm, loginTarget, makeInitialsFor, matchesQuery, missingLoginTargets, partnerEntries, partnerFormFrom, partnerNeedsRow,
  partnerRowFromForm, uniqueSlug, validateCoachForm, validatePartnerForm,
} from '../../lib/portal/rosterLib'
import {
  createLogin, createLoginsBulk, loadCoachRows, loadContact, loadLogins, loadPartnerRows, saveCoachRow, saveContact, savePartnerRow,
  setCoachStatus, setPartnerStatus, uploadPicture,
} from '../../lib/portal/rosterApi'
import { useTheme } from '../../context/ThemeContext'
import { Btn, Card, Chips, Empty, Field, Input, Pill, Row, Sheet, Sub, Txt, useTone } from './portalKit'

// Partners, Coaches and Logins, the same tool as the website's Tools tab. Add a partner or a coach here
// and they show in the iPhone, Android and web apps within a few minutes. No app update is needed.

const setupMessage = msg => (
  /does not exist|schema cache|relation|PGRST20[0-9]|42P01|Could not find/i.test(msg || '')
    ? 'The partner and coach tables are not set up yet. Ask Tech to apply the roster migrations, then reload.'
    : msg
)
const ask = (title, message, yes = 'Yes') => new Promise(res => Alert.alert(title, message, [{ text: 'Cancel', style: 'cancel', onPress: () => res(false) }, { text: yes, onPress: () => res(true) }], { onDismiss: () => res(false) }))

const NEW_PARTNER_STATUS = [
  { key: 'draft', label: 'Draft', hint: 'Saved, but members cannot see it yet. Good for setting up a login first.' },
  { key: 'live', label: 'Live', hint: 'Members see the full card with the offer and price list.' },
  { key: 'shell', label: 'Coming soon', hint: 'Members see a coming soon card. The name is hidden.' },
  { key: 'hidden', label: 'Hidden', hint: 'Not shown anywhere.' },
]
const NEW_COACH_STATUS = [
  { key: 'draft', label: 'Draft', hint: 'Saved, but members cannot see it yet. Good for setting up a login first.' },
  { key: 'live', label: 'Live', hint: 'Members see the coach in Elevation.' },
  { key: 'hidden', label: 'Hidden', hint: 'Not shown anywhere.' },
]

/* ───────── form pieces ───────── */
function Text({ label, value, onChange, hint, multiline, maxLength, ...rest }) {
  return (
    <Field label={label}>
      <Input value={value || ''} onChangeText={onChange} multiline={multiline} maxLength={maxLength} autoCapitalize="none" autoCorrect={false} {...rest} />
      {hint ? <Sub style={{ marginTop: 4 }}>{hint}</Sub> : null}
    </Field>
  )
}
function Pick({ label, value, onChange, options, hint }) {
  return (
    <Field label={label}>
      <Chips value={value} onChange={onChange} options={options} />
      {hint ? <Sub style={{ marginTop: 4 }}>{hint}</Sub> : null}
    </Field>
  )
}
function Lines({ label, value, onChange, hint, rows }) {
  return <Text label={label} value={(value || []).join('\n')} onChange={v => onChange(v.split('\n'))} multiline hint={hint} style={{ minHeight: 24 * (rows || 3) }} />
}
function Prices({ rows, onChange }) {
  const set = (i, key, v) => onChange(rows.map((r, j) => (j === i ? { ...r, [key]: v } : r)))
  return (
    <Field label="Price list">
      {rows.length === 0 ? <Sub>No prices yet. Add the main ones.</Sub> : null}
      {rows.map((r, i) => (
        <View key={i} style={{ gap: 6, marginBottom: 10 }}>
          <Input value={r.label} onChangeText={v => set(i, 'label', v)} placeholder="Name, for example 1 to 1 session" maxLength={80} />
          <Input value={r.price} onChangeText={v => set(i, 'price', v)} placeholder="Price, for example €40" maxLength={80} />
          <TouchableOpacity onPress={() => onChange(rows.filter((_, j) => j !== i))}><Sub>Remove this price</Sub></TouchableOpacity>
        </View>
      ))}
      {rows.length < 12 ? <Btn ghost label="Add a price" onPress={() => onChange([...rows, { label: '', price: '' }])} style={{ marginTop: 4 }} /> : null}
    </Field>
  )
}
function Pictures({ label, hint, folder, value, onChange, multiple, appHas }) {
  const [busy, setBusy] = useState(false)
  const [err, setErr] = useState('')
  const urls = multiple ? value : value ? [value] : []
  async function pick() {
    setErr('')
    const perm = await ImagePicker.requestMediaLibraryPermissionsAsync()
    if (!perm.granted) { setErr('Allow photo access in Settings to add pictures.'); return }
    const res = await ImagePicker.launchImageLibraryAsync({ mediaTypes: ['images'], allowsMultipleSelection: !!multiple, quality: 0.85 })
    if (res.canceled || !res.assets?.length) return
    setBusy(true)
    try {
      const added = []
      for (const a of multiple ? res.assets : res.assets.slice(0, 1)) added.push(await uploadPicture(folder, a))
      onChange(multiple ? [...value, ...added].slice(0, 12) : added[0])
    } catch (e) { setErr(e.message || 'Could not upload that picture.') } finally { setBusy(false) }
  }
  return (
    <Field label={label}>
      {urls.length ? (
        <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 10, marginBottom: 8 }}>
          {urls.map(u => (
            <View key={u} style={{ width: 96 }}>
              <Image source={{ uri: u }} style={{ width: 96, height: 96, borderRadius: 12 }} />
              <TouchableOpacity onPress={() => onChange(multiple ? value.filter(x => x !== u) : '')} style={{ paddingVertical: 6 }}><Sub>Remove</Sub></TouchableOpacity>
            </View>
          ))}
        </View>
      ) : null}
      <Btn ghost label={busy ? 'Uploading...' : urls.length ? (multiple ? 'Add more pictures' : 'Replace picture') : (multiple ? 'Add pictures' : 'Add a picture')} onPress={pick} disabled={busy} style={{ marginTop: 0 }} />
      {appHas ? <Sub style={{ marginTop: 4 }}>{appHas}</Sub> : null}
      {hint ? <Sub style={{ marginTop: 4 }}>{hint}</Sub> : null}
      {err ? <Sub style={{ marginTop: 4, color: '#B42318' }}>{err}</Sub> : null}
    </Field>
  )
}
function Status({ value, onChange, options }) {
  const hint = options.find(o => o.key === value)?.hint
  return <Pick label="Status" value={value} onChange={onChange} options={options} hint={hint} />
}
function Errors({ list }) {
  return list.length ? <View style={{ marginTop: 8 }}>{list.map(m => <Sub key={m} style={{ color: '#B42318' }}>{m}</Sub>)}</View> : null
}

/* ───────── list ───────── */
function EntryList({ entries, statusLabels, onEdit, onToggle, busyKey, noun }) {
  const [q, setQ] = useState('')
  const [status, setStatus] = useState('all')
  const shown = useMemo(() => entries.filter(e => (status === 'all' || e.status === status) && matchesQuery(e, q)), [entries, q, status])
  const count = s => entries.filter(e => e.status === s).length
  const opts = [{ key: 'all', label: `All ${entries.length}` }, ...Object.entries(statusLabels).filter(([k]) => count(k) > 0 || status === k).map(([k, l]) => ({ key: k, label: `${l} ${count(k)}` }))]
  return (
    <>
      <Input value={q} onChangeText={setQ} placeholder={`Search ${noun}s`} autoCapitalize="none" />
      <View style={{ height: 10 }} />
      <Chips value={status} onChange={setStatus} options={opts} />
      <Sub style={{ marginVertical: 8 }}>{`${shown.length} shown`}</Sub>
      {shown.length === 0 ? <Empty>Nothing matches. Clear the search or pick All.</Empty> : null}
      {shown.map(e => {
        const key = `${e.kind}-${e.id}`
        const hidden = e.status === 'hidden'
        return (
          <Row key={key}
            left={<>
              <Txt weight="semi" size={14.5}>{e.name}</Txt>
              <Sub>{[e.view.category, e.view.county || e.view.location].filter(Boolean).join(' \u00B7 ') || (e.source === 'portal' ? 'Added in the portal' : 'In the app')}</Sub>
              <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 6, marginTop: 6 }}>
                <Pill tone={e.status === 'live' ? 'ok' : e.status === 'hidden' ? 'warn' : 'wait'}>{statusLabels[e.status] || e.status}</Pill>
                <Pill>{e.source === 'app' ? 'In the app' : 'Added here'}</Pill>
                <Pill tone={e.login.has ? 'ok' : 'warn'}>{e.login.has ? 'Has login' : 'No login'}</Pill>
              </View>
            </>}
            right={<View style={{ gap: 6 }}>
              <SmallBtn label="Edit" onPress={() => onEdit(e)} />
              {e.status !== 'draft' || e.source === 'app' ? <SmallBtn label={hidden ? 'Show' : 'Hide'} disabled={busyKey === key} onPress={() => onToggle(e)} /> : null}
            </View>} />
        )
      })}
    </>
  )
}
function SmallBtn({ label, onPress, disabled }) {
  const { colors } = useTheme()
  return (
    <TouchableOpacity onPress={onPress} disabled={disabled} style={{ minHeight: 40, minWidth: 74, borderRadius: 10, borderWidth: 1, borderColor: colors.border, alignItems: 'center', justifyContent: 'center', paddingHorizontal: 12, opacity: disabled ? 0.5 : 1 }}>
      <Txt weight="semi" size={13}>{label}</Txt>
    </TouchableOpacity>
  )
}

/* ───────── partners ───────── */
function PartnerEditor({ entry, takenIds, onDone, flash }) {
  const isNew = !entry
  const [form, setForm] = useState(() => (entry ? partnerFormFrom(entry) : emptyPartnerForm()))
  const [contact0, setContact0] = useState(null)
  const [contactState, setContactState] = useState(isNew ? 'ready' : 'loading')
  const [busy, setBusy] = useState(false)
  const [errors, setErrors] = useState([])
  const set = patch => setForm(f => ({ ...f, ...patch }))
  const setContact = patch => setForm(f => ({ ...f, contact: { ...f.contact, ...patch } }))
  useEffect(() => {
    if (isNew) return undefined
    let live = true
    loadContact(entry.id).then(c => { if (live) { setContact0(c); setForm(f => ({ ...f, contact: c })); setContactState('ready') } }).catch(() => { if (live) setContactState('failed') })
    return () => { live = false }
  }, [isNew, entry])
  const id = isNew ? uniqueSlug(form.brand, takenIds) : entry.id
  async function save() {
    const errs = validatePartnerForm(form, { isNew })
    if (errs.length) { setErrors(errs); return }
    setBusy(true); setErrors([])
    try {
      const row = partnerRowFromForm(form, entry)
      if (isNew || partnerNeedsRow(row, entry)) await savePartnerRow(id, row, isNew)
      const c = form.contact
      const changed = isNew ? Object.values(c).some(v => String(v || '').trim()) : contactState === 'ready' && JSON.stringify(c) !== JSON.stringify(contact0)
      if (changed) await saveContact(id, c)
      flash(isNew ? 'Partner saved.' : 'Changes saved.')
      onDone(true)
    } catch (e) { setErrors([e.message || 'Could not save.']) } finally { setBusy(false) }
  }
  const pics = entry && entry.base ? entry.base.pictures : null
  const initials = (form.initials || makeInitialsFor(form.brand)).slice(0, 4)
  return (
    <Sheet title={isNew ? 'Add a partner' : `Edit ${entry.name}`} onClose={() => onDone(false)}>
      {isNew ? <Sub style={{ marginBottom: 10 }}>It appears in the iPhone, Android and web apps once it is Live or Coming soon. No app update is needed.</Sub> : null}
      {entry && entry.base ? <Sub style={{ marginBottom: 10 }}>This partner is built into the app. What you change here replaces what the app shows. Anything you leave as it is stays as the app has it.</Sub> : null}
      <View style={{ flexDirection: 'row', alignItems: 'center', gap: 12, marginBottom: 14 }}>
        <View style={{ width: 52, height: 52, borderRadius: 14, backgroundColor: form.initBg || '#1E3A5F', alignItems: 'center', justifyContent: 'center', overflow: 'hidden' }}>
          {form.logoUrl ? <Image source={{ uri: form.logoUrl }} style={{ width: 52, height: 52 }} /> : <Txt weight="bold" size={16} color="#fff">{initials}</Txt>}
        </View>
        <View style={{ flex: 1 }}>
          <Txt weight="semi" size={15}>{form.brand || 'Partner name'}{form.verified ? '   Verified' : ''}</Txt>
          <Sub>{[form.category, form.county].filter(Boolean).join(' \u00B7 ') || 'Category and county'}</Sub>
          {form.deal ? <Sub>{form.deal}</Sub> : null}
        </View>
      </View>
      <Text label="Name" value={form.brand} onChange={v => set({ brand: v })} maxLength={80} autoCapitalize="words" />
      <Pick label="Group" value={form.filterKey} onChange={v => set({ filterKey: v })} options={FILTER_KEYS.map(o => ({ key: o.value, label: o.label }))} />
      <Text label="What they do" value={form.category} onChange={v => set({ category: v })} maxLength={120} hint="For example Personal Training" autoCapitalize="sentences" />
      <Text label="County" value={form.county} onChange={v => set({ county: v })} maxLength={40} hint="Leave empty if they work nationwide." autoCapitalize="words" />
      <Text label="Tagline" value={form.tagline} onChange={v => set({ tagline: v })} maxLength={200} autoCapitalize="sentences" />
      <Text label="Offer line" value={form.deal} onChange={v => set({ deal: v })} maxLength={160} hint="The deal shown on the card, for example 10% off for members." autoCapitalize="sentences" />
      <Text label="Description" value={form.description} onChange={v => set({ description: v })} maxLength={2000} multiline autoCapitalize="sentences" style={{ minHeight: 110 }} />
      <Text label="Credentials" value={form.credentials} onChange={v => set({ credentials: v })} maxLength={300} autoCapitalize="sentences" />
      <Text label="How to start" value={form.howToStart} onChange={v => set({ howToStart: v })} maxLength={500} multiline autoCapitalize="sentences" />
      <Prices rows={form.pricelist} onChange={rows => set({ pricelist: rows })} />
      <Text label="Initials" value={form.initials} onChange={v => set({ initials: v.toUpperCase() })} maxLength={4} hint="Shown when there is no logo. Leave empty to fill it in from the name." autoCapitalize="characters" />
      <Text label="Initials colour" value={form.initBg} onChange={v => set({ initBg: v })} maxLength={7} hint="A colour like #1E3A5F" />
      <Pictures label="Logo" folder={`partners/${id || 'new'}`} value={form.logoUrl} onChange={v => set({ logoUrl: v })} appHas={pics && pics.logo ? 'The app already has a logo. Upload one only to replace it.' : ''} hint="JPG, PNG or WebP, up to 6 MB." />
      <Pictures label="Main picture" folder={`partners/${id || 'new'}`} value={form.heroUrl} onChange={v => set({ heroUrl: v })} appHas={pics && pics.hero ? 'The app already has a main picture. Upload one only to replace it.' : ''} />
      <Pictures label="Gallery" multiple folder={`partners/${id || 'new'}`} value={form.galleryUrls} onChange={v => set({ galleryUrls: v })} appHas={pics && pics.gallery ? `The app already has ${pics.gallery} gallery pictures. Pictures added here replace them.` : ''} />
      <Txt weight="serif" size={18} style={{ marginTop: 6 }}>Contact</Txt>
      <Sub style={{ marginBottom: 8 }}>Members only see these after they tap Get in touch. They are kept private and are not part of the app.</Sub>
      {contactState === 'loading' ? <Sub>Loading contact details...</Sub> : null}
      {contactState === 'failed' ? <Sub style={{ color: '#B42318' }}>Could not load the saved contact details, so they cannot be changed right now. Everything else can still be saved.</Sub> : null}
      {contactState === 'ready' ? (
        <>
          <Text label="Email" value={form.contact.email} onChange={v => setContact({ email: v })} maxLength={200} keyboardType="email-address" />
          <Text label="Phone" value={form.contact.phone} onChange={v => setContact({ phone: v })} maxLength={40} keyboardType="phone-pad" />
          <Text label="Instagram" value={form.contact.instagram} onChange={v => setContact({ instagram: v })} maxLength={60} hint="The handle, with or without @." />
          <Text label="TikTok" value={form.contact.tiktok} onChange={v => setContact({ tiktok: v })} maxLength={60} />
          <Text label="Website" value={form.contact.website} onChange={v => setContact({ website: v })} maxLength={200} hint="Starts with https://" keyboardType="url" />
        </>
      ) : null}
      <Pick label="Verified tick" value={form.verified ? 'yes' : 'no'} onChange={v => set({ verified: v === 'yes' })} options={[{ key: 'yes', label: 'Show it' }, { key: 'no', label: 'No tick' }]} />
      <Status value={form.status} onChange={v => set({ status: v })} options={isNew || entry.source === 'portal' ? NEW_PARTNER_STATUS : NEW_PARTNER_STATUS.filter(o => o.key !== 'draft')} />
      <Errors list={errors} />
      <Btn label={busy ? 'Saving...' : 'Save'} onPress={save} disabled={busy} />
      <Btn ghost label="Cancel" onPress={() => onDone(false)} disabled={busy} style={{ marginTop: 8 }} />
      {isNew ? <Sub style={{ marginTop: 8 }}>After saving, make a login for them in the Logins tab.</Sub> : null}
    </Sheet>
  )
}

function PartnersPanel({ entries, takenIds, reload, flash }) {
  const [editing, setEditing] = useState(null)
  const [busyKey, setBusyKey] = useState('')
  const [error, setError] = useState('')
  const done = changed => { setEditing(null); if (changed) reload() }
  async function toggle(e) {
    const hiding = e.status !== 'hidden'
    if (!(await ask(hiding ? 'Hide this partner?' : 'Show this partner?', hiding ? `Hide ${e.name}? Members stop seeing it the next time their app refreshes the list.` : `Show ${e.name} again?`))) return
    const key = `${e.kind}-${e.id}`
    setBusyKey(key); setError('')
    try {
      await setPartnerStatus(e.id, e.name, hiding ? 'hidden' : (e.base ? e.base.status : 'live'), !!e.row)
      flash(hiding ? 'Hidden.' : 'Shown.'); reload()
    } catch (ex) { setError(ex.message) } finally { setBusyKey('') }
  }
  return (
    <>
      <Sub style={{ marginBottom: 8 }}>Lifestyle partners in the iPhone, Android and web apps.</Sub>
      <Btn label="Add a partner" onPress={() => setEditing({ entry: null })} style={{ marginTop: 0, marginBottom: 12 }} />
      {error ? <Sub style={{ color: '#B42318' }}>{error}</Sub> : null}
      <EntryList entries={entries} statusLabels={PARTNER_STATUS} onEdit={e => setEditing({ entry: e })} onToggle={toggle} busyKey={busyKey} noun="partner" />
      {editing ? <PartnerEditor key={editing.entry ? editing.entry.id : 'new'} entry={editing.entry} takenIds={takenIds} onDone={done} flash={flash} /> : null}
    </>
  )
}

/* ───────── coaches ───────── */
function CoachEditor({ entry, takenSlugs, onDone, flash }) {
  const isNew = !entry
  const [form, setForm] = useState(() => (entry ? coachFormFrom(entry) : emptyCoachForm()))
  const [busy, setBusy] = useState(false)
  const [errors, setErrors] = useState([])
  const set = patch => setForm(f => ({ ...f, ...patch }))
  const folder = `coaches/${entry ? entry.id : 'new'}`
  const pics = entry && entry.base ? entry.base.pictures : null
  const filters = COACH_FILTERS.includes(form.filter) || !form.filter ? COACH_FILTERS : [...COACH_FILTERS, form.filter]
  async function save() {
    const errs = validateCoachForm(form)
    if (errs.length) { setErrors(errs); return }
    setBusy(true); setErrors([])
    try {
      if (isNew) await saveCoachRow(null, coachRowFromForm(form, null, uniqueSlug(form.name, takenSlugs, 60)), true)
      else { const row = coachRowFromForm(form, entry, entry.slug); if (coachNeedsRow(row, entry)) await saveCoachRow(entry.id, row, false) }
      flash(isNew ? 'Coach saved.' : 'Changes saved.')
      onDone(true)
    } catch (e) { setErrors([e.message || 'Could not save.']) } finally { setBusy(false) }
  }
  return (
    <Sheet title={isNew ? 'Add a coach' : `Edit ${entry.name}`} onClose={() => onDone(false)}>
      {isNew ? <Sub style={{ marginBottom: 10 }}>The coach appears in Elevation in the iPhone, Android and web apps once they are Live. No app update is needed.</Sub> : null}
      {entry && entry.base ? <Sub style={{ marginBottom: 10 }}>This coach is built into the app. What you change here replaces what the app shows. Anything you leave as it is stays as the app has it.</Sub> : null}
      <Sub style={{ marginBottom: 12, color: '#8A4A0C' }}>Prices set here are shown to members, but nothing is charged online for a coach edited here. Members send an enquiry and the coach arranges payment.</Sub>
      <Text label="Name" value={form.name} onChange={v => set({ name: v })} maxLength={80} autoCapitalize="words" />
      <Text label="What they coach" value={form.category} onChange={v => set({ category: v })} maxLength={120} hint="For example Personal Training" autoCapitalize="sentences" />
      <Pick label="Group" value={form.filter || ''} onChange={v => set({ filter: v })} options={filters.map(f => ({ key: f, label: f }))} />
      <Pick label="Availability" value={form.availability} onChange={v => set({ availability: v })} options={AVAILABILITY.map(o => ({ key: o.value, label: o.label }))} />
      <Text label="Location" value={form.location} onChange={v => set({ location: v })} maxLength={80} hint="For example Dublin or Online" autoCapitalize="words" />
      <Text label="From price" value={form.fromPrice} onChange={v => set({ fromPrice: v })} maxLength={60} hint="For example €40 per session" />
      <Text label="Tagline" value={form.tagline} onChange={v => set({ tagline: v })} maxLength={200} autoCapitalize="sentences" />
      <Text label="Bio" value={form.bio} onChange={v => set({ bio: v })} maxLength={3000} multiline autoCapitalize="sentences" style={{ minHeight: 140 }} />
      <Lines label="Services" value={form.services} onChange={v => set({ services: v })} hint="One service on each line." rows={4} />
      <Lines label="Chips" value={form.chips} onChange={v => set({ chips: v })} hint="Up to 3 short words shown on the card. One on each line." rows={3} />
      <Prices rows={form.pricelist} onChange={rows => set({ pricelist: rows })} />
      <Pictures label="Main picture" folder={folder} value={form.heroUrl} onChange={v => set({ heroUrl: v })} appHas={pics && pics.hero ? 'The app already has a main picture. Upload one only to replace it.' : ''} hint="JPG, PNG or WebP, up to 6 MB." />
      <Pictures label="Round photo" folder={folder} value={form.avatarUrl} onChange={v => set({ avatarUrl: v })} appHas={pics && pics.avatar ? 'The app already has a round photo. Upload one only to replace it.' : ''} />
      <Pictures label="Gallery" multiple folder={folder} value={form.galleryUrls} onChange={v => set({ galleryUrls: v })} appHas={pics && pics.gallery ? `The app already has ${pics.gallery} gallery pictures. Pictures added here replace them.` : ''} />
      <Pick label="Verified tick" value={form.verified ? 'yes' : 'no'} onChange={v => set({ verified: v === 'yes' })} options={[{ key: 'yes', label: 'Show it' }, { key: 'no', label: 'No tick' }]} />
      <Status value={form.status} onChange={v => set({ status: v })} options={isNew || entry.source === 'portal' ? NEW_COACH_STATUS : NEW_COACH_STATUS.filter(o => o.key !== 'draft')} />
      <Errors list={errors} />
      <Btn label={busy ? 'Saving...' : 'Save'} onPress={save} disabled={busy} />
      <Btn ghost label="Cancel" onPress={() => onDone(false)} disabled={busy} style={{ marginTop: 8 }} />
      {isNew ? <Sub style={{ marginTop: 8 }}>After saving, make a login for them in the Logins tab.</Sub> : null}
    </Sheet>
  )
}

function CoachesPanel({ entries, takenSlugs, reload, flash }) {
  const [editing, setEditing] = useState(null)
  const [busyKey, setBusyKey] = useState('')
  const [error, setError] = useState('')
  const done = changed => { setEditing(null); if (changed) reload() }
  async function toggle(e) {
    const hiding = e.status !== 'hidden'
    if (!(await ask(hiding ? 'Hide this coach?' : 'Show this coach?', hiding ? `Hide ${e.name}? Members stop seeing them the next time their app refreshes the list.` : `Show ${e.name} again?`))) return
    const key = `${e.kind}-${e.id}`
    setBusyKey(key); setError('')
    try { await setCoachStatus(e.id, e.name, e.slug, hiding ? 'hidden' : 'live', !!e.row); flash(hiding ? 'Hidden.' : 'Shown.'); reload() } catch (ex) { setError(ex.message) } finally { setBusyKey('') }
  }
  return (
    <>
      <Sub style={{ marginBottom: 8 }}>Coaches in Elevation in the iPhone, Android and web apps.</Sub>
      <Btn label="Add a coach" onPress={() => setEditing({ entry: null })} style={{ marginTop: 0, marginBottom: 12 }} />
      {error ? <Sub style={{ color: '#B42318' }}>{error}</Sub> : null}
      <EntryList entries={entries} statusLabels={COACH_STATUS} onEdit={e => setEditing({ entry: e })} onToggle={toggle} busyKey={busyKey} noun="coach" />
      {editing ? <CoachEditor key={editing.entry ? editing.entry.id : 'new'} entry={editing.entry} takenSlugs={takenSlugs} onDone={done} flash={flash} /> : null}
    </>
  )
}

/* ───────── logins ───────── */
function PasswordSheet({ items, title, onClose }) {
  const [copied, setCopied] = useState({})
  const withPw = items.filter(i => i.password)
  const problems = items.filter(i => i.error)
  const already = items.filter(i => i.exists && !i.password && !i.error)
  const copy = async (key, value) => { await Clipboard.setStringAsync(value); setCopied(c => ({ ...c, [key]: true })) }
  const copyAll = () => copy('all', withPw.map(i => `${i.name}\nEmail: ${i.email}\nPassword: ${i.password}`).join('\n\n'))
  async function close() {
    if (withPw.length && !Object.keys(copied).length && !(await ask('Close without copying?', 'These passwords are shown only once.', 'Close'))) return
    onClose()
  }
  return (
    <Sheet title={title} onClose={() => {}}>
      <Sub style={{ marginBottom: 10, color: '#8A4A0C' }}>Shown once. It is not saved and cannot be shown again. Copy it into the team password manager now, then send it to the partner or coach in a safe way. Do not post it in a group chat.</Sub>
      {withPw.map(i => {
        const key = `${i.kind}:${i.slug}`
        return (
          <View key={key} style={{ marginBottom: 14 }}>
            <Txt weight="semi" size={15}>{i.name}</Txt>
            <Sub>Email</Sub><Txt selectable size={14}>{i.email}</Txt>
            <Sub style={{ marginTop: 6 }}>Password</Sub><Txt selectable weight="bold" size={16}>{i.password}</Txt>
            <View style={{ flexDirection: 'row', gap: 8, marginTop: 8 }}>
              <SmallBtn label={copied[`${key}:pw`] ? 'Copied' : 'Copy password'} onPress={() => copy(`${key}:pw`, i.password)} />
              <SmallBtn label={copied[`${key}:em`] ? 'Copied' : 'Copy email'} onPress={() => copy(`${key}:em`, i.email)} />
            </View>
          </View>
        )
      })}
      {already.length ? <Sub>{`Already had a login, so nothing changed: ${already.map(i => i.name).join(', ')}.`}</Sub> : null}
      {problems.map(i => <Sub key={`${i.kind}:${i.slug}`} style={{ color: '#B42318' }}>{`${i.name}: ${i.error}`}</Sub>)}
      {withPw.length > 1 ? <Btn label={copied.all ? 'Copied all' : 'Copy all'} onPress={copyAll} /> : null}
      <Btn ghost={withPw.length > 1} label={withPw.length ? 'I have saved them. Close' : 'Close'} onPress={close} />
    </Sheet>
  )
}

function LoginsPanel({ partners, coaches, loginsOk, reload, flash }) {
  const [q, setQ] = useState('')
  const [show, setShow] = useState('missing')
  const [kind, setKind] = useState('all')
  const [busy, setBusy] = useState('')
  const [error, setError] = useState('')
  const [reveal, setReveal] = useState(null)
  const locked = !!busy || !loginsOk
  const all = useMemo(() => [...partners, ...coaches], [partners, coaches])
  const missing = useMemo(() => missingLoginTargets(all), [all])
  const shown = useMemo(() => all.filter(e => (kind === 'all' || e.kind === kind) && (show === 'all' || (show === 'missing' ? !e.login.has : e.login.has)) && matchesQuery(e, q)), [all, kind, show, q])
  async function prepare(e) {
    if (e.kind === 'partner' && !e.login.known && !e.row) await setPartnerStatus(e.id, e.name, e.base ? e.base.status : 'draft', false)
  }
  async function one(e, reset) {
    if (reset && !(await ask('New password?', `Make a new password for ${e.name}? The old one stops working straight away.`))) return
    const key = `${e.kind}-${e.id}`
    setBusy(key); setError('')
    try {
      await prepare(e)
      const res = await createLogin({ ...loginTarget(e), display_name: e.name }, { reset })
      if (res && res.exists && !res.password) flash(`${e.name} already has a login.`)
      else if (res && res.password) setReveal({ title: reset ? 'New password' : 'New login', items: [{ ...res, name: e.name }] })
      else throw new Error('The login service gave an unexpected answer. Check before trying again.')
      reload()
    } catch (ex) { setError(`${e.name}: ${ex.message || 'Could not create the login.'}`) } finally { setBusy('') }
  }
  async function bulk() {
    if (!missing.length) return
    if (!(await ask('Create all missing logins?', `Create ${missing.length} login${missing.length === 1 ? '' : 's'}? You will see each password once, so be ready to copy them.`, 'Create'))) return
    setBusy('bulk'); setError('')
    try {
      const byKey = new Map(all.map(e => [`${e.kind}:${e.kind === 'coach' ? `coach-${e.id}` : e.id}`, e]))
      for (const t of missing) { const e = byKey.get(`${t.kind}:${t.slug}`); if (e) await prepare(e) }
      const items = []
      for (const part of chunk(missing, 40)) {
        const out = await createLoginsBulk(part)
        for (const r of Array.isArray(out) ? out : []) { const e = byKey.get(`${r.kind}:${r.slug}`); items.push({ ...r, name: e ? e.name : r.slug }) }
      }
      setReveal({ title: 'New logins', items }); reload()
    } catch (ex) { setError(ex.message || 'Could not create the logins.') } finally { setBusy('') }
  }
  return (
    <>
      <Sub style={{ marginBottom: 8 }}>A login is an email and a password. The password is made for you and shown once. Partners and coaches use it to sign in to the app.</Sub>
      {!loginsOk ? <Sub style={{ color: '#B42318', marginBottom: 8 }}>Could not read which logins exist. Ask Tech to apply the roster migrations, then reload.</Sub> : null}
      <Input value={q} onChangeText={setQ} placeholder="Search partners and coaches" autoCapitalize="none" />
      <Btn label={busy === 'bulk' ? 'Creating...' : `Create all missing logins (${missing.length})`} onPress={bulk} disabled={locked || missing.length === 0} />
      <Sub style={{ marginVertical: 8 }}>This covers live and draft partners and all coaches. Coming soon and hidden partners are made one at a time.</Sub>
      <Chips value={show} onChange={setShow} options={[{ key: 'missing', label: 'No login' }, { key: 'has', label: 'Has login' }, { key: 'all', label: 'All' }]} />
      <View style={{ height: 8 }} />
      <Chips value={kind} onChange={setKind} options={[{ key: 'all', label: 'Everyone' }, { key: 'partner', label: 'Partners' }, { key: 'coach', label: 'Coaches' }]} />
      {error ? <Sub style={{ color: '#B42318', marginTop: 8 }}>{error}</Sub> : null}
      <Sub style={{ marginVertical: 8 }}>{`${shown.length} shown`}</Sub>
      {shown.length === 0 ? <Empty>Nothing here.</Empty> : null}
      {shown.map(e => {
        const key = `${e.kind}-${e.id}`
        return (
          <Row key={key}
            left={<><Txt weight="semi" size={14.5}>{e.name}</Txt><Sub>{`${e.kind === 'partner' ? 'Partner' : 'Coach'} \u00B7 ${e.login.has ? (e.login.email || 'Has a login') : `Will use ${loginTarget(e).email}`}`}</Sub></>}
            right={<View style={{ gap: 6, alignItems: 'flex-end' }}>
              <Pill tone={e.login.has ? 'ok' : 'warn'}>{e.login.has ? 'Has login' : 'No login'}</Pill>
              <SmallBtn label={busy === key ? 'Working...' : e.login.has ? 'Reset password' : 'Create login'} disabled={locked} onPress={() => one(e, e.login.has)} />
            </View>} />
        )
      })}
      {reveal ? <PasswordSheet title={reveal.title} items={reveal.items} onClose={() => setReveal(null)} /> : null}
    </>
  )
}

/* ───────── the tool ───────── */
export default function RosterTools({ flash }) {
  const tone = useTone()
  const [tab, setTab] = useState('partners')
  const [partnerRows, setPartnerRows] = useState(null)
  const [coachRows, setCoachRows] = useState(null)
  const [logins, setLogins] = useState(null)
  const [loginsOk, setLoginsOk] = useState(true)
  const [error, setError] = useState('')
  const load = useCallback(async () => {
    const [p, c, l] = await Promise.allSettled([loadPartnerRows(), loadCoachRows(), loadLogins()])
    const bad = [p, c].find(r => r.status === 'rejected')
    setError(bad ? setupMessage(bad.reason && bad.reason.message) : '')
    if (p.status === 'fulfilled') setPartnerRows(p.value)
    if (c.status === 'fulfilled') setCoachRows(c.value)
    setLoginsOk(l.status === 'fulfilled')
    setLogins(l.status === 'fulfilled' ? l.value : [])
  }, [])
  useEffect(() => { load() }, [load])
  const ready = partnerRows && coachRows && logins
  const partners = useMemo(() => (ready ? partnerEntries(base.partners, partnerRows, logins) : []), [ready, partnerRows, logins])
  const coaches = useMemo(() => (ready ? coachEntries(base.coaches, coachRows, logins) : []), [ready, coachRows, logins])
  const takenIds = useMemo(() => [...base.partners.map(p => p.id), ...(partnerRows || []).map(r => r.id), ...(logins || []).filter(l => l.kind === 'partner').map(l => l.slug)], [partnerRows, logins])
  const takenSlugs = useMemo(() => [...base.coaches.map(c => c.slug), ...(coachRows || []).map(r => r.slug), ...(logins || []).filter(l => l.kind === 'coach').map(l => l.slug)], [coachRows, logins])
  return (
    <Card title="Partners and coaches">
      <Sub style={{ marginBottom: 10 }}>Add a partner or a coach here and they show up in the iPhone, Android and web apps within a few minutes. No app update is needed.</Sub>
      <Chips value={tab} onChange={setTab} options={[{ key: 'partners', label: 'Partners' }, { key: 'coaches', label: 'Coaches' }, { key: 'logins', label: 'Logins' }]} />
      <View style={{ height: 12 }} />
      {error ? <Sub style={{ color: '#B42318' }}>{error}</Sub> : null}
      {!ready && !error ? <Empty>Loading...</Empty> : null}
      {ready && tab === 'partners' ? <PartnersPanel entries={partners} takenIds={takenIds} reload={load} flash={flash} /> : null}
      {ready && tab === 'coaches' ? <CoachesPanel entries={coaches} takenSlugs={takenSlugs} reload={load} flash={flash} /> : null}
      {ready && tab === 'logins' ? <LoginsPanel partners={partners} coaches={coaches} loginsOk={loginsOk} reload={load} flash={flash} /> : null}
    </Card>
  )
}
