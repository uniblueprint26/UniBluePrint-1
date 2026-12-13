import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import { ArrowLeft } from 'lucide-react'
import * as api from './weeklyApi'
import { EditorCtx } from './editorContext'
import PageEditor from './PageEditor'
import { PagePreview } from './Preview'
import { ChecksPanel, PublishPanel, HistoryPanel, StatsPanel, StatusPill } from './Panels'
import {
  layoutFrom, addPage, removePage, movePage, duplicatePage, updatePage, pageKindLabel, pageTitle, saveExtras, nextMonday, duplicateLayout,
} from './editorState'
import { PAGE_PRESETS, templateFromLayout } from '../../../../app/src/lib/weekly/templates.js'
import { STANDARD_PAGES, cleanStandardContent, STANDARD_CONTENT_KEYS } from '../../../../app/src/lib/weekly/standard.js'
import { normaliseLayout, buildLayoutPages, estimateReadingMinutes } from '../../../../app/src/lib/weekly/layout.js'
import { validateLayout, problemCounts } from '../../../../app/src/lib/weekly/validate.js'

// The editor for one issue: page list on the left, the page's form in the middle, a phone preview on
// the right (light and dark), and panels for checks, publishing, history and reading numbers.
// Changes save by themselves a moment after you stop typing. See docs/release/weekly-issue-1/writer-guide.md.

const AUTOSAVE_MS = 1500
const PANELS = [
  { key: 'page', label: 'Page' },
  { key: 'checks', label: 'Checks' },
  { key: 'publish', label: 'Publish' },
  { key: 'history', label: 'History' },
  { key: 'numbers', label: 'Reading' },
]

export default function IssueEditor({ issueId, me, flash, onBack, onOpenIssue }) {
  const [loaded, setLoaded] = useState(null)
  const [error, setError] = useState('')
  const [issue, setIssue] = useState(null)
  const [layout, setLayoutState] = useState(null)
  const [content, setContentState] = useState({})
  const [selected, setSelected] = useState(0)
  const [panel, setPanel] = useState('page')
  const [mobile, setMobile] = useState('edit')
  const [mode, setMode] = useState('both')
  const [saveState, setSaveState] = useState('saved')
  const [saveError, setSaveError] = useState('')
  const [adding, setAdding] = useState(false)
  const [dragFrom, setDragFrom] = useState(-1)

  const latest = useRef({ layout: null, content: {} })
  const dirty = useRef({ layout: false, content: new Set() })
  const timer = useRef(null)
  const savedAt = useRef(null)
  const saving = useRef(null)
  const issueRef = useRef(null)

  useEffect(() => {
    let alive = true
    setLoaded(null)
    api.loadIssue(issueId).then((r) => {
      if (!alive) return
      const l = layoutFrom(r.content.layout)
      latest.current = { layout: l, content: r.content }
      dirty.current = { layout: false, content: new Set() }
      savedAt.current = r.layoutSavedAt
      issueRef.current = r.issue
      setIssue(r.issue); setLayoutState(l); setContentState(r.content); setSelected(0); setLoaded(true); setSaveState('saved')
    }).catch((e) => { if (alive) setError(e.message) })
    return () => { alive = false }
  }, [issueId])

  // ── Saving ────────────────────────────────────────────────────────────────
  const flush = useCallback(async (label) => {
    clearTimeout(timer.current)
    if (saving.current) { try { await saving.current } catch { /* reported below */ } }
    const d = dirty.current
    if (!d.layout && d.content.size === 0 && !label) return
    const wantLayout = d.layout || !!label
    const keys = [...d.content]
    d.layout = false
    d.content.clear()
    const snapshot = latest.current
    setSaveState('saving')
    const job = (async () => {
      try {
        if (wantLayout) {
          const extras = saveExtras(snapshot.layout)
          savedAt.current = await api.saveLayout(issueId, snapshot.layout, { label, readingMinutes: extras.readingMinutes, coverUrl: extras.coverUrl, expectedAt: savedAt.current })
        }
        for (const k of keys) await api.saveContentRow(issueId, k, snapshot.content[k])
        setSaveState('saved'); setSaveError('')
        // Changing an approved or ready issue takes it back to draft in the database, so read the row again.
        if (issueRef.current && issueRef.current.review_status !== 'draft' && !issueRef.current.published) {
          const row = await api.getIssue(issueId)
          issueRef.current = row; setIssue(row)
        }
        if (label) flash(`Saved: ${label}`)
      } catch (e) {
        if (wantLayout) d.layout = true
        keys.forEach((k) => d.content.add(k))
        setSaveState('error'); setSaveError(e.message || 'Could not save.')
        throw e
      }
    })()
    saving.current = job
    try { await job } finally { saving.current = null }
  }, [issueId, flash])

  const schedule = useCallback(() => {
    setSaveState('unsaved')
    clearTimeout(timer.current)
    timer.current = setTimeout(() => { flush().catch(() => {}) }, AUTOSAVE_MS)
  }, [flush])

  useEffect(() => () => clearTimeout(timer.current), [])
  useEffect(() => {
    const warn = (e) => { if (dirty.current.layout || dirty.current.content.size) { e.preventDefault(); e.returnValue = '' } }
    window.addEventListener('beforeunload', warn)
    return () => window.removeEventListener('beforeunload', warn)
  }, [])

  const change = useCallback((fn) => {
    const next = fn(latest.current.layout)
    if (next === latest.current.layout) return
    latest.current = { ...latest.current, layout: next }
    dirty.current.layout = true
    setLayoutState(next)
    schedule()
  }, [schedule])

  const changeContent = useCallback((key, value) => {
    latest.current = { ...latest.current, content: { ...latest.current.content, [key]: value } }
    dirty.current.content.add(key)
    setContentState(latest.current.content)
    schedule()
  }, [schedule])

  const leave = async () => {
    try { await flush() } catch {
      if (!window.confirm('Your last changes could not be saved. Leave anyway?')) return
    }
    onBack()
  }

  // ── Derived ───────────────────────────────────────────────────────────────
  const pages = layout ? layout.pages : []
  const page = pages[selected] || null
  const accent = layout ? layout.accent : '#1E3A5F'
  const stdContent = useMemo(() => cleanStandardContent(content), [content])
  const clean = useMemo(() => (layout ? normaliseLayout(layout) : null), [layout])
  const built = useMemo(() => (clean ? buildLayoutPages(clean, { content: stdContent }) : []), [clean, stdContent])
  const entries = useMemo(() => { const c = built.find((p) => p.type === 'contents'); return c ? c.entries : [] }, [built])
  const problems = useMemo(() => (layout ? validateLayout(layout, { content: stdContent }) : []), [layout, stdContent])
  const counts = problemCounts(problems)
  const minutes = useMemo(() => (clean ? estimateReadingMinutes(clean) : 0), [clean])
  const previewPage = clean && page ? clean.pages.find((p) => p.id === page.id) || null : null
  const previewIssue = issue ? { id: issue.id, issue_number: issue.issue_number } : null

  useEffect(() => { if (layout && selected > layout.pages.length - 1) setSelected(Math.max(0, layout.pages.length - 1)) }, [layout, selected])

  // ── Actions ───────────────────────────────────────────────────────────────
  const doAdd = (page0, at) => { change((l) => addPage(l, page0, at)); setSelected(at); setAdding(false); setPanel('page'); setMobile('edit') }
  const doMove = (from, to) => { change((l) => movePage(l, from, to)); setSelected(to) }
  const doDuplicate = (i) => { change((l) => duplicatePage(l, i)); setSelected(i + 1) }
  const doDelete = (i) => { if (window.confirm(`Delete page ${i + 1}? You can bring it back from History.`)) change((l) => removePage(l, i)) }

  const saveVersion = async () => {
    const name = window.prompt('Name this version, for example "Before the founder note"')
    if (!name) return
    try { await flush(name.slice(0, 80)) } catch (e) { flash(e.message) }
  }
  const saveTemplate = async () => {
    const name = window.prompt('Name for the template, for example "Monthly special"')
    if (!name) return
    try { await api.saveTemplate({ name: name.slice(0, 80), description: `Saved from issue ${issue.issue_number}`, json: templateFromLayout(latest.current.layout) }); flash('Template saved') } catch (e) { flash(e.message) }
  }
  const duplicateIssue = async () => {
    if (!window.confirm(`Make a new draft issue from issue ${issue.issue_number}? Its pages and words are copied.`)) return
    try {
      await flush()
      const id = await api.createIssue({ weekOf: nextMonday(), theme: issue.theme || '', layout: duplicateLayout(latest.current.layout) })
      for (const k of [...STANDARD_CONTENT_KEYS, 'wrapped']) { if (latest.current.content[k]) await api.saveContentRow(id, k, latest.current.content[k]) }
      flash('Draft created')
      onOpenIssue(id)
    } catch (e) { flash(e.message) }
  }

  if (error) return <div><button type="button" className="rs-ghost" onClick={onBack}>Back to issues</button><p className="rs-err" role="alert">{error}</p></div>
  if (!loaded || !issue || !layout) return <p className="note">Opening the issue...</p>

  const stateText = { saved: 'All changes saved', saving: 'Saving...', unsaved: 'Unsaved changes', error: 'Not saved' }[saveState]
  const modes = [['both', 'Both'], ['light', 'Light'], ['dark', 'Dark']]

  return (
    <EditorCtx.Provider value={{ issueId, flash }}>
      <div className="wk-editor">
        <div className="wk-top">
          <button type="button" className="rs-ghost" style={{ marginTop: 0 }} onClick={leave}><ArrowLeft size={16} aria-hidden="true" /> Issues</button>
          <div className="wk-title">
            <b>Issue {issue.issue_number}</b>
            <span className="sub">{issue.theme || 'No theme yet'} · {minutes ? `${minutes} min read` : 'no reading time yet'}</span>
          </div>
          <StatusPill issue={issue} />
          <span className={`wk-save ${saveState}`} role="status" aria-live="polite">{stateText}</span>
          <div className="wk-top-actions">
            <button type="button" className="rs-ghost" style={{ marginTop: 0 }} onClick={() => flush().catch(() => {})} disabled={saveState === 'saved' || saveState === 'saving'}>Save now</button>
            <button type="button" className="rs-ghost" style={{ marginTop: 0 }} onClick={saveVersion}>Save a version</button>
            <button type="button" className="rs-ghost" style={{ marginTop: 0 }} onClick={saveTemplate}>Save as template</button>
            <button type="button" className="rs-ghost" style={{ marginTop: 0 }} onClick={duplicateIssue}>Duplicate issue</button>
          </div>
        </div>
        {saveError ? <p className="rs-err" role="alert">{saveError}</p> : null}

        <div className="wk-mobile-tabs" role="tablist" aria-label="Editor sections">
          {[['pages', 'Pages'], ['edit', 'Edit'], ['preview', 'Preview']].map(([k, l]) => (
            <button key={k} type="button" role="tab" aria-selected={mobile === k} onClick={() => setMobile(k)}>{l}</button>
          ))}
        </div>

        <div className={`wk-grid show-${mobile}`}>
          {/* Page list */}
          <section className="wk-col wk-pages" aria-label="Pages">
            <div className="wk-col-head"><h3>Pages ({pages.length})</h3><button type="button" className="rs-primary" onClick={() => setAdding(!adding)} aria-expanded={adding}>Add a page</button></div>
            {adding ? <AddPage layout={layout} onAdd={(p) => doAdd(p, Math.min(pages.length, selected + 1))} onClose={() => setAdding(false)} /> : null}
            <ol className="wk-pagelist">
              {pages.map((p, i) => {
                const errs = problems.filter((x) => x.pageIndex === i && x.level === 'error').length
                const warns = problems.filter((x) => x.pageIndex === i && x.level === 'warn').length
                return (
                  <li key={p.id} className={`${i === selected ? 'on' : ''}${dragFrom === i ? ' drag' : ''}`}
                    draggable onDragStart={() => setDragFrom(i)} onDragEnd={() => setDragFrom(-1)}
                    onDragOver={(e) => e.preventDefault()} onDrop={() => { if (dragFrom >= 0) doMove(dragFrom, i); setDragFrom(-1) }}>
                    <button type="button" className="wk-pageitem" aria-current={i === selected ? 'true' : undefined} onClick={() => { setSelected(i); setPanel('page'); setMobile('edit') }}>
                      <span className="wk-pn">{i + 1}</span>
                      <span className="wk-pt"><b>{pageTitle(p)}</b><span className="sub">{pageKindLabel(p)}{errs ? ` · ${errs} to fix` : warns ? ` · ${warns} to check` : ''}</span></span>
                    </button>
                    <span className="wk-pageacts">
                      <button type="button" className="rs-x" aria-label={`Move page ${i + 1} up`} disabled={i === 0} onClick={() => doMove(i, i - 1)}>Up</button>
                      <button type="button" className="rs-x" aria-label={`Move page ${i + 1} down`} disabled={i === pages.length - 1} onClick={() => doMove(i, i + 1)}>Down</button>
                      <button type="button" className="rs-x" aria-label={`Copy page ${i + 1}`} onClick={() => doDuplicate(i)}>Copy</button>
                      <button type="button" className="rs-x" aria-label={`Delete page ${i + 1}`} onClick={() => doDelete(i)}>Delete</button>
                    </span>
                  </li>
                )
              })}
            </ol>
            {pages.length === 0 ? <p className="note">No pages yet. Add a cover to begin, or go back and start from a template.</p> : null}
          </section>

          {/* Form and panels */}
          <section className="wk-col wk-form" aria-label="Edit">
            <div className="rs-tabs" role="tablist" aria-label="Issue tools">
              {PANELS.map((p) => (
                <button key={p.key} type="button" role="tab" aria-selected={panel === p.key} onClick={() => setPanel(p.key)}>
                  {p.label}{p.key === 'checks' && counts.errors + counts.warnings ? ` (${counts.errors + counts.warnings})` : ''}
                </button>
              ))}
            </div>
            {panel === 'page' ? <PageEditor page={page} content={content} issueAccent={accent} onChange={(next) => change((l) => updatePage(l, selected, next))} onContentChange={changeContent} /> : null}
            {panel === 'checks' ? <ChecksPanel problems={problems} onJump={(i) => { setSelected(i); setPanel('page'); setMobile('edit') }} /> : null}
            {panel === 'publish' ? <PublishPanel issue={issue} me={me} problems={problems} flash={flash} flush={flush} onIssue={(row) => { issueRef.current = row; setIssue(row) }} /> : null}
            {panel === 'history' ? <HistoryPanel issueId={issueId} flash={flash} flush={flush} onRestored={(l) => { const next = layoutFrom(l); latest.current = { ...latest.current, layout: next }; dirty.current.layout = false; setLayoutState(next); setSelected(0) }} /> : null}
            {panel === 'numbers' ? <StatsPanel issue={issue} pages={pages} /> : null}
          </section>

          {/* Phone preview */}
          <section className="wk-col wk-preview" aria-label="Preview">
            <div className="wk-col-head">
              <h3>Preview</h3>
              <div className="rs-tabs" role="group" aria-label="Preview colours" style={{ margin: 0 }}>
                {modes.map(([k, l]) => <button key={k} type="button" aria-pressed={mode === k} data-on={mode === k} onClick={() => setMode(k)}>{l}</button>)}
              </div>
            </div>
            <div className="wk-phones">
              {(mode === 'both' || mode === 'light') ? <PagePreview page={previewPage} index={selected} total={pages.length} issue={previewIssue} accent={accent} isDark={false} content={content} entries={entries} scale={mode === 'both' ? 0.62 : 0.85} /> : null}
              {(mode === 'both' || mode === 'dark') ? <PagePreview page={previewPage} index={selected} total={pages.length} issue={previewIssue} accent={accent} isDark content={content} entries={entries} scale={mode === 'both' ? 0.62 : 0.85} /> : null}
            </div>
            {page && !previewPage ? <p className="note">The app cannot draw this page yet (it has no blocks or a missing field), so it would skip it.</p> : null}
            <div className="rs-actions" style={{ justifyContent: 'center' }}>
              <button type="button" className="rs-ghost" disabled={selected === 0} onClick={() => setSelected(selected - 1)}>Previous page</button>
              <button type="button" className="rs-ghost" disabled={selected >= pages.length - 1} onClick={() => setSelected(selected + 1)}>Next page</button>
            </div>
            <p className="rs-hint" style={{ textAlign: 'center' }}>An HTML preview of the app's pages, drawn from the same layout tables. Fonts and the finest spacing can differ a little on a phone. Use Preview only and Open as a reader in the app for the real thing.</p>
          </section>
        </div>
      </div>
    </EditorCtx.Provider>
  )
}

function AddPage({ layout, onAdd, onClose }) {
  const used = new Set(layout.pages.filter((p) => p.kind === 'standard').map((p) => p.key))
  const groups = [...new Set(PAGE_PRESETS.map((p) => p.group))]
  return (
    <div className="rs-box" role="group" aria-label="Add a page">
      {groups.map((g) => (
        <div key={g}>
          <div className="rs-label" style={{ margin: '4px 0' }}>{g === 'Cover' ? 'Cover' : 'New page of blocks'}</div>
          <div className="wk-addgrid">
            {PAGE_PRESETS.filter((p) => p.group === g).map((p) => <button type="button" key={p.key} className="rs-ghost" style={{ marginTop: 0 }} onClick={() => onAdd(p.make())}>{p.label}</button>)}
          </div>
        </div>
      ))}
      <div className="rs-label" style={{ margin: '8px 0 4px' }}>Standard pages (drawn from live data)</div>
      <div className="wk-addgrid">
        {STANDARD_PAGES.filter((p) => !used.has(p.key) || p.key === 'closing').map((p) => <button type="button" key={p.key} className="rs-ghost" style={{ marginTop: 0 }} onClick={() => onAdd({ kind: 'standard', key: p.key })}>{p.label}</button>)}
      </div>
      <button type="button" className="rs-x" onClick={onClose}>Cancel</button>
    </div>
  )
}
