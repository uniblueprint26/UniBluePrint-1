import { Helmet } from 'react-helmet-async'
import { Link } from 'react-router-dom'
import { Newspaper, Users, GraduationCap, Handshake, Globe, ChevronRight } from 'lucide-react'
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
  { key: 'snapchat', label: 'Snapchat', href: `https://www.snapchat.com/add/${HANDLE}` },
]

const LINKS = [
  { label: 'Join a UBP team', sub: 'Five teams. Real work, a team lead and a mentor.', to: '/join-team', Icon: Users },
  { label: 'Placements', sub: 'For colleges and students.', to: '/placements', Icon: GraduationCap },
  { label: 'Partner with us', sub: 'For businesses.', to: '/for-businesses', Icon: Handshake },
  { label: 'Our website', sub: 'uniblueprint.ie', to: '/', Icon: Globe },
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
    <div className="lk-stores">
      <a href={ios} target="_blank" rel="noopener noreferrer" aria-label="Download UniBlueprint on the App Store">
        <Brand k="apple" size={24} /><span><small>Download on the</small>App Store</span>
      </a>
      <a href={android} target="_blank" rel="noopener noreferrer" aria-label="Get UniBlueprint on Google Play">
        <Brand k="play" size={22} /><span><small>Get it on</small>Google Play</span>
      </a>
    </div>
  )
}

function Plaque({ name, color, leaders, body, label, sigSize }) {
  return (
    <details className="lk-team" style={{ '--tc': color }}>
      <summary>
        <div className="lk-plate">
          <div className="lk-pname">{label || name}</div>
          <div className="lk-sig" style={sigSize ? { fontSize: sigSize } : undefined}>{name}</div>
        </div>
        <span className="lk-tap">Who leads it<ChevronRight size={14} aria-hidden="true" /></span>
      </summary>
      <div className="lk-open">
        <p className="lk-led"><small>Led by</small>{names(leaders)}</p>
        <p className="lk-does">{body}</p>
      </div>
    </details>
  )
}

const CSS = `
.lk{--cream:#F5F0E8;--navy:#14243B;--mut:#B9C3D3;--navy-mut:#4A5A70;min-height:100vh;background:radial-gradient(1200px 640px at 50% -10%,#1E3C70 0%,#0B1730 62%);color:var(--cream);font-family:'DM Sans',system-ui,sans-serif;padding:44px 16px 64px}
.lk *{box-sizing:border-box}
.lk-wrap{max-width:520px;margin:0 auto}
.lk-top{text-align:center}
.lk-avatar{display:block;margin:0 auto;width:96px;height:96px;border-radius:50%;object-fit:cover;box-shadow:0 0 0 3px #0B1730,0 0 0 5px rgba(245,240,232,.85),0 14px 34px rgba(0,0,0,.45)}
.lk h1{font:400 30px/1.1 'DM Serif Display',Georgia,serif;margin:16px 0 4px}
.lk-handle{font-weight:600;font-size:14px;color:var(--mut)}
.lk-bio{font-size:16px;line-height:1.4;margin:10px auto 0;max-width:320px}
.lk-soc{display:flex;flex-wrap:wrap;gap:10px;justify-content:center;margin-top:18px}
.lk-soc a{width:42px;height:42px;border-radius:50%;display:flex;align-items:center;justify-content:center;background:var(--cream);color:var(--navy);text-decoration:none}
.lk-soc a:hover,.lk-soc a:focus-visible,.lk-stores a:focus-visible,.lk a.lk-card:hover,.lk a.lk-card:focus-visible,.lk a.lk-feat:hover,.lk a.lk-feat:focus-visible{outline:3px solid #fff;outline-offset:2px}
.lk-stores{display:flex;gap:10px;margin-top:26px}
.lk-stores a{flex:1;display:flex;align-items:center;justify-content:center;gap:10px;height:60px;padding:0 12px;border-radius:30px;background:var(--cream);color:var(--navy);text-decoration:none;box-shadow:0 8px 22px rgba(0,0,0,.3)}
.lk-stores a span{display:flex;flex-direction:column;line-height:1.1;font-weight:700;font-size:16px}
.lk-stores a small{font-weight:500;font-size:10.5px;color:var(--navy-mut)}
.lk-stack{display:flex;flex-direction:column;gap:12px;margin-top:14px}
.lk a.lk-feat{display:block;position:relative;height:210px;border-radius:24px;overflow:hidden;color:var(--cream);text-decoration:none;background:#0B1730 url('/images/weekly-issue-1-cover-photo.jpg') center 18%/cover;box-shadow:0 12px 30px rgba(0,0,0,.4)}
.lk-feat::after{content:"";position:absolute;inset:0;background:linear-gradient(rgba(5,12,24,0) 30%,rgba(5,12,24,.92))}
.lk-feat div{position:absolute;left:18px;right:18px;bottom:16px;z-index:1}
.lk-feat small{display:block;font:700 10px 'DM Sans',sans-serif;letter-spacing:.22em;color:#C9D3E4}
.lk-feat b{display:block;font:400 28px/1.1 'DM Serif Display',Georgia,serif;margin-top:4px}
.lk-feat span{display:inline-block;margin-top:10px;padding:8px 16px;border-radius:99px;background:var(--cream);color:var(--navy);font-weight:700;font-size:13px}
.lk a.lk-card{display:flex;align-items:center;gap:14px;padding:12px 14px;border-radius:20px;background:var(--cream);color:var(--navy);text-decoration:none;box-shadow:0 8px 22px rgba(0,0,0,.25)}
.lk-ic{flex:none;width:46px;height:46px;border-radius:14px;background:var(--navy);color:var(--cream);display:flex;align-items:center;justify-content:center}
.lk-card div{flex:1;min-width:0}
.lk-card b{display:block;font-size:16px}
.lk-card div span{display:block;font-size:13px;color:var(--navy-mut);margin-top:1px;line-height:1.35}
.lk-card svg.chev{flex:none;color:var(--navy-mut)}
.lk h2{font:400 24px/1.15 'DM Serif Display',Georgia,serif;margin:40px 0 4px;text-align:center}
.lk-lead{text-align:center;color:var(--mut);font-size:14.5px;line-height:1.5;margin:0 0 14px}
.lk-team{margin-top:14px}
.lk-team summary{list-style:none;cursor:pointer;display:block}
.lk-team summary::-webkit-details-marker{display:none}
.lk-team summary:focus-visible{outline:3px solid #fff;outline-offset:3px;border-radius:18px}
.lk-plate{position:relative;border-radius:18px;padding:22px 18px 14px;text-align:center;color:#F5F0E8;background:linear-gradient(160deg,#16294D,#0C1A36);box-shadow:0 12px 30px rgba(0,0,0,.4),inset 0 0 0 1px rgba(245,240,232,.18)}
.lk-plate::before{content:"";position:absolute;inset:8px;border-radius:12px;border:1px solid var(--tc);pointer-events:none}
.lk-pname{font:700 11px/1 'DM Sans',sans-serif;letter-spacing:.24em;text-transform:uppercase;color:var(--tc);filter:brightness(1.7)}
.lk-sig{font-family:'Mrs Saint Delafield','Homemade Apple',cursive;font-size:72px;line-height:1.05;margin-top:18px;padding:0 4px;transform:rotate(-3deg)}
.lk-tap{display:flex;align-items:center;justify-content:center;gap:2px;margin-top:8px;font-size:12px;font-weight:600;color:var(--mut)}
.lk-team[open] .lk-tap svg{transform:rotate(90deg)}
.lk-open{text-align:center;padding:6px 10px 0}
.lk-led{margin:0;font-size:16px;font-weight:700}
.lk-led small{display:block;font-weight:500;font-size:11.5px;letter-spacing:.14em;text-transform:uppercase;color:var(--mut);margin-bottom:2px}
.lk-does{margin:8px 6px 0;font-size:14.5px;line-height:1.5;color:var(--mut)}
.lk-foot{margin-top:44px;text-align:center;font-size:12.5px;color:var(--mut);line-height:1.7}
.lk-foot a{color:var(--mut);text-decoration:underline}
@media (max-width:380px){.lk-stores a span{font-size:14px}}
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
            <div className="lk-soc">
              {SOCIALS.map((s) => (
                <a key={s.key} href={s.href} target="_blank" rel="noopener noreferrer" aria-label={`UniBlueprint on ${s.label}`}><Brand k={s.key} size={19} /></a>
              ))}
            </div>
          </header>

          <StoreButtons />

          <nav className="lk-stack" aria-label="Links">
            <Link className="lk-feat" to="/weekly-blueprint" aria-label="The Weekly Blueprint, Issue 1, Ireland 2026">
              <div>
                <small>ISSUE 1 · IRELAND 2026</small>
                <b>The Weekly Blueprint</b>
                <span>Read it free</span>
              </div>
            </Link>
            {LINKS.map(({ label, sub, to, Icon }) => (
              <Link key={to} className="lk-card" to={to}>
                <span className="lk-ic"><Icon size={22} aria-hidden="true" /></span>
                <div><b>{label}</b><span>{sub}</span></div>
                <ChevronRight className="chev" size={20} aria-hidden="true" />
              </Link>
            ))}
          </nav>

          <h2>The five teams</h2>
          <p className="lk-lead">Tap a plaque to see who leads the team.</p>
          <Plaque name="UniBlueprint" sigSize={50} label="UniBlueprint Limited" color="#9FB3D6" leaders={['Desmond', 'Ross']} body="Started after a conversation at a birthday dinner in Belfast. Desmond is the founder and Ross is the Co-Director." />
          {TEAMS.map((t) => <Plaque key={t.name} {...t} />)}

          <footer className="lk-foot">
            UniBlueprint Limited<br />
            <Link to="/privacy">Privacy</Link> · <Link to="/terms">Terms</Link>
          </footer>
        </main>
      </div>
    </>
  )
}
