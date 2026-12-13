import { useMemo, useState } from 'react'
import { Pill } from '../ui'
import PasswordSheet from './PasswordSheet'
import { chunk, loginTarget, matchesQuery, missingLoginTargets } from './rosterLib'
import { createLogin, createLoginsBulk, setPartnerStatus } from './rosterApi'

const BULK_MAX = 40

export default function LoginsPanel({ partners, coaches, loginsOk, reload, flash }) {
  const [q, setQ] = useState('')
  const [show, setShow] = useState('missing')
  const [kind, setKind] = useState('all')
  const [busy, setBusy] = useState('')
  const [error, setError] = useState('')
  const [reveal, setReveal] = useState(null) // { title, items } shown once, then dropped

  const locked = !!busy || !loginsOk
  const all = useMemo(() => [...partners, ...coaches], [partners, coaches])
  const missing = useMemo(() => missingLoginTargets(all), [all])
  const shown = useMemo(() => all.filter((e) => (
    (kind === 'all' || e.kind === kind)
    && (show === 'all' || (show === 'missing' ? !e.login.has : e.login.has))
    && matchesQuery(e, q)
  )), [all, kind, show, q])

  // A coming soon partner has no partners row yet. Give it one (no visible change) so a login can link to it.
  const prepare = async (e) => {
    if (e.kind === 'partner' && !e.login.known && !e.row) {
      await setPartnerStatus(e.id, e.name, e.base ? e.base.status : 'draft', false)
    }
  }

  const one = async (e, reset) => {
    if (reset && !window.confirm(`Make a new password for ${e.name}? The old one stops working straight away.`)) return
    const key = `${e.kind}-${e.id}`
    setBusy(key); setError('')
    try {
      await prepare(e)
      const target = loginTarget(e)
      const res = await createLogin({ ...target, display_name: e.name }, { reset })
      if (res && res.exists && !res.password) {
        flash?.(`${e.name} already has a login.`)
      } else if (res && res.password) {
        setReveal({ title: reset ? 'New password' : 'New login', items: [{ ...res, name: e.name }] })
      } else {
        throw new Error('The login service gave an unexpected answer. Check before trying again.')
      }
      reload()
    } catch (ex) {
      setError(`${e.name}: ${ex.message || 'Could not create the login.'}`)
    } finally {
      setBusy('')
    }
  }

  const bulk = async () => {
    if (!missing.length) return
    if (!window.confirm(`Create ${missing.length} login${missing.length === 1 ? '' : 's'}? You will see each password once, so be ready to copy them.`)) return
    setBusy('bulk'); setError('')
    try {
      const byKey = new Map(all.map((e) => [`${e.kind}:${e.kind === 'coach' ? `coach-${e.id}` : e.id}`, e]))
      for (const t of missing) {
        const e = byKey.get(`${t.kind}:${t.slug}`)
        if (e) await prepare(e)
      }
      const items = []
      for (const part of chunk(missing, BULK_MAX)) {
        const out = await createLoginsBulk(part)
        for (const r of Array.isArray(out) ? out : []) {
          const e = byKey.get(`${r.kind}:${r.slug}`)
          items.push({ ...r, name: e ? e.name : r.slug })
        }
      }
      setReveal({ title: 'New logins', items })
      reload()
    } catch (ex) {
      setError(ex.message || 'Could not create the logins.')
    } finally {
      setBusy('')
    }
  }

  return (
    <>
      <p className="note" style={{ margin: '0 0 6px' }}>
        A login is an email and a password. The password is made for you and shown once. Partners and coaches use it to sign in to the app.
      </p>
      {!loginsOk ? <p className="rs-err" role="alert">Could not read which logins exist. Ask Tech to apply the roster migrations, then reload.</p> : null}
      <div className="rs-bar">
        <input className="in" type="search" aria-label="Search" placeholder="Search partners and coaches" value={q} onChange={(e) => setQ(e.target.value)} />
        <button type="button" className="rs-primary" disabled={locked || missing.length === 0} onClick={bulk}>
          {busy === 'bulk' ? 'Creating...' : `Create all missing logins (${missing.length})`}
        </button>
      </div>
      <p className="rs-hint" style={{ margin: '0 0 6px' }}>This covers live and draft partners and all coaches. Coming soon and hidden partners are made one at a time.</p>
      <div className="rs-filters" role="group" aria-label="Filter">
        {[['missing', 'No login'], ['has', 'Has login'], ['all', 'All']].map(([k, l]) => (
          <button key={k} type="button" className={`chip${show === k ? ' on' : ''}`} onClick={() => setShow(k)}>{l}</button>
        ))}
        {[['all', 'Everyone'], ['partner', 'Partners'], ['coach', 'Coaches']].map(([k, l]) => (
          <button key={k} type="button" className={`chip${kind === k ? ' on' : ''}`} onClick={() => setKind(k)}>{l}</button>
        ))}
      </div>
      {error ? <p className="rs-err" role="alert">{error}</p> : null}
      <div className="rs-count" aria-live="polite">{shown.length} shown</div>
      {shown.length === 0 ? <p className="note">Nothing here.</p> : null}
      {shown.map((e) => {
        const key = `${e.kind}-${e.id}`
        const t = loginTarget(e)
        return (
          <div className="rs-row" key={key}>
            <div className="rs-main">
              <div className="rs-name">{e.name}</div>
              <div className="rs-sub">
                {e.kind === 'partner' ? 'Partner' : 'Coach'} · {e.login.has ? (e.login.email || 'Has a login') : `Will use ${t.email}`}
              </div>
            </div>
            <div className="rs-side">
              <Pill tone={e.login.has ? 'ok' : 'warn'}>{e.login.has ? 'Has login' : 'No login'}</Pill>
              {e.login.has ? (
                <button type="button" className="btn" disabled={locked} onClick={() => one(e, true)}>{busy === key ? 'Working...' : 'Reset password'}</button>
              ) : (
                <button type="button" className="btn" disabled={locked} onClick={() => one(e, false)}>{busy === key ? 'Working...' : 'Create login'}</button>
              )}
            </div>
          </div>
        )
      })}
      {reveal ? <PasswordSheet title={reveal.title} items={reveal.items} onClose={() => setReveal(null)} /> : null}
    </>
  )
}
