import { Helmet } from 'react-helmet-async'
import { Link } from 'react-router-dom'
import { useLaunch } from '../../config/useLaunch'
import '../../components/newlook/newlook.css'

// One page for every bio, poster and QR code: uniblueprint.ie/links
// The store buttons follow the launch switch in app_flags (via useLaunch), so they are never
// out of step with the real store links. Leaders are the names already public on /about. The five
// teams are always listed in this order: Outreach, Marketing, Finance, Tech, Legal.
const HANDLE = 'uniblueprint26'
const APP_STORE = 'https://apps.apple.com/ie/app/id6841933019'
const GOOGLE_PLAY = 'https://play.google.com/store/apps/details?id=com.uniblueprint.app'

// Both buttons are always real links. The launch switch can change where they point, but they never
// go dead. Cream UBP buttons with the Apple and Google Play logos.
const APPLE_VB = '0 0 384 512'
const APPLE_D = "M318.7 268.7c-.2-36.7 16.4-64.4 50-84.8-18.8-26.9-47.2-41.7-84.7-44.6-35.5-2.8-74.3 20.7-88.5 20.7-15 0-49.4-19.7-76.4-19.7C63.3 141.2 4 184.8 4 273.5q0 39.3 14.4 81.2c12.8 36.7 59 126.7 107.2 125.2 25.2-.6 43-17.9 75.8-17.9 31.8 0 48.3 17.9 76.4 17.9 48.6-.7 90.4-82.5 102.6-119.3-65.2-30.7-61.7-90-61.7-91.9zm-56.6-164.2c27.3-32.4 24.8-61.9 24-72.5-24.1 1.4-52 16.4-67.9 34.9-17.5 19.8-27.8 44.3-25.6 71.9 26.1 2 49.9-11.4 69.5-34.3z"
const PLAY_VB = '0 0 512 512'
const PLAY_D = "M325.3 234.3L104.6 13l280.8 161.2-60.1 60.1zM47 0C34 6.8 25.3 19.2 25.3 35.3v441.3c0 16.1 8.7 28.5 21.7 35.3l256.6-256L47 0zm425.2 225.6l-58.9-34.1-65.7 64.5 65.7 64.5 60.1-34.1c18-14.3 18-46.5-1.2-60.8zM104.6 499l280.8-161.2-60.1-60.1L104.6 499z"

function Logo({ vb, d }) {
  return <svg viewBox={vb} width="22" height="22" fill="currentColor" aria-hidden="true"><path d={d} /></svg>
}

function StoreButtons() {
  const { state } = useLaunch()
  const ios = state.ios.href || APP_STORE
  const android = state.android.href || GOOGLE_PLAY
  return (
    <div className="lk-stores">
      <a href={ios} target="_blank" rel="noopener noreferrer" aria-label="Download UniBlueprint on the App Store">
        <Logo vb={APPLE_VB} d={APPLE_D} /><span><small>Download on the</small>App Store</span>
      </a>
      <a href={android} target="_blank" rel="noopener noreferrer" aria-label="Get UniBlueprint on Google Play">
        <Logo vb={PLAY_VB} d={PLAY_D} /><span><small>Get it on</small>Google Play</span>
      </a>
    </div>
  )
}

const SOCIALS = [
  { label: 'Instagram', href: `https://www.instagram.com/${HANDLE}` },
  { label: 'TikTok', href: `https://www.tiktok.com/@${HANDLE}` },
  { label: 'YouTube', href: `https://www.youtube.com/@${HANDLE}` },
  { label: 'LinkedIn', href: `https://www.linkedin.com/company/${HANDLE}` },
  { label: 'X', href: `https://x.com/${HANDLE}` },
  { label: 'Facebook', href: `https://www.facebook.com/${HANDLE}` },
  { label: 'Snapchat', href: `https://www.snapchat.com/add/${HANDLE}` },
]

const LINKS = [
  { label: 'The Weekly Blueprint', sub: 'Issue 1, Ireland 2026. Read it free, and vote in the UBP Awards in the app.', to: '/weekly-blueprint' },
  { label: 'Join a UBP team', sub: 'Five teams. Real work, a team lead and a mentor.', to: '/join-team' },
  { label: 'Placements', sub: 'For colleges and students.', to: '/placements' },
  { label: 'Partner with us', sub: 'For businesses.', to: '/for-businesses' },
  { label: 'Our website', sub: 'uniblueprint.ie', to: '/' },
]

const TEAMS = [
  { name: 'Outreach', color: '#2F7F6F', leaders: ['Sienna', 'Fabz'], body: 'Community, campus growth and partnerships. Event planning, and building relationships with colleges, student groups and business partners.' },
  { name: 'Marketing', color: '#C24A5E', leaders: ['Ethan', 'Bene', 'Elizabeth', 'Alex'], body: 'Brand and creative, content and social media, and digital campaigns, across creative, digital and content.' },
  { name: 'Finance', color: '#B4572F', leaders: ['Wami'], body: 'Budgeting and financial planning, reporting, and partner payments for a young company.' },
  { name: 'Tech', color: '#5B4B8A', leaders: ['Tayyab', 'Eman', 'Zafir', 'Aidan'], body: 'Building and improving the live app and platform: features, testing, security, databases and infrastructure.' },
  { name: 'Legal', color: '#4F7DB8', leaders: ['Basmali', 'Rachel'], body: 'Data protection, contracts, terms and policies for a platform that holds student data.' },
]

function names(list) {
  if (list.length === 1) return list[0]
  return `${list.slice(0, -1).join(', ')} and ${list[list.length - 1]}`
}

const CSS = `
.lk{--bg:#0B1730;--ink:#F5F0E8;--mut:#B9C3D3;--cream:#F5F0E8;--navy:#14243B;--navy-mut:#4A5A70;min-height:100vh;background:radial-gradient(1200px 600px at 50% -10%,#1B3566 0%,#0B1730 60%);color:var(--ink);font-family:'DM Sans',system-ui,sans-serif;padding:40px 18px 64px}
.lk *{box-sizing:border-box}
.lk-wrap{max-width:560px;margin:0 auto}
.lk-top{text-align:center}
.lk-icon{display:block;margin:0 auto;width:84px;height:84px;border-radius:20px;box-shadow:0 10px 30px rgba(0,0,0,.35)}
.lk h1{font:400 38px/1.1 'DM Serif Display',Georgia,serif;margin:18px 0 6px}
.lk-tag{font-size:17px;color:var(--mut);margin:0}
.lk-handle{display:inline-block;margin-top:10px;font-weight:600;font-size:14px;color:var(--mut)}
.lk h2{font:400 26px/1.15 'DM Serif Display',Georgia,serif;margin:44px 0 6px;text-align:center}
.lk-lead{text-align:center;color:var(--mut);font-size:15px;line-height:1.5;margin:0 0 18px}
.lk-get{margin-top:28px;display:flex;justify-content:center}
.lk-stores{display:flex;gap:12px;flex-wrap:wrap;justify-content:center;width:100%}
.lk-stores a{flex:1 1 200px;max-width:260px;display:flex;align-items:center;justify-content:center;gap:12px;height:60px;padding:0 20px;border-radius:30px;background:var(--cream);color:var(--navy);text-decoration:none;box-shadow:0 6px 18px rgba(0,0,0,.28)}
.lk-stores a span{display:flex;flex-direction:column;line-height:1.1;font-weight:700;font-size:18px}
.lk-stores a small{font-weight:500;font-size:11px;color:var(--navy-mut)}
.lk-stores a:focus-visible{outline:3px solid #fff;outline-offset:3px}
.lk-links{display:flex;flex-direction:column;gap:10px;margin-top:26px}
.lk a.lk-btn{display:block;padding:15px 20px;border-radius:18px;background:var(--cream);color:var(--navy);text-decoration:none;box-shadow:0 6px 18px rgba(0,0,0,.22)}
.lk a.lk-btn b{display:block;font-size:16px;color:var(--navy)}
.lk a.lk-btn span{display:block;font-size:13.5px;color:var(--navy-mut);margin-top:2px;line-height:1.4}
.lk-btn:hover,.lk-btn:focus-visible{outline:3px solid #fff;outline-offset:2px}
.lk-soc{display:flex;flex-wrap:wrap;gap:8px;justify-content:center;margin-top:18px}
.lk-soc a{padding:10px 18px;border-radius:999px;background:var(--cream);color:var(--navy);font-weight:600;font-size:14px;text-decoration:none}
.lk-soc a:hover,.lk-soc a:focus-visible{outline:3px solid #fff;outline-offset:2px}
.lk-plaques{display:flex;flex-direction:column;gap:22px;margin-top:22px}
.lk-plq{text-align:center}
.lk-plate{position:relative;border-radius:18px;padding:22px 18px 20px;color:#F5F0E8;background:linear-gradient(160deg,#16294D,#0C1A36);box-shadow:0 14px 34px rgba(0,0,0,.4),inset 0 0 0 1px rgba(245,240,232,.18)}
.lk-plate::before{content:"";position:absolute;inset:8px;border-radius:12px;border:1px solid var(--tc);opacity:.85;pointer-events:none}
.lk-pname{font:700 12px/1 'DM Sans',sans-serif;letter-spacing:.22em;text-transform:uppercase;color:var(--tc);filter:brightness(1.7)}
.lk-sigs{display:grid;gap:4px 18px;margin:12px 0 4px;grid-template-columns:repeat(2,1fr)}
.lk-sigs.one{grid-template-columns:1fr}
.lk-sig{font-family:'Mrs Saint Delafield','Homemade Apple',cursive;font-size:44px;line-height:1.05;color:#F5F0E8;transform:rotate(-3deg);padding:2px 0}
.lk-led{margin:12px 6px 0;font-size:15px;font-weight:600}
.lk-led small{display:block;font-weight:500;font-size:12px;letter-spacing:.12em;text-transform:uppercase;color:var(--mut);margin-bottom:2px}
.lk-does{margin:8px 8px 0;font-size:14.5px;line-height:1.5;color:var(--mut)}
.lk-founder .lk-sig{font-size:56px}
.lk-wall{margin-top:22px;border-radius:22px;padding:24px 14px 22px;background:#0A1428;color:#F5F0E8;box-shadow:inset 0 0 0 1px rgba(245,240,232,.12),0 14px 34px rgba(8,16,34,.28)}
.lk-wall h3{font:400 28px/1.1 'DM Serif Display',Georgia,serif;margin:0;text-align:center}
.lk-wall p.cap{font:700 11px/1 'DM Sans',sans-serif;letter-spacing:.24em;text-transform:uppercase;text-align:center;color:#9FB3D6;margin:0 0 10px}
.lk-wall p.sub{text-align:center;font-size:14.5px;line-height:1.5;color:#C9D3E4;margin:10px 8px 20px}
.lk-frames{display:grid;grid-template-columns:repeat(2,1fr);gap:18px 14px}
.lk-frame{text-align:center}
.lk-art{aspect-ratio:4/5;border-radius:4px;padding:9px;background:#1B2B4E;box-shadow:0 8px 18px rgba(0,0,0,.45),inset 0 0 0 2px rgba(245,240,232,.22)}
.lk-mat{height:100%;border-radius:2px;background:var(--tc);display:flex;align-items:center;justify-content:center;flex-direction:column;gap:6px;box-shadow:inset 0 0 0 1px rgba(255,255,255,.25);background-image:radial-gradient(rgba(255,255,255,.16) 1.4px,transparent 1.6px);background-size:16px 16px}
.lk-mat b{font:400 34px/1 'DM Serif Display',Georgia,serif;color:#fff}
.lk-mat i{font:600 10px/1 'DM Sans',sans-serif;letter-spacing:.2em;text-transform:uppercase;color:rgba(255,255,255,.85);font-style:normal}
.lk-frame:last-child:nth-child(odd){grid-column:1/-1;width:calc(50% - 7px);margin:0 auto}
.lk-tag2{margin-top:9px;font:700 10.5px/1.3 'DM Sans',sans-serif;letter-spacing:.18em;text-transform:uppercase;color:#C9D3E4}
.lk-foot{margin-top:48px;text-align:center;font-size:12.5px;color:var(--mut);line-height:1.6}
.lk-foot a{color:var(--mut);text-decoration:underline}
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
            <img className="lk-icon" src="/icon-192.png" alt="UniBlueprint" width="84" height="84" />
            <h1>UniBlueprint</h1>
            <p className="lk-tag">The structure behind your success.</p>
            <span className="lk-handle">@{HANDLE}</span>
          </header>

          <div className="lk-get"><StoreButtons /></div>

          <nav className="lk-links" aria-label="Links">
            {LINKS.map((l) => (
              <Link key={l.to} className="lk-btn" to={l.to}><b>{l.label}</b><span>{l.sub}</span></Link>
            ))}
          </nav>

          <h2>Follow us</h2>
          <div className="lk-soc">
            {SOCIALS.map((s) => (
              <a key={s.label} href={s.href} target="_blank" rel="noopener noreferrer">{s.label}</a>
            ))}
          </div>

          <h2>The five teams</h2>
          <p className="lk-lead">Every team is led by students and young people who use the thing they build.</p>
          <div className="lk-plaques">
            <div className="lk-plq lk-founder">
              <div className="lk-plate" style={{ '--tc': '#9FB3D6' }}>
                <div className="lk-pname" style={{ color: '#9FB3D6' }}>UniBlueprint Limited</div>
                <div className="lk-sigs one"><span className="lk-sig">Desmond</span></div>
              </div>
              <p className="lk-led"><small>Founded by</small>Desmond</p>
              <p className="lk-does">Started this whole adventure after a conversation at a birthday dinner in Belfast, and brought the team together.</p>
            </div>
            {TEAMS.map((t) => (
              <div className="lk-plq" key={t.name}>
                <div className="lk-plate" style={{ '--tc': t.color }}>
                  <div className="lk-pname">{t.name}</div>
                  <div className={`lk-sigs${t.leaders.length === 1 ? ' one' : ''}`}>
                    {t.leaders.map((n) => <span className="lk-sig" key={n}>{n}</span>)}
                  </div>
                </div>
                <p className="lk-led"><small>Led by</small>{names(t.leaders)}</p>
                <p className="lk-does">{t.body}</p>
              </div>
            ))}
          </div>

          <section className="lk-wall" aria-label="UBP Placement 001">
            <p className="cap">The gallery</p>
            <h3>UBP Placement 001</h3>
            <p className="sub">Our first placement cohort. Real work on the live app and platform, with a team lead and a mentor. This wall fills as each student starts.</p>
            <div className="lk-frames">
              {TEAMS.map((t) => (
                <div className="lk-frame" key={t.name}>
                  <div className="lk-art" style={{ '--tc': t.color }}>
                    <div className="lk-mat"><b>001</b><i>{t.name}</i></div>
                  </div>
                  <div className="lk-tag2">Placement 001<br />{t.name}</div>
                </div>
              ))}
            </div>
          </section>

          <footer className="lk-foot">
            UniBlueprint Limited<br />
            <Link to="/privacy">Privacy</Link> · <Link to="/terms">Terms</Link>
          </footer>
        </main>
      </div>
    </>
  )
}
