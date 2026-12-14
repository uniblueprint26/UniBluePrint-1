import { useCallback, useEffect, useState } from 'react'
import { supabase } from '../../lib/supabase'
import { Card, Empty, Pill } from './ui'
import RosterTools from './roster/RosterTools'
import WeeklyTools from './weekly/WeeklyTools'

// Founder and Operations tools. Switches first: every switch the team may flip without a
// new build, grouped and described in plain words. The list comes from public.app_flag_defs,
// so a new switch added in the database shows up here with no code change.

// "2027-01-04T09:00" typed in Dublin time -> ISO with the right offset, and back.
function tzOffsetMinutes(ms, tz) {
  const f = new Intl.DateTimeFormat('en-GB', { timeZone: tz, hour12: false, year: 'numeric', month: '2-digit', day: '2-digit', hour: '2-digit', minute: '2-digit', second: '2-digit' })
  const p = Object.fromEntries(f.formatToParts(new Date(ms)).map((x) => [x.type, x.value]))
  const asUtc = Date.UTC(+p.year, +p.month - 1, +p.day, +p.hour % 24, +p.minute, +p.second)
  return Math.round((asUtc - ms) / 60000)
}
function dublinLocalToIso(local) {
  const guess = Date.parse(`${local}:00Z`)
  if (Number.isNaN(guess)) return null
  return new Date(guess - tzOffsetMinutes(guess, 'Europe/Dublin') * 60000).toISOString()
}
function isoToDublinLocal(iso) {
  const t = Date.parse(iso || '')
  if (Number.isNaN(t)) return ''
  const d = new Date(t + tzOffsetMinutes(t, 'Europe/Dublin') * 60000)
  return d.toISOString().slice(0, 16)
}

const CONFIRM = {
  foundation_ordering_enabled: (on) => on
    ? 'Open Foundation ordering on the website? Members can pay straight away. Orders before the production start date wait in the queue.'
    : 'Close Foundation ordering? The website goes back to "Ordering opens in January". Paid orders stay in the queue.',
  foundation_visible: (on) => (on ? 'Show Foundation in the apps?' : 'Hide Foundation in the iPhone and Android apps?'),
  coming_soon_tiles: (on) => (on ? 'Show the coming soon tiles in the app?' : 'Hide the coming soon tiles in the app?'),
}

export function SwitchesCard({ flash }) {
  const [defs, setDefs] = useState(null)
  const [vals, setVals] = useState({})
  const [drafts, setDrafts] = useState({})
  const [busy, setBusy] = useState('')
  const [summary, setSummary] = useState(null)
  const [error, setError] = useState('')

  const load = useCallback(async () => {
    setError('')
    const [d, v, s] = await Promise.all([
      supabase.from('app_flag_defs').select('*').order('grp').order('sort_order'),
      supabase.from('app_flags').select('key, value'),
      supabase.rpc('foundation_queue_summary'),
    ])
    if (d.error) { setError(d.error.message); return }
    setDefs(d.data || [])
    setVals(Object.fromEntries((v.data || []).map((r) => [r.key, r.value])))
    setSummary(Array.isArray(s.data) ? s.data[0] : s.data || null)
  }, [])
  useEffect(() => { load() }, [load])

  const save = async (def, value) => {
    setBusy(def.key); setError('')
    const { error: err } = await supabase.rpc('set_app_flag', { p_key: def.key, p_value: value })
    setBusy('')
    if (err) { setError(err.message); return }
    setVals((o) => ({ ...o, [def.key]: value }))
    flash?.('Saved. It reaches the apps and website within about ten minutes.')
    load()
  }
  const flip = (def) => {
    const next = vals[def.key] !== true
    const ask = CONFIRM[def.key]
    if (ask && !window.confirm(ask(next))) return
    save(def, next)
  }

  const groups = {}
  ;(defs || []).forEach((d) => { (groups[d.grp] = groups[d.grp] || []).push(d) })

  return (
    <>
      {summary && (
        <Card title="Foundation orders">
          <p className="note" style={{ margin: '4px 0 0' }}>
            Ordering is <b>{summary.ordering_open ? 'open' : 'closed'}</b>.{' '}
            {Number(summary.held_orders) > 0
              ? `${summary.held_orders} paid order${Number(summary.held_orders) === 1 ? ' is' : 's are'} waiting in the queue${summary.next_release ? `, released ${new Date(summary.next_release).toLocaleString('en-IE', { timeZone: 'Europe/Dublin', dateStyle: 'medium', timeStyle: 'short' })}` : ''}.`
              : 'No paid orders are waiting.'}
          </p>
        </Card>
      )}
      {error ? <Card><p className="note" style={{ margin: 0, color: '#B42318' }}>{error}</p></Card> : null}
      {!defs ? <Card><Empty>Loading switches...</Empty></Card> : null}
      {Object.entries(groups).map(([grp, list]) => (
        <Card key={grp} title={grp}>
          {list.map((def) => {
            const val = vals[def.key]
            return (
              <div key={def.key} className="row" style={{ alignItems: 'flex-start', padding: '12px 0' }}>
                <div style={{ flex: '1 1 240px', minWidth: 0 }}>
                  <div style={{ fontWeight: 700, fontSize: 14 }}>{def.label}</div>
                  {def.help ? <div className="note" style={{ margin: '2px 0 0' }}>{def.help}</div> : null}
                </div>
                <div style={{ display: 'flex', alignItems: 'center', gap: 8, flexWrap: 'wrap' }}>
                  {def.kind === 'bool' ? (
                    <button type="button" role="switch" aria-checked={val === true} aria-label={def.label}
                      className={`sw${val === true ? ' on' : ''}`} disabled={busy === def.key} onClick={() => flip(def)}>
                      <span className="knob" />
                      <span className="swl">{val === true ? 'On' : 'Off'}</span>
                    </button>
                  ) : (
                    <>
                      <input
                        aria-label={def.label}
                        type={def.kind === 'date' ? 'date' : def.kind === 'timestamp' ? 'datetime-local' : 'text'}
                        value={drafts[def.key] ?? (def.kind === 'timestamp' ? isoToDublinLocal(val) : (val || ''))}
                        onChange={(e) => setDrafts((o) => ({ ...o, [def.key]: e.target.value }))}
                        style={{ minHeight: 40, padding: '0 10px', borderRadius: 10, border: '1px solid var(--line)', background: 'var(--card)', color: 'var(--ink)' }}
                      />
                      <button type="button" className="btn" disabled={busy === def.key || drafts[def.key] === undefined}
                        onClick={() => {
                          const raw = drafts[def.key]
                          const out = def.kind === 'timestamp' ? dublinLocalToIso(raw) : raw
                          if (!out && def.kind !== 'text') { setError('Check the date and time.'); return }
                          save(def, out).then(() => setDrafts((o) => { const n = { ...o }; delete n[def.key]; return n }))
                        }}>Save</button>
                      {def.kind === 'timestamp' ? <Pill tone="wait">Dublin time</Pill> : null}
                    </>
                  )}
                </div>
              </div>
            )
          })}
        </Card>
      ))}
    </>
  )
}

export default function ToolsScreen({ hub, flash }) {
  return (
    <>
      <h1 className="h1" style={{ margin: '4px 0 10px' }}>Tools</h1>
      <SwitchesCard flash={flash} />
      <RosterTools flash={flash} />
      <WeeklyTools flash={flash} />
    </>
  )
}
