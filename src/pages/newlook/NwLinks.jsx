import { useState } from 'react'
import { Helmet } from 'react-helmet-async'
import { Link } from 'react-router-dom'
import { useLaunch } from '../../config/useLaunch'
import { ICONS } from './linksIcons'

// One page for every bio, poster and QR code: uniblueprint.ie/links
// Link-in-bio style. Profile and round social icons on top, the two store buttons, big link cards
// with a featured Weekly Blueprint card, then the five teams. Store buttons follow the launch
// switch in app_flags (via useLaunch) and fall back to the real store pages, so they never go dead.
// Leaders match the team dashboards (user_roles, is_lead). The five teams are always listed in this
// order: Outreach, Marketing, Finance, Tech, Legal. The signature on each plaque is the team's name.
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

const LINKS = [
  { label: 'The Weekly Blueprint', to: '/weekly-blueprint' },
  { label: 'Join a UBP team', to: '/join-team' },
  { label: 'Placements', to: '/placements' },
  { label: 'Partner with us', to: '/for-businesses' },
  { label: 'Our website', to: '/' },
]

const TEAMS = [
  { name: 'Outreach', color: '#2F7F6F', leaders: ['Ethan', 'Sienna', 'Fabz'], body: 'Community, campus growth and partnerships. Event planning, and building relationships with colleges, student groups and business partners.' },
  { name: 'Marketing', color: '#C24A5E', leaders: ['Emily', 'Alex', 'Bene', 'Elizabeth'], body: 'Brand and creative, content and social media, and digital campaigns, across creative, digital and content.' },
  { name: 'Finance', color: '#B4572F', leaders: ['Wami'], body: 'Budgeting and financial planning, reporting, and partner payments for a young company.' },
  { name: 'Tech', color: '#5B4B8A', leaders: ['Tayyab', 'Zafir', 'Eman'], body: 'Building and improving the live app and platform: features, testing, security, databases and infrastructure.' },
  { name: 'Legal', color: '#4F7DB8', leaders: ['Rachel', 'Basmala'], body: 'Data protection, contracts, terms and policies for a platform that holds student data.' },
]

function names(list) {
  if (list.length === 1) return list[0]
  return `${list.slice(0, -1).join(', ')} and ${list[list.length - 1]}`
}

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
      <a href={ios} target="_blank" rel="noopener noreferrer" aria-label="Download UniBlueprint on the App Store">
        <Brand k="apple" size={20} />Download on the App Store
      </a>
      <a href={android} target="_blank" rel="noopener noreferrer" aria-label="Get UniBlueprint on Google Play">
        <Brand k="play" size={18} />Get it on Google Play
      </a>
    </>
  )
}

function Socials() {
  const [open, setOpen] = useState(false)
  return (
    <div className={`lk-socwrap${open ? ' open' : ''}`}>
      <button type="button" className="lk-soct" aria-expanded={open} aria-controls="lk-socials" onClick={() => setOpen((o) => !o)}>
        <svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" aria-hidden="true"><path d="M12 5v14M5 12h14" /></svg>
        <span className="lk-sr">{open ? 'Hide social links' : 'Show social links'}</span>
      </button>
      <div id="lk-socials" className="lk-soc" aria-hidden={!open}>
        {SOCIALS.map((s) => (
          <a key={s.key} tabIndex={open ? 0 : -1} href={s.href} target="_blank" rel="noopener noreferrer" aria-label={`UniBlueprint on ${s.label}`}><Brand k={s.key} size={19} /></a>
        ))}
      </div>
    </div>
  )
}

function Plaque({ name, color, leaders, body, label, sigSize }) {
  return (
    <section className="lk-team" role="listitem" style={{ '--tc': color }} aria-label={`${label || name} team`}>
      <div className="lk-plate">
        <div className="lk-pname">{label || name}</div>
        <div className="lk-sig" style={sigSize ? { fontSize: sigSize } : undefined}>{name}</div>
      </div>
      <p className="lk-names">{names(leaders)}</p>
      <p className="lk-does">{body}</p>
    </section>
  )
}

const CSS = `
.lk{--cream:#F5F0E8;--navy:#14243B;--mut:#B9C3D3;--navy-mut:#4A5A70;min-height:100vh;background:#0B1730;color:var(--cream);font-family:'DM Sans',system-ui,sans-serif;padding:44px 16px 64px}
.lk *{box-sizing:border-box}
.lk-wrap{max-width:480px;margin:0 auto}
.lk-top{text-align:center}
.lk-avatar{display:block;margin:0 auto;width:96px;height:96px;border-radius:50%;object-fit:cover;box-shadow:0 0 0 3px #0B1730,0 0 0 5px rgba(245,240,232,.85)}
.lk h1{font:400 28px/1.1 'DM Serif Display',Georgia,serif;margin:14px 0 4px}
.lk-handle{font-weight:600;font-size:14px;color:var(--mut)}
.lk-bio{font-size:15px;line-height:1.4;margin:8px auto 0;max-width:320px;color:var(--cream)}
.lk-stack{display:flex;flex-direction:column;gap:12px;margin-top:24px}
.lk a.lk-pill,.lk-stack>a{display:flex;align-items:center;justify-content:center;gap:10px;height:56px;padding:0 18px;border-radius:30px;background:var(--cream);color:var(--navy);text-decoration:none;font-weight:700;font-size:16px;box-shadow:0 6px 18px rgba(0,0,0,.25)}
.lk a.lk-pill:hover,.lk a.lk-pill:focus-visible,.lk-stack>a:hover,.lk-stack>a:focus-visible,.lk-soc a:hover,.lk-soc a:focus-visible{outline:3px solid #fff;outline-offset:2px}
.lk-socwrap{display:flex;align-items:center;gap:10px;margin-top:24px;justify-content:center}
.lk-soct{flex:none;width:46px;height:46px;border-radius:50%;border:0;cursor:pointer;background:var(--cream);color:var(--navy);display:flex;align-items:center;justify-content:center;box-shadow:0 6px 18px rgba(0,0,0,.3);transition:transform .25s}
.lk-socwrap.open .lk-soct{transform:rotate(45deg)}
.lk-soct:focus-visible{outline:3px solid #fff;outline-offset:2px}
.lk-sr{position:absolute;width:1px;height:1px;overflow:hidden;clip:rect(0 0 0 0)}
.lk-soc{display:flex;gap:9px;overflow:hidden;padding:4px;margin:-4px;max-width:0;opacity:0;transition:max-width .35s ease,opacity .25s ease}
.lk-socwrap.open .lk-soc{max-width:360px;opacity:1}
.lk-soc a{flex:none;width:42px;height:42px;border-radius:50%;display:flex;align-items:center;justify-content:center;background:var(--cream);color:var(--navy);text-decoration:none}
.lk-soc a:focus-visible{outline:3px solid #fff;outline-offset:2px}
@media (prefers-reduced-motion:reduce){.lk-soc,.lk-soct{transition:none}}
.lk h2{font:400 22px/1.15 'DM Serif Display',Georgia,serif;margin:40px 0 14px;text-align:center}
.lk-row{display:flex;gap:14px;overflow-x:auto;scroll-snap-type:x mandatory;margin:0 -16px;padding:4px 16px 14px;scrollbar-width:none;-webkit-overflow-scrolling:touch}
.lk-row::-webkit-scrollbar{display:none}
.lk-team{flex:none;width:82%;max-width:360px;scroll-snap-align:center;text-align:center}
.lk-swipe{text-align:center;font-size:12.5px;color:var(--mut);margin-top:4px}
.lk-plate{position:relative;border-radius:18px;padding:22px 18px 16px;color:#F5F0E8;background:linear-gradient(160deg,#16294D,#0C1A36);box-shadow:0 12px 30px rgba(0,0,0,.4),inset 0 0 0 1px rgba(245,240,232,.18)}
.lk-plate::before{content:"";position:absolute;inset:8px;border-radius:12px;border:1px solid var(--tc);pointer-events:none}
.lk-pname{font:700 11px/1 'DM Sans',sans-serif;letter-spacing:.24em;text-transform:uppercase;color:var(--tc);filter:brightness(1.7)}
.lk-sig{font-family:'Mrs Saint Delafield','Homemade Apple',cursive;font-size:72px;line-height:1.05;margin-top:18px;padding:0 4px;transform:rotate(-3deg)}
.lk-names{margin:12px 6px 0;font-size:16px;font-weight:700}
.lk-does{margin:6px 8px 0;font-size:14px;line-height:1.5;color:var(--mut)}
.lk-foot{margin-top:44px;text-align:center;font-size:12.5px;color:var(--mut);line-height:1.7}
.lk-foot a{color:var(--mut);text-decoration:underline}
@media (max-width:380px){.lk a.lk-pill,.lk-stack>a{font-size:15px}}
`

export default function NwLinks() {
  return (
    <>
      <Helmet>
        <title>UniBlueprint links</title>
        <meta name="robots" content="noindex" />
        <meta name="description" content="Get the UniBlueprint app and find everything UBP in one place." />
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="" />
        <link href="https://fonts.googleapis.com/css2?family=Mrs+Saint+Delafield&display=swap" rel="stylesheet" />
      </Helmet>
      <style>{CSS}</style>
      <div className="lk nw-root">
        <main className="lk-wrap">
          <header className="lk-top">
            <img className="lk-avatar" src="/icon-192.png" alt="UniBlueprint" width="96" height="96" />
            <h1>UniBlueprint</h1>
            <span className="lk-handle">@{HANDLE}</span>
            <p className="lk-bio">The structure behind your success.</p>
          </header>

          <nav className="lk-stack" aria-label="Links">
            <StoreButtons />
            {LINKS.map(({ label, to }) => <Link key={to} className="lk-pill" to={to}>{label}</Link>)}
          </nav>

          <Socials />

          <h2>Meet the teams</h2>
          <div className="lk-row" role="list" aria-label="The five teams">
            {TEAMS.map((t) => <Plaque key={t.name} {...t} />)}
          </div>
          <p className="lk-swipe">Swipe to see every team</p>

          <footer className="lk-foot">
            UniBlueprint Limited<br />
            <Link to="/privacy">Privacy</Link> · <Link to="/terms">Terms</Link>
          </footer>
        </main>
      </div>
    </>
  )
}
