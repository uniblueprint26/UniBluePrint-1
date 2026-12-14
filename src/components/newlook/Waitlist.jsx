import { useState } from 'react'
import { Link } from 'react-router-dom'
import { supabase } from '../../lib/supabase'
import { syncMailchimp } from '../ui/Form'
import { useLaunch } from '../../config/useLaunch'
import StoreBadges from './Stores'

// Saves to the existing early_access_signups table (email is unique, so a repeat is "already on the list").
// The page it came from, the role and the magazine choice are written into the source column.

const EMAIL_OK = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/

async function join({ email, source, role, magazine }) {
  const clean = String(email || '').trim().toLowerCase()
  if (!EMAIL_OK.test(clean)) return 'invalid'
  const tag = [source, role && `role:${role}`, magazine && 'magazine'].filter(Boolean).join('|').slice(0, 120)
  const { error } = await supabase.from('early_access_signups').insert([{ email: clean, source: tag }])
  if (error) return error.code === '23505' ? 'already' : 'error'
  if (magazine) syncMailchimp(clean, '', 'waitlist_magazine')
  return 'ok'
}

const MESSAGES = {
  ok: ['ok', 'You are on the list.', 'Thanks. We will email you on launch day.'],
  already: ['note2', 'You are already on the list.', 'No need to sign up again. We have you.'],
  invalid: ['warn', 'That email does not look right.', 'Check it and try again.'],
  error: ['bad', 'Something went wrong.', 'Please try again in a moment.'],
}

function Status({ state }) {
  const m = MESSAGES[state]
  if (!m) return null
  return <div className={`nw-msg ${m[0]}`} role="status" aria-live="polite"><b>{m[1]}</b>{m[2]}</div>
}

function useJoin(source, options = {}) {
  const [email, setEmail] = useState('')
  const [role, setRole] = useState('Student')
  const [magazine, setMagazine] = useState(!!options.magazineDefault)
  const [hp, setHp] = useState('')
  const [state, setState] = useState('idle')
  async function submit(e) {
    e.preventDefault()
    if (hp) { setState('ok'); return }
    setState('loading')
    setState(await join({ email, source, role: options.role ? role : '', magazine }))
  }
  return { email, setEmail, role, setRole, magazine, setMagazine, hp, setHp, state, submit }
}

const Honeypot = ({ value, onChange }) => (
  <input className="nw-hp" type="text" name="website" tabIndex={-1} autoComplete="off" aria-hidden="true" value={value} onChange={(e) => onChange(e.target.value)} />
)

export function WaitlistCard({ source = 'waitlist' }) {
  const f = useJoin(source, { role: true })
  const launch = useLaunch()
  if (launch.live) {
    return (
      <div className="nw-wlf">
        <h3>Get the app</h3>
        <p>It is free to download. Pro is free until 31 January.</p>
        <StoreBadges big />
      </div>
    )
  }
  const done = f.state === 'ok'
  return (
    <form className="nw-wlf" onSubmit={f.submit} noValidate>
      <h3>Join the waitlist</h3>
      <p>One email on launch day. That is all.</p>
      {done ? <Status state="ok" /> : (
        <>
          <div className="nw-fld">
            <label htmlFor={`wl-${source}-email`}>Email address</label>
            <input id={`wl-${source}-email`} className="nw-in" type="email" inputMode="email" autoComplete="email" placeholder="you@example.ie" value={f.email} onChange={(e) => f.setEmail(e.target.value)} required />
          </div>
          <div className="nw-fld">
            <label id={`wl-${source}-role`}>I am a</label>
            <div className="nw-opts" role="radiogroup" aria-labelledby={`wl-${source}-role`}>
              {['Student', 'Apprentice', 'Worker', 'Other'].map((r) => (
                <button key={r} type="button" role="radio" aria-checked={f.role === r} className={f.role === r ? 'nw-on' : ''} onClick={() => f.setRole(r)}>{r}</button>
              ))}
            </div>
          </div>
          <label className="nw-ck">
            <input type="checkbox" checked={f.magazine} onChange={(e) => f.setMagazine(e.target.checked)} />
            <span>Also send me The Weekly Blueprint magazine. Optional.</span>
          </label>
          <Honeypot value={f.hp} onChange={f.setHp} />
          {f.state !== 'idle' && f.state !== 'loading' && <Status state={f.state} />}
          <button className="nw-btn nw-p" type="submit" disabled={f.state === 'loading'}>{f.state === 'loading' ? 'Joining...' : 'Join the waitlist'}</button>
          <p className="nw-tiny">We use your email only for this. Unsubscribe any time. See our <Link to="/privacy" style={{ textDecoration: 'underline' }}>Privacy policy</Link>.</p>
        </>
      )}
    </form>
  )
}

export function WaitlistBand({ source = 'landing', title = 'Be first on launch day.', text = '' }) {
  const withMagazine = /magazine/i.test(text)
  const f = useJoin(source, { magazineDefault: withMagazine })
  const launch = useLaunch()
  if (launch.live) {
    return (
      <div className="nw-wlband">
        <div className="nw-t"><h2>Get the app.</h2><p>It is free to download. Pro is free until 31 January.</p></div>
        <StoreBadges big />
      </div>
    )
  }
  return (
    <div className="nw-wlband">
      <div className="nw-t"><h2>{title}</h2><p>{text}</p></div>
      {f.state === 'ok' ? (
        <div className="nw-row2"><Status state="ok" /></div>
      ) : (
        <form className="nw-row2" onSubmit={f.submit} noValidate>
          <label className="nw-vh" htmlFor={`wlb-${source}`} style={{ position: 'absolute', left: -9999 }}>Email address</label>
          <input id={`wlb-${source}`} className="nw-in" type="email" inputMode="email" autoComplete="email" placeholder="Your email address" value={f.email} onChange={(e) => f.setEmail(e.target.value)} required style={{ flex: '1 1 200px', width: 'auto' }} />
          <Honeypot value={f.hp} onChange={f.setHp} />
          <button className="nw-btn nw-l" type="submit" disabled={f.state === 'loading'}>{f.state === 'loading' ? 'Joining...' : 'Join the waitlist'}</button>
          {withMagazine && (
            <label className="nw-ck" style={{ flex: '1 1 100%', display: 'flex', gap: 10, alignItems: 'flex-start', fontSize: 13, opacity: 0.85 }}>
              <input type="checkbox" checked={f.magazine} onChange={(e) => f.setMagazine(e.target.checked)} />
              <span>Also send me The Weekly Blueprint magazine.</span>
            </label>
          )}
          {f.state !== 'idle' && f.state !== 'loading' && <div style={{ flex: '1 1 100%' }}><Status state={f.state} /></div>}
          <p className="nw-fine">One email on launch day. Unsubscribe any time.</p>
        </form>
      )}
    </div>
  )
}

export function NotifyBox({ source = 'download' }) {
  const f = useJoin(source)
  const launch = useLaunch()
  if (launch.live) return <StoreBadges big />
  return (
    <div>
      {f.state === 'ok' ? <Status state="ok" /> : (
        <form className="nw-notify" onSubmit={f.submit} noValidate>
          <label className="nw-vh" htmlFor={`nb-${source}`} style={{ position: 'absolute', left: -9999 }}>Your email address</label>
          <input id={`nb-${source}`} className="nw-in" type="email" inputMode="email" autoComplete="email" placeholder="Your email address" value={f.email} onChange={(e) => f.setEmail(e.target.value)} required style={{ flex: '1 1 200px', width: 'auto' }} />
          <Honeypot value={f.hp} onChange={f.setHp} />
          <button className="nw-btn nw-l" type="submit" disabled={f.state === 'loading'}>{f.state === 'loading' ? 'Joining...' : 'Tell me when it is live'}</button>
        </form>
      )}
      {f.state !== 'idle' && f.state !== 'loading' && f.state !== 'ok' && <Status state={f.state} />}
      <p className="nw-fine">One email on launch day. Nothing else. Unsubscribe any time.</p>
    </div>
  )
}
