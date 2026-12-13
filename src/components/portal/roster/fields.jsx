import { useId, useRef, useState } from 'react'
import { uploadPicture } from './rosterApi'

// Small form pieces shared by the Partners and Coaches editors. Plain labels, 44px targets.

export function Field({ label, hint, children, htmlFor }) {
  return (
    <div className="rs-field">
      <label className="rs-label" htmlFor={htmlFor}>{label}</label>
      {children}
      {hint ? <div className="rs-hint">{hint}</div> : null}
    </div>
  )
}

export function TextField({ label, value, onChange, hint, placeholder, type = 'text', maxLength, autoComplete = 'off' }) {
  const id = useId()
  return (
    <Field label={label} hint={hint} htmlFor={id}>
      <input id={id} className="in" type={type} value={value} placeholder={placeholder} maxLength={maxLength} autoComplete={autoComplete}
        onChange={(e) => onChange(e.target.value)} />
    </Field>
  )
}

export function TextArea({ label, value, onChange, hint, rows = 4, maxLength, placeholder }) {
  const id = useId()
  return (
    <Field label={label} hint={hint} htmlFor={id}>
      <textarea id={id} className="in" rows={rows} value={value} maxLength={maxLength} placeholder={placeholder} onChange={(e) => onChange(e.target.value)} />
    </Field>
  )
}

export function SelectField({ label, value, onChange, options, hint }) {
  const id = useId()
  return (
    <Field label={label} hint={hint} htmlFor={id}>
      <select id={id} className="in rs-select" value={value} onChange={(e) => onChange(e.target.value)}>
        {options.map((o) => <option key={o.value} value={o.value}>{o.label}</option>)}
      </select>
    </Field>
  )
}

export function CheckField({ label, checked, onChange, hint }) {
  const id = useId()
  return (
    <div className="rs-field">
      <label className="rs-check" htmlFor={id}>
        <input id={id} type="checkbox" checked={checked} onChange={(e) => onChange(e.target.checked)} />
        <span>{label}</span>
      </label>
      {hint ? <div className="rs-hint">{hint}</div> : null}
    </div>
  )
}

// One line per item. Used for services and chips.
export function LinesField({ label, value, onChange, hint, rows = 3 }) {
  return (
    <TextArea label={label} hint={hint} rows={rows} value={(value || []).join('\n')}
      onChange={(v) => onChange(v.split('\n'))} />
  )
}

// Price list: a label and a price on each row.
export function PriceRows({ rows, onChange }) {
  const set = (i, key, v) => onChange(rows.map((r, j) => (j === i ? { ...r, [key]: v } : r)))
  return (
    <div className="rs-field">
      <div className="rs-label">Price list</div>
      {rows.length === 0 ? <div className="rs-hint">No prices yet. Add the main ones.</div> : null}
      {rows.map((r, i) => (
        <div className="rs-price" key={i}>
          <input className="in" aria-label={`Price ${i + 1} name`} placeholder="Name, for example 1 to 1 session" value={r.label} maxLength={80}
            onChange={(e) => set(i, 'label', e.target.value)} />
          <input className="in" aria-label={`Price ${i + 1} amount`} placeholder="Price, for example €40" value={r.price} maxLength={80}
            onChange={(e) => set(i, 'price', e.target.value)} />
          <button type="button" className="rs-x" aria-label={`Remove price ${i + 1}`} onClick={() => onChange(rows.filter((_, j) => j !== i))}>Remove</button>
        </div>
      ))}
      {rows.length < 12 ? (
        <button type="button" className="rs-ghost" onClick={() => onChange([...rows, { label: '', price: '' }])}>Add a price</button>
      ) : null}
    </div>
  )
}

// One picture, or several (gallery). Uploads to the roster-media bucket straight away and keeps the link.
export function PictureField({ label, hint, folder, value, onChange, multiple = false, appHas }) {
  const input = useRef(null)
  const [busy, setBusy] = useState(false)
  const [err, setErr] = useState('')
  const urls = multiple ? value : value ? [value] : []

  const pick = async (e) => {
    const files = Array.from(e.target.files || [])
    e.target.value = ''
    if (!files.length) return
    setBusy(true); setErr('')
    try {
      const added = []
      for (const f of multiple ? files : files.slice(0, 1)) added.push(await uploadPicture(folder, f))
      onChange(multiple ? [...value, ...added].slice(0, 12) : added[0])
    } catch (ex) {
      setErr(ex.message || 'Could not upload that picture.')
    } finally {
      setBusy(false)
    }
  }
  const remove = (u) => onChange(multiple ? value.filter((x) => x !== u) : '')

  return (
    <div className="rs-field">
      <div className="rs-label">{label}</div>
      {urls.length ? (
        <div className="rs-pics">
          {urls.map((u) => (
            <div className="rs-pic" key={u}>
              <img src={u} alt="" loading="lazy" />
              <button type="button" className="rs-x" onClick={() => remove(u)}>Remove</button>
            </div>
          ))}
        </div>
      ) : null}
      <input ref={input} type="file" accept="image/jpeg,image/png,image/webp" multiple={multiple} onChange={pick} hidden />
      <button type="button" className="rs-ghost" disabled={busy} onClick={() => input.current && input.current.click()}>
        {busy ? 'Uploading...' : urls.length ? (multiple ? 'Add more pictures' : 'Replace picture') : (multiple ? 'Add pictures' : 'Add a picture')}
      </button>
      {appHas ? <div className="rs-hint">{appHas}</div> : null}
      {hint ? <div className="rs-hint">{hint}</div> : null}
      {err ? <div className="rs-err" role="alert">{err}</div> : null}
    </div>
  )
}

export function StatusPills({ value, onChange, options }) {
  return (
    <div className="rs-field">
      <div className="rs-label">Status</div>
      <div className="chips" role="radiogroup" aria-label="Status">
        {options.map((o) => (
          <button key={o.value} type="button" role="radio" aria-checked={value === o.value} className={`chip${value === o.value ? ' on' : ''}`}
            onClick={() => onChange(o.value)}>{o.label}</button>
        ))}
      </div>
      {options.find((o) => o.value === value)?.hint ? <div className="rs-hint">{options.find((o) => o.value === value).hint}</div> : null}
    </div>
  )
}
