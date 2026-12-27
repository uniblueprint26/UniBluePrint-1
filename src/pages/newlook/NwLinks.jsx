import { Helmet } from 'react-helmet-async'
import { Link } from 'react-router-dom'
import { ChevronDown } from 'lucide-react'
import { useLaunch } from '../../config/useLaunch'
import { ICONS } from './linksIcons'

// One page for every bio, poster and QR code: uniblueprint.ie/links
// Layout: the UBP mark and the tagline, the two store buttons, the Weekly Blueprint, Join a UBP team
// (opens to show the five teams), a labelled Socials strip, then three on-brand links.
// Store buttons follow the launch switch in app_flags (via useLaunch) and fall back to the real store
// pages, so they never go dead. The five teams are always listed in this order: Outreach, Marketing,
// Finance, Tech, Legal. No team leaders on this page.
const HANDLE = 'uniblueprint26'
const APP_STORE = 'https://apps.apple.com/ie/app/id6841933019'
const GOOGLE_PLAY = 'https://play.google.com/store/apps/details?id=com.uniblueprint.app'

const SOCIALS = [
  { key: 'instagram', label: 'Instagram', href: `https://www.instagram.com/${HANDLE}` },
  { key: 'tiktok', label: 'TikTok', href: `https://www.tiktok.com/@${HANDLE}` },
  { key: 'youtube', label: 'YouTube', href: `https://www.youtube.com/@${HANDLE}` },
  { key: 'linkedin', label: 'LinkedIn', href: `https://www.linkedin.com/company/${HANDLE}` },
  { key: 'x', label: 'X', href: `https://x.com/${HANDLE}` },
  { key: 'facebook', label: 'Facebook', href: `https://www.facebook.com/${HANDLE}` },
]

const JOIN_LINKS = [
  { title: 'Enroll in our placement', note: '(for colleges)', to: '/placements' },
  { title: 'Become an Elevation coach', note: '(for coaches)', to: '/join#coach-form' },
  { title: 'Become a Lifestyle partner', note: '(for businesses)', to: '/for-businesses' },
]

const TEAMS = [
  { name: 'Outreach', color: '#2F7F6F', body: "We take UBP to colleges, clubs and businesses. If it's happening, we're there." },
  { name: 'Marketing', color: '#C24A5E', body: 'We make UBP impossible to miss. Brand, content, socials and campaigns.' },
  { name: 'Finance', color: '#B4572F', body: 'We keep the money honest. Budgets, reports and partner payments.' },
  { name: 'Tech', color: '#5B4B8A', body: 'We build the app in your hand. Features, security and everything under the hood.' },
  { name: 'Legal', color: '#4F7DB8', body: 'We keep your data safe and the rules clear. Contracts, terms and privacy.' },
]

function Brand({ k, size = 20 }) {
  const i = ICONS[k]
  return <svg viewBox={i.vb} width={size} height={size} fill="currentColor" aria-hidden="true"><path d={i.d} /></svg>
}

function StoreButtons() {
  const { state } = useLaunch()
  const ios = state.ios.href || APP_STORE
  const android = state.android.href || GOOGLE_PLAY
  return (
    <>
      <a className="lk-pill" href={ios} target="_blank" rel="noopener noreferrer" aria-label="Download UniBlueprint on the App Store">
        <Brand k="apple" size={20} />Download on the App Store
      </a>
      <a className="lk-pill" href={android} target="_blank" rel="noopener noreferrer" aria-label="Get UniBlueprint on Google Play">
        <Brand k="play" size={18} />Get it on Google Play
      </a>
    </>
  )
}

function JoinTeam() {
  return (
    <details className="lk-join">
      <summary className="lk-pill">
        Join a UBP team
        <ChevronDown className="lk-chev" size={20} aria-hidden="true" />
      </summary>
      <div className="lk-panel">
        <ul>
          {TEAMS.map((t) => (
            <li key={t.name} style={{ '--tc': t.color }}>
              <b>{t.name}</b>
              <span>{t.body}</span>
            </li>
          ))}
        </ul>
        <Link className="lk-go" to="/join-team">See the roles and join</Link>
      </div>
    </details>
  )
}

function Socials() {
  return (
    <div className="lk-strip" role="group" aria-label="Socials">
      <span className="lk-strip-l">Socials</span>
      <div className="lk-soc">
        {SOCIALS.map((s) => (
          <a key={s.key} href={s.href} target="_blank" rel="noopener noreferrer" aria-label={`UniBlueprint on ${s.label}`}><Brand k={s.key} size={17} /></a>
        ))}
      </div>
    </div>
  )
}

const CSS = `
.lk{--cream:#F5F0E8;--navy:#14243B;--mut:#B9C3D3;--navy-mut:#4A5A70;min-height:100vh;background:#0B1730;color:var(--cream);font-family:'DM Sans',system-ui,sans-serif;padding:36px 16px 64px}
.lk *{box-sizing:border-box}
.lk-wrap{max-width:480px;margin:0 auto}
.lk-top{text-align:center}
.lk-mark{display:block;margin:0 auto;width:150px;height:auto}
.lk-bio{font-size:15px;line-height:1.4;margin:6px auto 0;max-width:320px;color:var(--cream)}
.lk-sr{position:absolute;width:1px;height:1px;overflow:hidden;clip:rect(0 0 0 0);white-space:nowrap}
.lk-stack{display:flex;flex-direction:column;gap:12px;margin-top:26px}
.lk .lk-pill{display:flex;align-items:center;justify-content:center;gap:10px;min-height:56px;padding:0 18px;border-radius:30px;background:var(--cream);color:var(--navy);text-decoration:none;font-weight:700;font-size:16px;line-height:1.2;box-shadow:0 6px 18px rgba(0,0,0,.25);cursor:pointer}
.lk .lk-pill:hover,.lk .lk-pill:focus-visible,.lk-soc a:hover,.lk-soc a:focus-visible,.lk-go:hover,.lk-go:focus-visible{outline:3px solid #fff;outline-offset:2px}
.lk .lk-two{flex-direction:column;gap:1px;padding:9px 18px}
.lk-two small{font-size:12.5px;font-weight:500;color:var(--navy-mut)}
.lk-join summary{list-style:none;position:relative}
.lk-join summary::-webkit-details-marker{display:none}
.lk-chev{position:absolute;right:18px;transition:transform .2s}
.lk-join[open] .lk-chev{transform:rotate(180deg)}
.lk-panel{margin-top:8px;padding:6px 16px 16px;border-radius:22px;background:rgba(245,240,232,.07);box-shadow:inset 0 0 0 1px rgba(245,240,232,.16)}
.lk-panel ul{list-style:none;margin:0;padding:0}
.lk-panel li{padding:11px 0;border-bottom:1px solid rgba(245,240,232,.14);display:grid;grid-template-columns:12px 1fr;column-gap:10px;align-items:start}
.lk-panel li::before{content:"";width:10px;height:10px;border-radius:50%;background:var(--tc);margin-top:5px;grid-row:1/3}
.lk-panel b{font-size:15px}
.lk-panel li span{font-size:13.5px;line-height:1.45;color:var(--mut);grid-column:2}
.lk .lk-go{display:flex;align-items:center;justify-content:center;min-height:46px;margin-top:14px;border-radius:24px;background:var(--cream);color:var(--navy);font-weight:700;font-size:14.5px;text-decoration:none}
.lk-strip{display:flex;align-items:center;gap:10px;height:56px;padding:0 7px 0 18px;border-radius:30px;background:var(--cream);color:var(--navy);box-shadow:0 6px 18px rgba(0,0,0,.25)}
.lk-strip-l{flex:none;font-weight:700;font-size:16px}
.lk-soc{flex:1;min-width:0;display:flex;align-items:center;justify-content:flex-end;gap:4px}
.lk .lk-soc a{flex:none;width:38px;height:38px;min-height:0;min-width:0;border-radius:50%;display:flex;align-items:center;justify-content:center;background:var(--navy);color:var(--cream);text-decoration:none}
.lk-foot{margin-top:40px;text-align:center;font-size:12.5px;color:var(--mut);line-height:1.7}
.lk-foot a{color:var(--mut);text-decoration:underline}
@media (max-width:370px){.lk .lk-pill{font-size:15px}.lk-strip{padding-left:14px;gap:6px}.lk-soc{gap:2px}.lk .lk-soc a{width:34px;height:34px}}
@media (prefers-reduced-motion:reduce){.lk-chev{transition:none}}
`

export default function NwLinks() {
  return (
    <>
      <Helmet>
        <title>UniBlueprint links</title>
        <meta name="robots" content="noindex" />
        <meta name="description" content="Get the UniBlueprint app and find everything UBP in one place." />
      </Helmet>
      <style>{CSS}</style>
      <div className="lk nw-root">
        <main className="lk-wrap">
          <header className="lk-top">
            <h1 className="lk-sr">UniBlueprint</h1>
            <img className="lk-mark" src="/images/ubp-mark.png" alt="UBP" width="150" height="74" />
            <p className="lk-bio">The structure behind your success.</p>
          </header>

          <nav className="lk-stack" aria-label="Links">
            <StoreButtons />
            <Link className="lk-pill" to="/weekly-blueprint">The Weekly Blueprint</Link>
            <JoinTeam />
            <Socials />
            {JOIN_LINKS.map((l) => (
              <Link key={l.to} className="lk-pill lk-two" to={l.to}>
                <span>{l.title}</span>
                <small>{l.note}</small>
              </Link>
            ))}
          </nav>

          <footer className="lk-foot">
            UniBlueprint Limited<br />
            <Link to="/privacy">Privacy</Link> · <Link to="/terms">Terms</Link>
          </footer>
        </main>
      </div>
    </>
  )
}
