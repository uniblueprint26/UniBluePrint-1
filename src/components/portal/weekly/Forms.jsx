import { useContext, useId, useRef, useState } from 'react'
import { EditorCtx } from './editorContext'
import { TextField, TextArea, SelectField, CheckField } from '../roster/fields'
import { uploadPicture } from './weeklyApi'
import { focusFromClick } from './editorState'
import { dublinLocalToIso, isoToDublinLocal } from '../../../../app/src/lib/weekly/publish.js'

// Form pieces for the Weekly Blueprint editor. Every block form is built from the field list in
// app/src/lib/weekly/blocks.js (BLOCK_SPECS), so a new block type gets a form with no new code here.

const MAX_FOCUS_W = 220

// ── One photo ───────────────────────────────────────────────────────────────

export function PhotoField({ label, value, onChange, hint, compact }) {
  const { issueId, flash } = useContext(EditorCtx)
  const input = useRef(null)
  const [busy, setBusy] = useState(false)
  const [err, setErr] = useState('')
  const photo = value && typeof value === 'object' ? value : null
  const focus = (photo && photo.focus) || { x: 50, y: 50 }

  const pick = async (e) => {
    const file = (e.target.files || [])[0]
    e.target.value = ''
    if (!file) return
    setBusy(true); setErr('')
    try {
      const url = await uploadPicture(issueId, file)
      onChange({ url, alt: photo ? photo.alt || '' : '', credit: photo ? photo.credit || '' : '', focus: photo && photo.focus ? photo.focus : { x: 50, y: 50 } })
      if (flash) flash('Picture added')
    } catch (ex) {
      setErr(ex.message || 'Could not upload that picture.')
    } finally { setBusy(false) }
  }
  const set = (patch) => onChange({ ...(photo || { url: '' }), ...patch })
  const click = (e) => {
    const r = e.currentTarget.getBoundingClientRect()
    set({ focus: focusFromClick(e.clientX - r.left, e.clientY - r.top, r.width, r.height) })
  }

  return (
    <div className="rs-field wk-photo">
      <div className="rs-label">{label}</div>
      {photo && photo.url ? (
        <div className="wk-focus" style={{ maxWidth: compact ? 140 : MAX_FOCUS_W }}>
          <button type="button" className="wk-focus-box" onClick={click} aria-label="Click the picture to choose the part that stays in view">
            <img src={photo.url} alt="" style={{ objectPosition: `${focus.x}% ${focus.y}%` }} />
            <span className="wk-cross" style={{ left: `${focus.x}%`, top: `${focus.y}%` }} aria-hidden="true" />
          </button>
          <div className="rs-hint">Click the picture to choose the part that stays in view.</div>
        </div>
      ) : null}
      <input ref={input} type="file" accept="image/jpeg,image/png,image/webp" onChange={pick} hidden />
      <div className="rs-actions" style={{ marginTop: 4 }}>
        <button type="button" className="rs-ghost" disabled={busy || !issueId} onClick={() => input.current && input.current.click()}>
          {busy ? 'Uploading...' : photo && photo.url ? 'Replace picture' : 'Add a picture'}
        </button>
        {photo && photo.url ? <button type="button" className="rs-x" onClick={() => onChange(null)}>Remove</button> : null}
      </div>
      {photo && photo.url ? (
        <>
          <TextField label="Alt text" value={photo.alt || ''} maxLength={160} hint="Say what is in the picture, in a few words. Screen readers read this." onChange={(v) => set({ alt: v })} />
          <TextField label="Credit" value={photo.credit || ''} maxLength={120} hint="Who took it or where it is from." onChange={(v) => set({ credit: v })} />
        </>
      ) : null}
      <TextField label="Or paste a picture address" value={photo ? photo.url || '' : ''} type="url" placeholder="https://" hint="Starts with https://" onChange={(v) => (v ? set({ url: v }) : onChange(null))} />
      {hint ? <div className="rs-hint">{hint}</div> : null}
      {err ? <div className="rs-err" role="alert">{err}</div> : null}
    </div>
  )
}

export function PhotoListField({ label, value, onChange, max = 12, hint }) {
  const list = Array.isArray(value) ? value : []
  const set = (i, v) => onChange(list.map((p, j) => (j === i ? v : p)).filter(Boolean))
  return (
    <div className="rs-field">
      <div className="rs-label">{label}</div>
      {list.map((p, i) => (
        <div className="rs-box" key={i} style={{ marginBottom: 8 }}>
          <PhotoField label={`Photo ${i + 1}`} value={p} onChange={(v) => set(i, v)} compact />
          <div className="rs-actions">
            <button type="button" className="rs-x" disabled={i === 0} onClick={() => { const n = list.slice(); [n[i - 1], n[i]] = [n[i], n[i - 1]]; onChange(n) }}>Move up</button>
            <button type="button" className="rs-x" disabled={i === list.length - 1} onClick={() => { const n = list.slice(); [n[i + 1], n[i]] = [n[i], n[i + 1]]; onChange(n) }}>Move down</button>
          </div>
        </div>
      ))}
      {list.length < max ? <button type="button" className="rs-ghost" onClick={() => onChange([...list, { url: '', alt: '', credit: '', focus: { x: 50, y: 50 } }])}>Add a photo</button> : null}
      {hint ? <div className="rs-hint">{hint}</div> : null}
    </div>
  )
}

// ── Date and time in Dublin time ────────────────────────────────────────────

export function DateTimeField({ label, value, onChange, hint }) {
  const id = useId()
  return (
    <div className="rs-field">
      <label className="rs-label" htmlFor={id}>{label}</label>
      <input id={id} className="in" type="datetime-local" value={isoToDublinLocal(value)} onChange={(e) => onChange(e.target.value ? dublinLocalToIso(e.target.value) || '' : '')} />
      <div className="rs-hint">{hint || 'Dublin time.'}</div>
    </div>
  )
}

// ── Any field from a spec ───────────────────────────────────────────────────

export function SpecField({ spec, value, onChange }) {
  const label = spec.label
  switch (spec.kind) {
    case 'text': return <TextField label={label} value={value || ''} maxLength={spec.max} hint={spec.hint} onChange={onChange} />
    case 'body': return <TextArea label={label} value={value || ''} rows={spec.max && spec.max > 400 ? 8 : 4} maxLength={spec.max} hint={spec.hint || 'Add **bold** and *italic* with stars. A blank line starts a new paragraph.'} onChange={onChange} />
    case 'url':
    case 'image': return <TextField label={label} type="url" value={value || ''} placeholder="https://" hint={spec.hint || 'Starts with https://'} onChange={onChange} />
    case 'select': return <SelectField label={label} value={value || (spec.def !== undefined ? spec.def : spec.options[0])} hint={spec.hint} options={spec.options.map((o, i) => ({ value: o, label: (spec.labels && spec.labels[i]) || o }))} onChange={onChange} />
    case 'bool': return <CheckField label={label} checked={!!value} hint={spec.hint} onChange={onChange} />
    case 'number': return <TextField label={label} type="number" value={value ?? ''} hint={spec.hint} onChange={(v) => onChange(v === '' ? '' : Number(v))} />
    case 'datetime': return <DateTimeField label={label} value={value} hint={spec.hint} onChange={onChange} />
    case 'route': return <TextField label={label} value={value || ''} maxLength={40} hint={spec.hint || 'A screen name in the app. Leave empty if you use a web address.'} onChange={onChange} />
    case 'slug': return <TextField label={label} value={value || ''} maxLength={60} hint={spec.hint} onChange={(v) => onChange(v.toLowerCase())} />
    case 'strings': return <TextArea label={label} value={(Array.isArray(value) ? value : []).join('\n')} rows={4} hint={spec.hint || 'One per line.'} onChange={(v) => onChange(v.split('\n'))} />
    case 'items': return <ItemsField spec={spec} value={value} onChange={onChange} />
    case 'photo': return <PhotoField label={label} value={value} onChange={onChange} hint={spec.hint} />
    case 'photos': return <PhotoListField label={label} value={value} onChange={onChange} max={spec.max || 12} hint={spec.hint} />
    default: return null
  }
}

function ItemsField({ spec, value, onChange }) {
  const list = Array.isArray(value) ? value : []
  const blank = () => Object.fromEntries((spec.sub || []).map((s) => [s.key, '']))
  const set = (i, key, v) => onChange(list.map((it, j) => (j === i ? { ...it, [key]: v } : it)))
  return (
    <div className="rs-field">
      <div className="rs-label">{spec.label}</div>
      {list.map((it, i) => (
        <div className="rs-box" key={i} style={{ marginBottom: 8 }}>
          <div className="rs-sub">{spec.label} {i + 1}</div>
          {(spec.sub || []).map((s) => <SpecField key={s.key} spec={s} value={it[s.key]} onChange={(v) => set(i, s.key, v)} />)}
          <div className="rs-actions">
            <button type="button" className="rs-x" disabled={i === 0} onClick={() => { const n = list.slice(); [n[i - 1], n[i]] = [n[i], n[i - 1]]; onChange(n) }}>Move up</button>
            <button type="button" className="rs-x" disabled={i === list.length - 1} onClick={() => { const n = list.slice(); [n[i + 1], n[i]] = [n[i], n[i + 1]]; onChange(n) }}>Move down</button>
            <button type="button" className="rs-x" onClick={() => onChange(list.filter((_, j) => j !== i))}>Remove</button>
          </div>
        </div>
      ))}
      {list.length < (spec.max || 10) ? <button type="button" className="rs-ghost" onClick={() => onChange([...list, blank()])}>Add one</button> : null}
      {spec.hint ? <div className="rs-hint">{spec.hint}</div> : null}
    </div>
  )
}
