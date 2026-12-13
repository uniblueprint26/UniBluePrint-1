import { useState } from 'react'
import EntryList from './EntryList'
import { CheckField, LinesField, PictureField, PriceRows, SelectField, StatusPills, TextArea, TextField } from './fields'
import { AVAILABILITY, COACH_FILTERS, COACH_STATUS, coachFormFrom, coachNeedsRow, coachRowFromForm, emptyCoachForm, uniqueSlug, validateCoachForm } from './rosterLib'
import { saveCoachRow, setCoachStatus } from './rosterApi'

const NEW_STATUS = [
  { value: 'draft', label: 'Draft', hint: 'Saved, but members cannot see it yet. Good for setting up a login first.' },
  { value: 'live', label: 'Live', hint: 'Members see the coach in Elevation.' },
  { value: 'hidden', label: 'Hidden', hint: 'Not shown anywhere.' },
]
const APP_STATUS = NEW_STATUS.filter((o) => o.value !== 'draft')

function Preview({ form }) {
  const photo = form.avatarUrl || form.heroUrl
  const initials = (form.name || '?').trim().split(/\s+/).slice(0, 2).map((w) => w[0]).join('').toUpperCase()
  return (
    <div className="rs-preview" aria-label="How the card looks">
      <div className="rs-badge" style={{ background: '#1E3A5F' }}>{photo ? <img src={photo} alt="" /> : initials}</div>
      <div style={{ minWidth: 0 }}>
        <div className="rs-pt">{form.name || 'Coach name'}{form.verified ? <span className="rs-ticks">Verified</span> : null}</div>
        <div className="rs-sub">{[form.category, form.location].filter(Boolean).join(' · ') || 'Category and location'}</div>
        {form.tagline ? <div className="note" style={{ margin: '4px 0 0' }}>{form.tagline}</div> : null}
        {form.fromPrice ? <div className="note" style={{ margin: '4px 0 0', fontWeight: 700, color: 'var(--ink)' }}>From {form.fromPrice}</div> : null}
      </div>
    </div>
  )
}

function CoachEditor({ entry, takenSlugs, onDone, flash }) {
  const isNew = !entry
  const [form, setForm] = useState(() => (entry ? coachFormFrom(entry) : emptyCoachForm()))
  const [busy, setBusy] = useState(false)
  const [errors, setErrors] = useState([])
  const set = (patch) => setForm((f) => ({ ...f, ...patch }))
  const folder = `coaches/${entry ? entry.id : 'new'}`
  const pics = entry && entry.base ? entry.base.pictures : null
  const filters = COACH_FILTERS.includes(form.filter) || !form.filter ? COACH_FILTERS : [...COACH_FILTERS, form.filter]

  const save = async () => {
    const errs = validateCoachForm(form)
    if (errs.length) { setErrors(errs); return }
    setBusy(true); setErrors([])
    try {
      if (isNew) {
        const slug = uniqueSlug(form.name, takenSlugs, 60)
        await saveCoachRow(null, coachRowFromForm(form, null, slug), true)
      } else {
        const row = coachRowFromForm(form, entry, entry.slug)
        if (coachNeedsRow(row, entry)) await saveCoachRow(entry.id, row, false)
      }
      flash?.(isNew ? 'Coach saved.' : 'Changes saved.')
      onDone(true)
    } catch (ex) {
      setErrors([ex.message || 'Could not save.'])
    } finally {
      setBusy(false)
    }
  }

  return (
    <div className="rs-form">
      <h2 className="dtitle">{isNew ? 'Add a coach' : `Edit ${entry.name}`}</h2>
      {isNew ? <p className="note" style={{ margin: 0 }}>The coach appears in Elevation in the iPhone, Android and web apps once they are Live. No app update is needed.</p> : null}
      {entry && entry.base ? <p className="note" style={{ margin: 0 }}>This coach is built into the app. What you change here replaces what the app shows. Anything you leave as it is stays as the app has it.</p> : null}
      <p className="rs-warn" style={{ margin: '4px 0' }}>
        Prices set here are shown to members, but nothing is charged online for a coach edited here. Members send an enquiry and the coach arranges payment.
      </p>
      <Preview form={form} />

      <div className="rs-grid" style={{ marginTop: 12 }}>
        <TextField label="Name" value={form.name} onChange={(v) => set({ name: v })} maxLength={80} />
        <TextField label="What they coach" value={form.category} onChange={(v) => set({ category: v })} maxLength={120} hint="For example Personal Training" />
        <SelectField label="Group" value={form.filter || ''} onChange={(v) => set({ filter: v })} options={filters.map((f) => ({ value: f, label: f }))} />
        <SelectField label="Availability" value={form.availability} onChange={(v) => set({ availability: v })} options={AVAILABILITY} />
        <TextField label="Location" value={form.location} onChange={(v) => set({ location: v })} maxLength={80} hint="For example Dublin or Online" />
        <TextField label="From price" value={form.fromPrice} onChange={(v) => set({ fromPrice: v })} maxLength={60} hint="For example €40 per session" />
      </div>
      <TextField label="Tagline" value={form.tagline} onChange={(v) => set({ tagline: v })} maxLength={200} />
      <TextArea label="Bio" value={form.bio} onChange={(v) => set({ bio: v })} maxLength={3000} rows={6} />
      <LinesField label="Services" value={form.services} onChange={(v) => set({ services: v })} hint="One service on each line." rows={4} />
      <LinesField label="Chips" value={form.chips} onChange={(v) => set({ chips: v })} hint="Up to 3 short words shown on the card. One on each line." rows={3} />
      <PriceRows rows={form.pricelist} onChange={(rows) => set({ pricelist: rows })} />

      <PictureField label="Main picture" folder={folder} value={form.heroUrl} onChange={(v) => set({ heroUrl: v })}
        appHas={pics && pics.hero ? 'The app already has a main picture. Upload one only to replace it.' : ''} hint="JPG, PNG or WebP, up to 6 MB." />
      <PictureField label="Round photo" folder={folder} value={form.avatarUrl} onChange={(v) => set({ avatarUrl: v })}
        appHas={pics && pics.avatar ? 'The app already has a round photo. Upload one only to replace it.' : ''} />
      <PictureField label="Gallery" multiple folder={folder} value={form.galleryUrls} onChange={(v) => set({ galleryUrls: v })}
        appHas={pics && pics.gallery ? `The app already has ${pics.gallery} gallery pictures. Pictures added here replace them.` : ''} />

      <CheckField label="Show the Verified tick" checked={form.verified} onChange={(v) => set({ verified: v })} />
      <StatusPills value={form.status} onChange={(v) => set({ status: v })} options={isNew || entry.source === 'portal' ? NEW_STATUS : APP_STATUS} />

      {errors.length ? <div role="alert">{errors.map((m) => <div className="rs-err" key={m}>{m}</div>)}</div> : null}
      <div className="rs-actions">
        <button type="button" className="rs-primary" disabled={busy} onClick={save}>{busy ? 'Saving...' : 'Save'}</button>
        <button type="button" className="rs-ghost" style={{ marginTop: 0 }} disabled={busy} onClick={() => onDone(false)}>Cancel</button>
      </div>
      {isNew ? <p className="note" style={{ margin: '6px 0 0' }}>After saving, make a login for them in the Logins tab.</p> : null}
    </div>
  )
}

export default function CoachesPanel({ entries, takenSlugs, reload, flash }) {
  const [editing, setEditing] = useState(null)
  const [busyKey, setBusyKey] = useState('')
  const [error, setError] = useState('')

  const done = (changed) => { setEditing(null); if (changed) reload() }

  const toggle = async (e) => {
    const hiding = e.status !== 'hidden'
    const ask = hiding
      ? `Hide ${e.name}? Members stop seeing them the next time their app refreshes the list.`
      : `Show ${e.name} again?`
    if (!window.confirm(ask)) return
    const key = `${e.kind}-${e.id}`
    setBusyKey(key); setError('')
    try {
      await setCoachStatus(e.id, e.name, e.slug, hiding ? 'hidden' : 'live', !!e.row)
      flash?.(hiding ? 'Hidden.' : 'Shown.')
      reload()
    } catch (ex) {
      setError(ex.message)
    } finally {
      setBusyKey('')
    }
  }

  if (editing) return <CoachEditor key={editing.entry ? editing.entry.id : 'new'} entry={editing.entry} takenSlugs={takenSlugs} onDone={done} flash={flash} />

  return (
    <>
      <div className="rs-bar" style={{ justifyContent: 'space-between' }}>
        <span className="note" style={{ margin: 0 }}>Elevation coaches in the iPhone, Android and web apps.</span>
        <button type="button" className="rs-primary" onClick={() => setEditing({ entry: null })}>Add a coach</button>
      </div>
      {error ? <p className="rs-err" role="alert">{error}</p> : null}
      <EntryList entries={entries} statusLabels={COACH_STATUS} onEdit={(e) => setEditing({ entry: e })} onToggleHidden={toggle} busyKey={busyKey} noun="coach" />
    </>
  )
}
