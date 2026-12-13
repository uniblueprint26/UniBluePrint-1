import { useCallback, useEffect, useMemo, useState } from 'react'
import { Card, Empty } from '../ui'
import base from '../../../data/rosterBase.json'
import CoachesPanel from './CoachesPanel'
import LoginsPanel from './LoginsPanel'
import PartnersPanel from './PartnersPanel'
import { coachEntries, partnerEntries } from './rosterLib'
import { loadCoachRows, loadLogins, loadPartnerRows } from './rosterApi'
import './roster.css'

// Partners, Coaches and Logins for the Founder and Operations Tools tab. The team adds a partner or
// a coach here and it appears in the apps with no new build. See docs/release/roster-and-logins.md.

const TABS = [
  { key: 'partners', label: 'Partners' },
  { key: 'coaches', label: 'Coaches' },
  { key: 'logins', label: 'Logins' },
]

const setupMessage = (msg) => (
  /does not exist|schema cache|relation|PGRST20[0-9]|42P01|Could not find/i.test(msg || '')
    ? 'The partner and coach tables are not set up yet. Ask Tech to apply the roster migrations, then reload.'
    : msg
)

export default function RosterTools({ flash }) {
  const [tab, setTab] = useState('partners')
  const [partnerRows, setPartnerRows] = useState(null)
  const [coachRows, setCoachRows] = useState(null)
  const [logins, setLogins] = useState(null)
  const [loginsOk, setLoginsOk] = useState(true)
  const [error, setError] = useState('')

  const load = useCallback(async () => {
    const [p, c, l] = await Promise.allSettled([loadPartnerRows(), loadCoachRows(), loadLogins()])
    const bad = [p, c].find((r) => r.status === 'rejected')
    setError(bad ? setupMessage(bad.reason && bad.reason.message) : '')
    if (p.status === 'fulfilled') setPartnerRows(p.value)
    if (c.status === 'fulfilled') setCoachRows(c.value)
    setLoginsOk(l.status === 'fulfilled')
    setLogins(l.status === 'fulfilled' ? l.value : [])
  }, [])
  useEffect(() => { load() }, [load])

  const ready = partnerRows && coachRows && logins
  const partners = useMemo(() => (ready ? partnerEntries(base.partners, partnerRows, logins) : []), [ready, partnerRows, logins])
  const coaches = useMemo(() => (ready ? coachEntries(base.coaches, coachRows, logins) : []), [ready, coachRows, logins])

  // Ids already used anywhere, including accounts the lists do not show, so a new entry never adopts one.
  const takenIds = useMemo(() => [
    ...base.partners.map((p) => p.id),
    ...(partnerRows || []).map((r) => r.id),
    ...(logins || []).filter((l) => l.kind === 'partner').map((l) => l.slug),
  ], [partnerRows, logins])
  const takenSlugs = useMemo(() => [
    ...base.coaches.map((c) => c.slug),
    ...(coachRows || []).map((r) => r.slug),
    ...(logins || []).filter((l) => l.kind === 'coach').map((l) => l.slug),
  ], [coachRows, logins])

  return (
    <Card title="Partners and coaches">
      <p className="note" style={{ margin: '0 0 8px' }}>
        Add a partner or a coach here and they show up in the iPhone, Android and web apps within a few minutes. No app update is needed.
      </p>
      <div className="rs-tabs" role="tablist" aria-label="Partners and coaches">
        {TABS.map((t) => (
          <button key={t.key} type="button" role="tab" aria-selected={tab === t.key} onClick={() => setTab(t.key)}>{t.label}</button>
        ))}
      </div>
      {error ? <p className="rs-err" role="alert">{error}</p> : null}
      {!ready && !error ? <Empty>Loading...</Empty> : null}
      {ready && tab === 'partners' ? <PartnersPanel entries={partners} takenIds={takenIds} reload={load} flash={flash} /> : null}
      {ready && tab === 'coaches' ? <CoachesPanel entries={coaches} takenSlugs={takenSlugs} reload={load} flash={flash} /> : null}
      {ready && tab === 'logins' ? <LoginsPanel partners={partners} coaches={coaches} loginsOk={loginsOk} reload={load} flash={flash} /> : null}
    </Card>
  )
}
