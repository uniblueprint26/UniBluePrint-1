import { useEffect, useState } from 'react'
import { TextField, TextArea } from '../roster/fields'
import CoverDesigner from './CoverDesigner'
import BlocksEditor from './BlocksEditor'
import { standardInfo, STANDARD_CONTENT_FIELDS } from '../../../../app/src/lib/weekly/standard.js'
import { PAGE_KINDS } from '../../../../app/src/lib/weekly/layout.js'
import { pageKindLabel } from './editorState'

// The form for one page. Cover and blocks pages get their own designers. Standard pages are drawn
// from live data, so their form is the contents label and, for pages that use the editorial rows
// (campus events, money moves and so on), those rows. Wrapped pages are edited as JSON. Every page
// also has an Advanced JSON switch for anything the forms do not cover.

const CONTENT_KEYS = {
  'campus-events-1': ['campus_events'], 'campus-events-2': ['campus_events'], 'off-campus': ['campus_events'],
  'student-spotlight-grid': ['student_spotlight'], 'student-spotlight-featured': ['student_spotlight'],
  'campus-guide': ['campus_guide'], team: ['team'], 'money-moves': ['money_moves'], 'coach-board': ['coach_board'],
  'ubp-board-week-ahead': ['ubp_board', 'week_ahead'], 'blueprint-feature': ['blueprint_feature'], 'founders-note': ['founders_note'],
}

function ContentForm({ keys, content, onContentChange }) {
  return keys.map((k) => {
    const spec = STANDARD_CONTENT_FIELDS[k]
    if (!spec) return null
    const row = content && typeof content[k] === 'object' && content[k] ? content[k] : {}
    return (
      <div className="rs-box" key={k} style={{ marginBottom: 10 }}>
        <div className="rs-label">{spec.label}</div>
        <div className="rs-hint">This text is shared by every page that uses it. It saves with the issue.</div>
        {spec.fields.map((fl) => {
          if (fl.type === 'lines') {
            const lines = Array.isArray(row[fl.key]) ? row[fl.key] : typeof row[fl.key] === 'string' ? row[fl.key].split('\n') : []
            return <TextArea key={fl.key} label={fl.label} rows={6} hint={fl.hint} value={lines.join('\n')} onChange={(v) => onContentChange(k, { ...row, [fl.key]: v.split('\n') })} />
          }
          if (fl.type === 'textarea') return <TextArea key={fl.key} label={fl.label} rows={5} hint={fl.hint} value={row[fl.key] || ''} onChange={(v) => onContentChange(k, { ...row, [fl.key]: v })} />
          return <TextField key={fl.key} label={fl.label} hint={fl.hint} value={row[fl.key] || ''} onChange={(v) => onContentChange(k, { ...row, [fl.key]: v })} />
        })}
      </div>
    )
  })
}

function AdvancedJson({ page, onChange }) {
  const raw = () => { const { id: _id, ...rest } = page; void _id; return JSON.stringify(rest, null, 2) }
  const [text, setText] = useState(raw)
  const [error, setError] = useState('')
  useEffect(() => { setText(raw()); setError('') }, [page.id]) // eslint-disable-line react-hooks/exhaustive-deps
  const apply = () => {
    let parsed
    try { parsed = JSON.parse(text) } catch (e) { setError(`That is not valid JSON: ${e.message}`); return }
    if (!parsed || typeof parsed !== 'object' || Array.isArray(parsed)) { setError('The page must be a JSON object.'); return }
    if (!PAGE_KINDS.includes(String(parsed.kind || '').toLowerCase())) { setError(`The kind must be one of: ${PAGE_KINDS.join(', ')}.`); return }
    setError('')
    onChange({ ...parsed, id: page.id })
  }
  return (
    <div className="rs-box">
      <div className="rs-hint">For anything the forms do not cover. Changes only apply when you press Apply. A page with a kind the app does not know is skipped by the app.</div>
      <textarea className="in wk-json" rows={14} spellCheck={false} aria-label="Page JSON" value={text} onChange={(e) => setText(e.target.value)} />
      {error ? <div className="rs-err" role="alert">{error}</div> : null}
      <div className="rs-actions"><button type="button" className="rs-ghost" onClick={apply}>Apply</button><button type="button" className="rs-x" onClick={() => { setText(raw()); setError('') }}>Reset</button></div>
    </div>
  )
}

export default function PageEditor({ page, content, onChange, onContentChange, issueAccent }) {
  const [advanced, setAdvanced] = useState(false)
  const pageId = page ? page.id : ''
  useEffect(() => { setAdvanced(false) }, [pageId])
  if (!page) return <p className="note">Choose a page on the left, or add one.</p>

  let body = null
  if (page.kind === 'cover') body = <CoverDesigner page={page} onChange={onChange} issueAccent={issueAccent} />
  else if (page.kind === 'blocks') body = <BlocksEditor page={page} onChange={onChange} />
  else if (page.kind === 'standard') {
    const info = standardInfo(page.key)
    const keys = CONTENT_KEYS[page.key]
    body = (
      <div className="rs-form">
        <p className="note" style={{ margin: 0 }}>{info ? info.note : ''} The app draws this page itself. {keys ? 'Its words come from the form below.' : 'It has nothing to fill in here.'}</p>
        {page.key !== 'contents' && page.key !== 'closing' ? (
          <TextField label="Contents label" value={typeof page.toc === 'string' ? page.toc : ''} maxLength={40}
            hint={info && info.toc ? `Leave empty to use "${info.toc}".` : 'Shows in the contents page. Leave empty to leave this page out of it.'} onChange={(v) => onChange({ ...page, toc: v || undefined })} />
        ) : null}
        {keys ? <ContentForm keys={keys} content={content} onContentChange={onContentChange} /> : null}
      </div>
    )
  } else {
    body = <p className="note" style={{ margin: 0 }}>This is a Wrapped page ({page.kind}). Edit it as JSON below. The shape for each kind is in docs/release/weekly-issue-1/wrapped-schema.md.</p>
  }

  const showJson = advanced || (page.kind !== 'cover' && page.kind !== 'blocks' && page.kind !== 'standard')
  return (
    <div>
      <h3 className="wk-h3">{pageKindLabel(page)}</h3>
      {body}
      <div className="rs-actions" style={{ marginTop: 12 }}>
        {page.kind === 'cover' || page.kind === 'blocks' || page.kind === 'standard' ? (
          <button type="button" className="rs-x" aria-expanded={advanced} onClick={() => setAdvanced(!advanced)}>{advanced ? 'Hide advanced JSON' : 'Advanced JSON'}</button>
        ) : null}
      </div>
      {showJson ? <AdvancedJson page={page} onChange={onChange} /> : null}
    </div>
  )
}
