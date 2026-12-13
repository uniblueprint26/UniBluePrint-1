import { useEffect, useState } from 'react'
import EntryList from './EntryList'
import { CheckField, PictureField, PriceRows, SelectField, StatusPills, TextArea, TextField } from './fields'
import { FILTER_KEYS, PARTNER_STATUS, emptyPartnerForm, makeInitialsFor, partnerFormFrom, partnerNeedsRow, partnerRowFromForm, uniqueSlug, validatePartnerForm } from './rosterLib'
import { loadContact, savePartnerRow, saveContact, setPartnerStatus } from './rosterApi'

const NEW_STATUS = [
  { value: 'draft', label: 'Draft', hint: 'Saved, but members cannot see it yet. Good for setting up a login first.' },
  { value: 'live', label: 'Live', hint: 'Members see the full card with the offer and price list.' },
  { value: 'shell', label: 'Coming soon', hint: 'Members see a coming soon card. The name is hidden.' },
  { value: 'hidden', label: 'Hidden', hint: 'Not shown anywhere.' },
]
const APP_STATUS = NEW_STATUS.filter((o) => o.value !== 'draft')

function Preview({ form }) {
  const initials = (form.initials || makeInitialsFor(form.brand)).slice(0, 4)
  const logo = form.logoUrl
  return (
    <div className="rs-preview" aria-label="How the card looks">
      <div className="rs-badge" style={{ background: form.initBg || '#1E3A5F' }}>
        {logo ? <img src={logo} alt="" /> : initials}
      </div>
      <div style={{ minWidth: 0 }}>
        <div className="rs-pt">{form.brand || 'Partner name'}{form.verified ? <span className="rs-ticks">Verified</span> : null}</div>
        <div className="rs-sub">{[form.category, form.county].filter(Boolean).join(' · ') || 'Category and county'}</div>
        {form.tagline ? <div className="note" style={{ margin: '4px 0 0' }}>{form.tagline}</div> : null}
        {form.deal ? <div className="note" style={{ margin: '4px 0 0', fontWeight: 700, color: 'var(--ink)' }}>{form.deal}</div> : null}
      </div>
    </div>
  )
}

function PartnerEditor({ entry, takenIds, onDone, flash }) {
  const isNew = !entry
  const [form, setForm] = useState(() => (entry ? partnerFormFrom(entry) : emptyPartnerForm()))
  const [contact0, setContact0] = useState(null) // what the database holds now
  const [contactState, setContactState] = useState(isNew ? 'ready' : 'loading')
  const [busy, setBusy] = useState(false)
  const [errors, setErrors] = useState([])
  const set = (patch) => setForm((f) => ({ ...f, ...patch }))
  const setContact = (patch) => setForm((f) => ({ ...f, contact: { ...f.contact, ...patch } }))

  // Load the saved contact details once, so saving never wipes a value the team cannot see.
  useEffect(() => {
    if (isNew) return undefined
    let live = true
    loadContact(entry.id)
      .then((c) => { if (live) { setContact0(c); setForm((f) => ({ ...f, contact: c })); setContactState('ready') } })
      .catch(() => { if (live) setContactState('failed') })
    return () => { live = false }
  }, [isNew, entry])

  const id = isNew ? uniqueSlug(form.brand, takenIds) : entry.id

  const save = async () => {
    const errs = validatePartnerForm(form, { isNew })
    if (errs.length) { setErrors(errs); return }
    setBusy(true); setErrors([])
    try {
      const row = partnerRowFromForm(form, entry)
      if (isNew || partnerNeedsRow(row, entry)) await savePartnerRow(id, row, isNew)
      const c = form.contact
      const changed = isNew
        ? Object.values(c).some((v) => String(v || '').trim())
        : contactState === 'ready' && JSON.stringify(c) !== JSON.stringify(contact0)
      if (changed) await saveContact(id, c)
      flash?.(isNew ? 'Partner saved.' : 'Changes saved.')
      onDone(true)
    } catch (ex) {
      setErrors([ex.message || 'Could not save.'])
    } finally {
      setBusy(false)
    }
  }

  const pics = entry && entry.base ? entry.base.pictures : null

  return (
    <div className="rs-form">
      <h2 className="dtitle">{isNew ? 'Add a partner' : `Edit ${entry.name}`}</h2>
      {isNew ? <p className="note" style={{ margin: 0 }}>It appears in the iPhone, Android and web apps once it is Live or Coming soon. No app update is needed.</p> : null}
      {entry && entry.base ? <p className="note" style={{ margin: 0 }}>This partner is built into the app. What you change here replaces what the app shows. Anything you leave as it is stays as the app has it.</p> : null}
      <Preview form={form} />

      <div className="rs-grid" style={{ marginTop: 12 }}>
        <TextField label="Name" value={form.brand} onChange={(v) => set({ brand: v })} maxLength={80} />
        <SelectField label="Group" value={form.filterKey} onChange={(v) => set({ filterKey: v })} options={FILTER_KEYS} />
        <TextField label="What they do" value={form.category} onChange={(v) => set({ category: v })} maxLength={120} hint="For example Personal Training" />
        <TextField label="County" value={form.county} onChange={(v) => set({ county: v })} maxLength={40} hint="Leave empty if they work nationwide." />
      </div>
      <TextField label="Tagline" value={form.tagline} onChange={(v) => set({ tagline: v })} maxLength={200} />
      <TextField label="Offer line" value={form.deal} onChange={(v) => set({ deal: v })} maxLength={160} hint="The deal shown on the card, for example 10% off for members." />
      <TextArea label="Description" value={form.description} onChange={(v) => set({ description: v })} maxLength={2000} rows={5} />
      <TextField label="Credentials" value={form.credentials} onChange={(v) => set({ credentials: v })} maxLength={300} />
      <TextArea label="How to start" value={form.howToStart} onChange={(v) => set({ howToStart: v })} maxLength={500} rows={3} />
      <PriceRows rows={form.pricelist} onChange={(rows) => set({ pricelist: rows })} />

      <div className="rs-grid">
        <TextField label="Initials" value={form.initials} onChange={(v) => set({ initials: v.toUpperCase() })} maxLength={4} hint="Shown when there is no logo. Leave empty to fill it in from the name." />
        <div className="rs-field">
          <label className="rs-label" htmlFor="rs-initbg">Initials colour</label>
          <input id="rs-initbg" type="color" value={form.initBg || '#1E3A5F'} onChange={(e) => set({ initBg: e.target.value })} style={{ width: 64, height: 44, border: '1px solid var(--line)', borderRadius: 12, background: 'transparent' }} />
        </div>
      </div>

      <PictureField label="Logo" folder={`partners/${id || 'new'}`} value={form.logoUrl} onChange={(v) => set({ logoUrl: v })}
        appHas={pics && pics.logo ? 'The app already has a logo. Upload one only to replace it.' : ''} hint="JPG, PNG or WebP, up to 6 MB." />
      <PictureField label="Main picture" folder={`partners/${id || 'new'}`} value={form.heroUrl} onChange={(v) => set({ heroUrl: v })}
        appHas={pics && pics.hero ? 'The app already has a main picture. Upload one only to replace it.' : ''} />
      <PictureField label="Gallery" multiple folder={`partners/${id || 'new'}`} value={form.galleryUrls} onChange={(v) => set({ galleryUrls: v })}
        appHas={pics && pics.gallery ? `The app already has ${pics.gallery} gallery pictures. Pictures added here replace them.` : ''} />

      <h3 style={{ margin: '8px 0 4px' }}>Contact</h3>
      <p className="note" style={{ margin: '0 0 8px' }}>Members only see these after they tap Get in touch. They are kept private and are not part of the app.</p>
      {contactState === 'loading' ? <p className="note">Loading contact details...</p> : null}
      {contactState === 'failed' ? <p className="rs-err">Could not load the saved contact details, so they cannot be changed right now. Everything else can still be saved.</p> : null}
      {contactState === 'ready' ? (
        <div className="rs-grid">
          <TextField label="Email" type="email" value={form.contact.email} onChange={(v) => setContact({ email: v })} maxLength={200} autoComplete="off" />
          <TextField label="Phone" type="tel" value={form.contact.phone} onChange={(v) => setContact({ phone: v })} maxLength={40} />
          <TextField label="Instagram" value={form.contact.instagram} onChange={(v) => setContact({ instagram: v })} maxLength={60} hint="The handle, with or without @." />
          <TextField label="TikTok" value={form.contact.tiktok} onChange={(v) => setContact({ tiktok: v })} maxLength={60} />
          <TextField label="Website" value={form.contact.website} onChange={(v) => setContact({ website: v })} maxLength={200} hint="Starts with https://" />
        </div>
      ) : null}

      <CheckField label="Show the Verified tick" checked={form.verified} onChange={(v) => set({ verified: v })} />
      <StatusPills value={form.status} onChange={(v) => set({ status: v })} options={isNew || (entry.source === 'portal') ? NEW_STATUS : APP_STATUS} />

      {errors.length ? <div role="alert">{errors.map((m) => <div className="rs-err" key={m}>{m}</div>)}</div> : null}
      <div className="rs-actions">
        <button type="button" className="rs-primary" disabled={busy} onClick={save}>{busy ? 'Saving...' : 'Save'}</button>
        <button type="button" className="rs-ghost" style={{ marginTop: 0 }} disabled={busy} onClick={() => onDone(false)}>Cancel</button>
      </div>
      {isNew ? <p className="note" style={{ margin: '6px 0 0' }}>After saving, make a login for them in the Logins tab.</p> : null}
    </div>
  )
}

export default function PartnersPanel({ entries, takenIds, reload, flash }) {
  const [editing, setEditing] = useState(null) // null | { entry }
  const [busyKey, setBusyKey] = useState('')
  const [error, setError] = useState('')

  const done = (changed) => { setEditing(null); if (changed) reload() }

  const toggle = async (e) => {
    const hiding = e.status !== 'hidden'
    const ask = hiding
      ? `Hide ${e.name}? Members stop seeing it the next time their app refreshes the list.`
      : `Show ${e.name} again?`
    if (!window.confirm(ask)) return
    const key = `${e.kind}-${e.id}`
    setBusyKey(key); setError('')
    try {
      const next = hiding ? 'hidden' : (e.base ? e.base.status : 'live')
      await setPartnerStatus(e.id, e.name, next, !!e.row)
      flash?.(hiding ? 'Hidden.' : 'Shown.')
      reload()
    } catch (ex) {
      setError(ex.message)
    } finally {
      setBusyKey('')
    }
  }

  if (editing) return <PartnerEditor key={editing.entry ? editing.entry.id : 'new'} entry={editing.entry} takenIds={takenIds} onDone={done} flash={flash} />

  return (
    <>
      <div className="rs-bar" style={{ justifyContent: 'space-between' }}>
        <span className="note" style={{ margin: 0 }}>Lifestyle partners in the iPhone, Android and web apps.</span>
        <button type="button" className="rs-primary" onClick={() => setEditing({ entry: null })}>Add a partner</button>
      </div>
      {error ? <p className="rs-err" role="alert">{error}</p> : null}
      <EntryList entries={entries} statusLabels={PARTNER_STATUS} onEdit={(e) => setEditing({ entry: e })} onToggleHidden={toggle} busyKey={busyKey} noun="partner" />
    </>
  )
}
