import { useMemo, useState } from 'react'
import { Pill } from '../ui'
import { matchesQuery } from './rosterLib'

const TONE = { live: 'ok', shell: 'wait', hidden: 'warn', draft: 'wait' }

// The searchable list used for both partners and coaches.
export default function EntryList({ entries, statusLabels, onEdit, onToggleHidden, busyKey, noun }) {
  const [q, setQ] = useState('')
  const [status, setStatus] = useState('all')

  const shown = useMemo(
    () => entries.filter((e) => (status === 'all' || e.status === status) && matchesQuery(e, q)),
    [entries, q, status],
  )
  const count = (s) => entries.filter((e) => e.status === s).length

  return (
    <>
      <div className="rs-bar">
        <input className="in" type="search" aria-label={`Search ${noun}s`} placeholder={`Search ${noun}s`} value={q} onChange={(e) => setQ(e.target.value)} />
      </div>
      <div className="rs-filters" role="group" aria-label="Filter by status">
        <button type="button" className={`chip${status === 'all' ? ' on' : ''}`} onClick={() => setStatus('all')}>All {entries.length}</button>
        {Object.entries(statusLabels).map(([key, label]) => (
          count(key) > 0 || status === key ? (
            <button key={key} type="button" className={`chip${status === key ? ' on' : ''}`} onClick={() => setStatus(key)}>{label} {count(key)}</button>
          ) : null
        ))}
      </div>
      <div className="rs-count" aria-live="polite">{shown.length} shown</div>
      {shown.length === 0 ? <p className="note" style={{ margin: '8px 0' }}>Nothing matches. Clear the search or pick All.</p> : null}
      {shown.map((e) => {
        const key = `${e.kind}-${e.id}`
        const hidden = e.status === 'hidden'
        return (
          <div className="rs-row" key={key}>
            <div className="rs-main">
              <div className="rs-name">{e.name}</div>
              <div className="rs-sub">
                {[e.view.category, e.view.county || e.view.location].filter(Boolean).join(' · ') || (e.source === 'portal' ? 'Added in the portal' : 'In the app')}
              </div>
            </div>
            <div className="rs-side">
              <Pill tone={TONE[e.status] || 'wait'}>{statusLabels[e.status] || e.status}</Pill>
              <Pill tone="wait">{e.source === 'app' ? 'In the app' : 'Added here'}</Pill>
              <Pill tone={e.login.has ? 'ok' : 'warn'}>{e.login.has ? 'Has login' : 'No login'}</Pill>
              <button type="button" className="btn" onClick={() => onEdit(e)}>Edit</button>
              {e.status !== 'draft' || e.source === 'app' ? (
                <button type="button" className="btn" disabled={busyKey === key} onClick={() => onToggleHidden(e)}>
                  {hidden ? 'Show' : 'Hide'}
                </button>
              ) : null}
            </div>
          </div>
        )
      })}
    </>
  )
}
