import { useCallback, useEffect, useState } from 'react'
import { Pill } from '../ui'
import { TextField } from '../roster/fields'
import * as api from './weeklyApi'
import { issueStatus, STATUS_LABELS, canApprove, canPublish, scheduleProblem, dublinLocalToIso, isoToDublinLocal, formatDublin } from '../../../../app/src/lib/weekly/publish.js'
import { problemCounts } from '../../../../app/src/lib/weekly/validate.js'
import { pageTitle } from './editorState'

// The side panels of the editor: Checks, Publish, History, Reading numbers.

const TONES = { live: 'ok', scheduled: 'warn', approved: 'ok', ready: 'warn', preview: 'wait', draft: 'wait' }

export function StatusPill({ issue }) {
  const s = issueStatus(issue)
  return <Pill tone={TONES[s] || 'wait'}>{STATUS_LABELS[s]}</Pill>
}

// ── Checks ──────────────────────────────────────────────────────────────────

export function ChecksPanel({ problems, onJump }) {
  const c = problemCounts(problems)
  if (!problems.length) return <p className="rs-ok" style={{ margin: 0 }}>No problems found. Nothing blocks publishing.</p>
  return (
    <div>
      <p className="note" style={{ margin: '0 0 8px' }}>
        {c.errors ? `${c.errors} to fix before publishing` : 'Nothing blocks publishing'}{c.warnings ? `, ${c.warnings} to look at` : ''}.
      </p>
      <ul className="wk-problems">
        {problems.map((p, i) => (
          <li key={i} className={p.level}>
            <span className="wk-lvl">{p.level === 'error' ? 'Fix' : 'Check'}</span>
            <span className="wk-msg">{p.message}</span>
            {p.pageIndex >= 0 ? <button type="button" className="rs-x" onClick={() => onJump(p.pageIndex)}>Go to page {p.pageIndex + 1}</button> : null}
          </li>
        ))}
      </ul>
    </div>
  )
}

// ── Publish ─────────────────────────────────────────────────────────────────

export function PublishPanel({ issue, me, problems, onIssue, flash, flush }) {
  const status = issueStatus(issue)
  const [when, setWhen] = useState(isoToDublinLocal(issue.publish_at))
  const [silent, setSilent] = useState(false)
  const [busy, setBusy] = useState('')
  const [theme, setTheme] = useState(issue.theme || '')
  const [weekOf, setWeekOf] = useState(issue.week_of || '')
  useEffect(() => { setWhen(isoToDublinLocal(issue.publish_at)); setTheme(issue.theme || ''); setWeekOf(issue.week_of || '') }, [issue.id, issue.publish_at, issue.theme, issue.week_of])

  const run = async (name, fn, done) => {
    setBusy(name)
    try {
      if (flush) await flush()
      const next = await fn()
      if (next) onIssue(next)
      if (done) flash(done)
    } catch (e) { flash(e.message || 'Could not do that.') } finally { setBusy('') }
  }
  const pub = canPublish(issue, me, problems)
  const approve = canApprove(issue, me)
  const date = (iso) => formatDublin(iso)

  const publish = (at) => {
    const label = at ? `Schedule issue ${issue.issue_number} for ${date(at)} Dublin time?` : `Publish issue ${issue.issue_number} now? Every member can read it straight away.`
    if (!window.confirm(label)) return
    run('publish', async () => {
      if (silent && !issue.notified_at) await api.updateIssue(issue.id, { notified_at: new Date().toISOString() })
      return api.updateIssue(issue.id, { published: true, publish_at: at || null })
    }, at ? 'Scheduled' : 'Published')
  }

  const schedule = () => {
    const problem = scheduleProblem(when)
    if (problem) { flash(problem); return }
    publish(dublinLocalToIso(when))
  }

  return (
    <div className="rs-form">
      <div className="rs-actions" style={{ marginTop: 0 }}>
        <StatusPill issue={issue} />
        {issue.publish_at && status === 'scheduled' ? <span className="sub">Goes live {date(issue.publish_at)} (Dublin time)</span> : null}
        {status === 'live' ? <span className="sub">{issue.published_at ? `Live since ${date(issue.published_at)}` : 'Live'}</span> : null}
      </div>

      <div className="rs-grid">
        <TextField label="Theme or headline" value={theme} maxLength={160} onChange={setTheme} />
        <TextField label="Week of" type="date" value={weekOf} onChange={setWeekOf} />
      </div>
      <div className="rs-actions" style={{ marginTop: 0 }}>
        <button type="button" className="rs-ghost" disabled={!!busy || (theme === (issue.theme || '') && weekOf === issue.week_of)}
          onClick={() => run('details', () => api.updateIssue(issue.id, { theme: theme.trim() || null, week_of: weekOf }), 'Saved')}>Save details</button>
      </div>

      {!issue.published ? (
        <div className="rs-box">
          <div className="rs-label">Review</div>
          {issue.review_status === 'draft' ? <p className="note" style={{ margin: 0 }}>When it is ready, ask someone else to look it over. They can approve it for publishing.</p> : null}
          {issue.review_status === 'ready' ? <p className="note" style={{ margin: 0 }}>Ready for review since {date(issue.review_requested_at)}. A second person approves it.</p> : null}
          {issue.review_status === 'approved' ? <p className="note" style={{ margin: 0 }}>Approved {date(issue.approved_at)}. Changing the issue takes it back to draft.</p> : null}
          <div className="rs-actions">
            {issue.review_status === 'draft' ? <button type="button" className="rs-primary" disabled={!!busy} onClick={() => run('review', () => api.reviewAction('request', issue.id).then(() => api.getIssue(issue.id)), 'Marked ready for review')}>Ready for review</button> : null}
            {issue.review_status === 'ready' ? (
              <>
                <button type="button" className="rs-primary" disabled={!!busy || !approve.ok} onClick={() => run('review', () => api.reviewAction('approve', issue.id).then(() => api.getIssue(issue.id)), 'Approved')}>Approve</button>
                <button type="button" className="rs-ghost" disabled={!!busy} onClick={() => run('review', () => api.reviewAction('draft', issue.id).then(() => api.getIssue(issue.id)), 'Back to draft')}>Back to draft</button>
              </>
            ) : null}
            {issue.review_status === 'approved' ? <button type="button" className="rs-ghost" disabled={!!busy} onClick={() => run('review', () => api.reviewAction('draft', issue.id).then(() => api.getIssue(issue.id)), 'Back to draft')}>Take approval back</button> : null}
          </div>
          {issue.review_status === 'ready' && !approve.ok ? <div className="rs-hint">{approve.reason}</div> : null}
        </div>
      ) : null}

      <div className="rs-box">
        <div className="rs-label">Preview only</div>
        <label className="rs-check"><input type="checkbox" checked={!!issue.preview_only} disabled={!!busy || issue.published}
          onChange={(e) => run('preview', () => api.updateIssue(issue.id, { preview_only: e.target.checked }), e.target.checked ? 'Marked preview only' : 'No longer preview only')} />
          <span>Only founder and operations can open it, in the app, with a banner.</span></label>
        <div className="rs-hint">Use it to test an issue on a real phone before anyone else can see it.</div>
      </div>

      {!issue.published ? (
        <div className="rs-box">
          <div className="rs-label">Publish</div>
          {!pub.ok ? <div className="rs-warn">{pub.reason}</div> : null}
          <label className="rs-check"><input type="checkbox" checked={silent} onChange={(e) => setSilent(e.target.checked)} /><span>Publish without a notification</span></label>
          <div className="rs-field">
            <label className="rs-label" htmlFor="wk-when">Publish at (Dublin time)</label>
            <input id="wk-when" className="in" type="datetime-local" value={when} onChange={(e) => setWhen(e.target.value)} />
          </div>
          <div className="rs-actions">
            <button type="button" className="rs-primary" disabled={!!busy || !pub.ok || !when} onClick={schedule}>Schedule</button>
            <button type="button" className="rs-ghost" disabled={!!busy || !pub.ok} onClick={() => publish(null)}>Publish now</button>
          </div>
          <div className="rs-hint">A scheduled issue goes live at that time. Members get one notification then. It is never sent twice.</div>
        </div>
      ) : (
        <div className="rs-box">
          <div className="rs-label">{status === 'scheduled' ? 'Scheduled' : 'Live'}</div>
          <div className="rs-actions" style={{ marginTop: 0 }}>
            <button type="button" className="rs-ghost" disabled={!!busy} onClick={() => { if (window.confirm('Unpublish this issue? Members will no longer see it.')) run('unpublish', () => api.updateIssue(issue.id, { published: false }), 'Unpublished') }}>Unpublish</button>
          </div>
          <div className="rs-hint">{issue.notified_at ? `Members were told on ${date(issue.notified_at)}.` : 'The notification has not been sent.'}</div>
          {status === 'live' && !issue.notified_at ? (
            <div className="rs-actions"><button type="button" className="rs-ghost" disabled={!!busy} onClick={() => { if (window.confirm('Send "The Weekly Blueprint is out" to every member now?')) run('notify', async () => { const n = await api.sendNotificationNow(issue.id); flash(`Sent to ${n} members`); return api.getIssue(issue.id) }) }}>Send the notification now</button></div>
          ) : null}
        </div>
      )}
    </div>
  )
}

// ── History ─────────────────────────────────────────────────────────────────

export function HistoryPanel({ issueId, onRestored, flash, flush }) {
  const [rows, setRows] = useState(null)
  const [error, setError] = useState('')
  const [busy, setBusy] = useState('')
  const load = useCallback(async () => {
    try { setRows(await api.listVersions(issueId)); setError('') } catch (e) { setError(e.message) }
  }, [issueId])
  useEffect(() => { load() }, [load])

  const restore = async (v) => {
    if (!window.confirm('Put this version back? What is there now is saved first, so you can undo it.')) return
    setBusy(v.id)
    try {
      if (flush) await flush()
      const layout = await api.restoreVersion(v.id)
      onRestored(layout)
      flash('Version restored')
      load()
    } catch (e) { flash(e.message) } finally { setBusy('') }
  }
  if (error) return <p className="rs-err" role="alert">{error}</p>
  if (!rows) return <p className="note">Loading...</p>
  if (!rows.length) return <p className="note" style={{ margin: 0 }}>No saved versions yet. Every save of the issue is kept here. The last 20 are stored.</p>
  return (
    <ul className="wk-versions">
      {rows.map((v) => (
        <li key={v.id}>
          <span><b>{v.label || 'Saved'}</b><span className="sub"> {formatDublin(v.saved_at)}</span></span>
          <button type="button" className="rs-ghost" style={{ marginTop: 0 }} disabled={!!busy} onClick={() => restore(v)}>{busy === v.id ? 'Restoring...' : 'Restore'}</button>
        </li>
      ))}
    </ul>
  )
}

// ── Reading numbers ─────────────────────────────────────────────────────────

export function StatsPanel({ issue, pages }) {
  const [stats, setStats] = useState(null)
  const [error, setError] = useState('')
  useEffect(() => {
    let alive = true
    api.pageStats(issue.id).then((s) => { if (alive) { setStats(s); setError('') } }).catch((e) => { if (alive) setError(e.message) })
    return () => { alive = false }
  }, [issue.id])
  if (issueStatus(issue) !== 'live' && issueStatus(issue) !== 'scheduled' && !issue.published_at) {
    return <p className="note" style={{ margin: 0 }}>Reading numbers appear once the issue is live. They count readers only, never names.</p>
  }
  if (error) return <p className="rs-err" role="alert">{error}</p>
  if (!stats) return <p className="note">Loading...</p>
  const byId = Object.fromEntries((stats.pages || []).map((p) => [p.page_id, p]))
  const max = Math.max(1, ...(stats.pages || []).map((p) => p.readers))
  const stopsTotal = (stats.stops || []).reduce((n, s) => n + s.members, 0) || 1
  return (
    <div>
      <p className="note" style={{ margin: '0 0 8px' }}>{stats.readers} {stats.readers === 1 ? 'reader' : 'readers'}. Numbers are anonymous.</p>
      <div className="rs-label">Most read pages</div>
      <ul className="wk-stats">
        {pages.map((pg, i) => {
          const s = byId[pg.id]
          if (!s) return null
          return (
            <li key={pg.id}>
              <span className="wk-stat-name">{i + 1}. {pageTitle(pg)}</span>
              <span className="wk-bar" aria-hidden="true"><i style={{ width: `${Math.round((s.readers / max) * 100)}%` }} /></span>
              <span className="wk-stat-n">{s.readers}</span>
            </li>
          )
        })}
      </ul>
      <div className="rs-label" style={{ marginTop: 10 }}>Where people stop</div>
      <ul className="wk-stats">
        {(stats.stops || []).map((s) => (
          <li key={s.page_index}>
            <span className="wk-stat-name">Page {s.page_index + 1}{pages[s.page_index] ? `: ${pageTitle(pages[s.page_index])}` : ''}</span>
            <span className="wk-bar" aria-hidden="true"><i style={{ width: `${Math.round((s.members / stopsTotal) * 100)}%` }} /></span>
            <span className="wk-stat-n">{s.members}</span>
          </li>
        ))}
      </ul>
    </div>
  )
}
