import { useCallback, useEffect, useMemo, useState } from 'react'
import { Empty } from '../ui'
import { TextField, SelectField } from '../roster/fields'
import { StatusPill } from './Panels'
import * as api from './weeklyApi'
import { TEMPLATES, instantiateTemplate } from '../../../../app/src/lib/weekly/templates.js'
import { nextMonday } from './editorState'
import { formatDublin } from '../../../../app/src/lib/weekly/publish.js'

// The list of issues, with a Draft, Scheduled or Live label on each, and the form to start a new one
// from a template. The built in templates come from the shared code, so they are always here. Templates
// the team saved come from the database.

export default function IssueList({ onOpen, flash }) {
  const [issues, setIssues] = useState(null)
  const [saved, setSaved] = useState([])
  const [error, setError] = useState('')
  const [creating, setCreating] = useState(false)
  const [busy, setBusy] = useState(false)
  const [slug, setSlug] = useState('weekly-standard')
  const [weekOf, setWeekOf] = useState(nextMonday())
  const [theme, setTheme] = useState('')

  const load = useCallback(async () => {
    try { setIssues(await api.listIssues()); setError('') } catch (e) { setError(e.message); setIssues([]) }
    try { setSaved((await api.listTemplates()).filter((t) => !t.built_in)) } catch { setSaved([]) }
  }, [])
  useEffect(() => { load() }, [load])

  const templates = useMemo(() => [
    ...TEMPLATES.map((t) => ({ slug: t.slug, name: t.name, description: t.description, source: t })),
    ...saved.map((t) => ({ slug: `saved:${t.id}`, name: `${t.name} (saved)`, description: t.description, source: t, id: t.id })),
  ], [saved])
  const chosen = templates.find((t) => t.slug === slug) || templates[0]

  const create = async () => {
    setBusy(true)
    try {
      const layout = instantiateTemplate(chosen.source)
      const id = await api.createIssue({ weekOf, theme: theme.trim(), layout })
      flash('Draft created')
      onOpen(id)
    } catch (e) { flash(e.message) } finally { setBusy(false) }
  }

  const removeDraft = async (issue) => {
    if (!window.confirm(`Delete the draft of issue ${issue.issue_number}? This cannot be undone.`)) return
    try { await api.deleteIssue(issue.id); flash('Deleted'); load() } catch (e) { flash(e.message) }
  }
  const removeTemplate = async () => {
    if (!chosen || !chosen.id || !window.confirm(`Delete the template "${chosen.name}"?`)) return
    try { await api.deleteTemplate(chosen.id); setSlug('weekly-standard'); load() } catch (e) { flash(e.message) }
  }

  return (
    <div>
      <div className="rs-actions" style={{ marginTop: 0 }}>
        <button type="button" className="rs-primary" onClick={() => setCreating(!creating)} aria-expanded={creating}>New issue</button>
      </div>
      {creating ? (
        <div className="rs-box" style={{ margin: '8px 0 12px' }}>
          <SelectField label="Start from" value={chosen ? chosen.slug : ''} options={templates.map((t) => ({ value: t.slug, label: t.name }))} onChange={setSlug} hint={chosen ? chosen.description : ''} />
          <div className="rs-grid">
            <TextField label="Week of" type="date" value={weekOf} onChange={setWeekOf} />
            <TextField label="Theme or headline" value={theme} maxLength={160} onChange={setTheme} hint="You can change this later." />
          </div>
          <div className="rs-actions">
            <button type="button" className="rs-primary" disabled={busy || !weekOf} onClick={create}>{busy ? 'Creating...' : 'Create draft'}</button>
            {chosen && chosen.id ? <button type="button" className="rs-x" onClick={removeTemplate}>Delete this template</button> : null}
            <button type="button" className="rs-x" onClick={() => setCreating(false)}>Cancel</button>
          </div>
        </div>
      ) : null}
      {error ? <p className="rs-err" role="alert">{error}</p> : null}
      {issues === null ? <Empty>Loading...</Empty> : null}
      {issues && issues.length === 0 && !error ? <Empty>No issues yet. Start one above.</Empty> : null}
      {(issues || []).map((i) => (
        <div className="rs-row" key={i.id}>
          <button type="button" className="rs-main wk-issue" style={{ background: 'transparent', border: 0, textAlign: 'left', padding: 0, minHeight: 44 }} onClick={() => onOpen(i.id)}>
            <div className="rs-name">Issue {i.issue_number}{i.theme ? `: ${i.theme}` : ''}</div>
            <div className="rs-sub">
              Week of {i.week_of}
              {i.publish_at && i.published && Date.parse(i.publish_at) > Date.now() ? ` · goes live ${formatDublin(i.publish_at)} Dublin time` : ''}
              {i.reading_minutes ? ` · ${i.reading_minutes} min read` : ''}
            </div>
          </button>
          <div className="rs-side">
            <StatusPill issue={i} />
            <button type="button" className="rs-ghost" style={{ marginTop: 0 }} onClick={() => onOpen(i.id)}>Open</button>
            {!i.published ? <button type="button" className="rs-x" onClick={() => removeDraft(i)}>Delete</button> : null}
          </div>
        </div>
      ))}
    </div>
  )
}
