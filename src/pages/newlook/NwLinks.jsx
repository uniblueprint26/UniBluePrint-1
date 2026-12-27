import { useState } from 'react'
import { Helmet } from 'react-helmet-async'
import { Link } from 'react-router-dom'
import { ArrowUpRight, Check, ChevronDown, ChevronRight, Copy, FileText, Heart, Mail, Newspaper, Share2, TrendingUp, Users } from 'lucide-react'
import { useLaunch } from '../../config/useLaunch'
import { useAppFlag } from '../../lib/appFlags'
import { ICONS } from './linksIcons'

// One page for every bio, poster and QR code: uniblueprint.ie/links
// Layout: the UBP mark and the tagline, then four glass groups: Get the app, Follow us (one row
// that opens to email first, then the socials), Explore (Weekly Blueprint, Join a UBP team which opens
// to the five teams) and Get involved. Store links follow the launch switch in app_flags (via useLaunch) and fall back to
// the real store pages, so they never go dead. The five teams are always listed in this order:
// Outreach, Marketing, Finance, Tech, Legal. No team leaders on this page.
const HANDLE = 'uniblueprint26'
const EMAIL = 'uniblueprint26@gmail.com'
const APP_STORE = 'https://apps.apple.com/ie/app/id6841933019'
const GOOGLE_PLAY = 'https://play.google.com/store/apps/details?id=com.uniblueprint.app'

const SOCIALS = [
  { key: 'instagram', label: 'Instagram', href: `https://www.instagram.com/${HANDLE}` },
  { key: 'tiktok', label: 'TikTok', href: `https://www.tiktok.com/@${HANDLE}` },
  { key: 'youtube', label: 'YouTube', href: `https://www.youtube.com/@${HANDLE}` },
  { key: 'linkedin', label: 'LinkedIn', href: `https://www.linkedin.com/company/${HANDLE}` },
  { key: 'x', label: 'X', href: `https://x.com/${HANDLE}` },
  { key: 'facebook', label: 'Facebook', href: `https://www.facebook.com/${HANDLE}` },
  { key: 'priority', icon: 'instagram', label: 'Priority Events', note: '@priorityevents.ie on Instagram', href: 'https://www.instagram.com/priorityevents.ie' },
]

const TEAMS = [
  { name: 'Outreach', color: '#2F7F6F', body: 'Take UBP into colleges, clubs and businesses. You pitch, build real relationships and open doors.', fit: 'sales, events, business, communications' },
  { name: 'Marketing', color: '#C24A5E', body: 'Make UBP impossible to miss. You run real campaigns and create content people actually share.', fit: 'media, design, social, content, creative work' },
  { name: 'Finance', color: '#B4572F', body: 'Keep the money honest. You work on real budgets, reports and partner payments.', fit: 'accounting, business, economics, data' },
  { name: 'Tech', color: '#5B4B8A', body: 'Build the app in your hand. You ship features, protect data and learn how a live product runs.', fit: 'computing, software, data, cyber security' },
  { name: 'Legal', color: '#4F7DB8', body: 'Keep your data safe and the rules clear. You handle real contracts, terms and privacy.', fit: 'law, compliance, policy, business' },
]

function Brand({ k, size = 20 }) {
  const i = ICONS[k]
  return <svg viewBox={i.vb} width={size} height={size} fill="currentColor" aria-hidden="true"><path d={i.d} /></svg>
}

function Row({ to, href, icon, title, note, label }) {
  const inner = (
    <>
      <span className="lk-ri">{icon}</span>
      <span className="lk-rt"><b>{title}</b>{note && <small>{note}</small>}</span>
      <ChevronRight className="lk-rc" size={18} aria-hidden="true" />
    </>
  )
  if (href) {
    return <a className="lk-row" href={href} target="_blank" rel="noopener noreferrer" aria-label={label}>{inner}</a>
  }
  return <Link className="lk-row" to={to}>{inner}</Link>
}

function StoreRows() {
  const { state } = useLaunch()
  return (
    <>
      <Row href={state.ios.href || APP_STORE} icon={<Brand k="apple" size={18} />} title="Download on the App Store" label="Download UniBlueprint on the App Store" />
      <Row href={state.android.href || GOOGLE_PLAY} icon={<Brand k="play" size={18} />} title="Get it on Google Play" label="Get UniBlueprint on Google Play" />
    </>
  )
}

function JoinTeam() {
  return (
    <details className="lk-join" open>
      <summary className="lk-row">
        <span className="lk-ri"><Users size={18} aria-hidden="true" /></span>
        <span className="lk-rt"><b>Join a UBP team</b></span>
        <ChevronDown className="lk-rc lk-turn" size={18} aria-hidden="true" />
      </summary>
      <div className="lk-teams">
        <p className="lk-intro">Free to join. Hands on from day one. Real work on a live product, for students, apprentices and workers.</p>
        <ul>
          {TEAMS.map((t) => (
            <li key={t.name} style={{ '--tc': t.color }}>
              <b>{t.name}</b>
              <span>{t.body}</span>
              <em>Good if you like: {t.fit}</em>
            </li>
          ))}
        </ul>
        <Link className="lk-go" to="/join-team">See the roles and join</Link>
      </div>
    </details>
  )
}

// The social links and email can be changed without a deploy: put a JSON row in public.app_flags with
// key links_socials, for example {"instagram":"https://www.instagram.com/name","email":"hi@example.com"}.
// Only https links and a plain email address are used. Anything else is ignored, and the defaults
// above apply, so a bad value can never break the page.
function useSocials() {
  const { value } = useAppFlag('links_socials', null)
  const o = value && typeof value === 'object' && !Array.isArray(value) ? value : {}
  const okUrl = (u) => typeof u === 'string' && /^https:\/\/[^\s]+$/i.test(u.trim())
  const okMail = (m) => typeof m === 'string' && /^[^\s@<>"']+@[^\s@<>"']+\.[^\s@<>"']+$/.test(m.trim())
  return {
    socials: SOCIALS.map((x) => ({ ...x, href: okUrl(o[x.key]) ? o[x.key].trim() : x.href })),
    email: okMail(o.email) ? o.email.trim() : EMAIL,
  }
}

function Follow() {
  const { socials, email } = useSocials()
  const [copied, setCopied] = useState(false)
  const copyEmail = async () => {
    try {
      await navigator.clipboard.writeText(email)
      setCopied(true)
      setTimeout(() => setCopied(false), 2200)
    } catch {
      window.location.href = `mailto:${email}`
    }
  }
  return (
    <details className="lk-join lk-follow">
      <summary className="lk-row">
        <span className="lk-ri"><Share2 size={18} aria-hidden="true" /></span>
        <span className="lk-rt"><b>Socials and email</b></span>
        <ChevronDown className="lk-rc lk-turn" size={18} aria-hidden="true" />
      </summary>
      <div className="lk-links">
        <button type="button" className="lk-row lk-copy" onClick={copyEmail} aria-label={`Copy our email address, ${email}`}>
          <span className="lk-ri"><Mail size={19} aria-hidden="true" /></span>
          <span className="lk-rt"><b>Email</b><small>{copied ? 'Copied' : email}</small></span>
          {copied ? <Check className="lk-rc" size={17} aria-hidden="true" /> : <Copy className="lk-rc" size={17} aria-hidden="true" />}
          <span className="lk-sr" role="status">{copied ? 'Email address copied' : ''}</span>
        </button>
        {socials.map((s) => (
          <a key={s.key} className="lk-row" href={s.href} target="_blank" rel="noopener noreferrer" aria-label={s.note ? `${s.label}, ${s.note}` : `UniBlueprint on ${s.label}`}>
            <span className="lk-ri"><Brand k={s.icon || s.key} size={17} /></span>
            <span className="lk-rt"><b>{s.label}</b>{s.note && <small>{s.note}</small>}</span>
            <ArrowUpRight className="lk-rc" size={17} aria-hidden="true" />
          </a>
        ))}
      </div>
    </details>
  )
}

const CSS = `
.lk{--cream:#F5F0E8;--navy:#14243B;--mut:#B9C3D3;min-height:100vh;background:radial-gradient(560px 360px at 50% -4%,#1B3566 0%,#0B1730 62%) #0B1730;color:var(--cream);font-family:'DM Sans',system-ui,sans-serif;padding:28px 16px 48px}
.lk *{box-sizing:border-box}
.lk-wrap{max-width:420px;margin:0 auto}
.lk-top{position:relative;text-align:center;margin-bottom:6px}
.lk-top::before{content:'';position:absolute;left:50%;top:-30px;width:300px;height:190px;transform:translateX(-50%);background:radial-gradient(closest-side,rgba(120,160,235,.30),rgba(120,160,235,0));filter:blur(8px);pointer-events:none;animation:lkGlow 6s ease-in-out infinite}
.lk-top>*{position:relative}
.lk-mark{display:block;margin:0 auto;width:120px;height:auto;filter:drop-shadow(0 6px 18px rgba(0,0,0,.45))}
.lk-bio{font-size:14px;line-height:1.4;margin:8px auto 0;max-width:320px;letter-spacing:.03em;opacity:.92}
.lk-sr{position:absolute;width:1px;height:1px;overflow:hidden;clip:rect(0 0 0 0);white-space:nowrap}
.lk-label{margin:20px 0 7px;text-align:center;font:700 11px/1 'DM Sans',sans-serif;letter-spacing:.26em;text-transform:uppercase;color:var(--mut);display:flex;align-items:center;gap:12px}
.lk-label::before,.lk-label::after{content:'';flex:1;height:1px;background:linear-gradient(90deg,rgba(245,240,232,0),rgba(245,240,232,.28))}
.lk-label::after{background:linear-gradient(270deg,rgba(245,240,232,0),rgba(245,240,232,.28))}
.lk-group{display:block;border-radius:18px;position:relative;border:1px solid rgba(245,240,232,.34);background:linear-gradient(180deg,rgba(245,240,232,.11),rgba(245,240,232,.03));box-shadow:inset 0 1px 0 rgba(255,255,255,.22),0 10px 30px rgba(0,0,0,.35);-webkit-backdrop-filter:blur(10px);backdrop-filter:blur(10px);overflow:hidden}
.lk-group::after{content:'';position:absolute;top:0;bottom:0;left:-60%;width:40%;background:linear-gradient(100deg,rgba(255,255,255,0),rgba(255,255,255,.07),rgba(255,255,255,0));transform:skewX(-18deg);pointer-events:none;animation:lkSheen 1.6s ease-out 1s 1 both}
.lk-group>*+*{border-top:1px solid rgba(245,240,232,.16)}
.lk .lk-row{display:flex;align-items:center;gap:12px;min-height:52px;padding:7px 14px;color:var(--cream);text-decoration:none;cursor:pointer;list-style:none}
.lk-ri{display:flex;flex:none;width:22px;justify-content:center}
.lk-rt{flex:1;display:flex;flex-direction:column;gap:1px;line-height:1.25}
.lk-rt b{font-size:15px;font-weight:700}
.lk-rt small{font-size:12.5px;color:var(--mut)}
.lk-hd{display:flex;flex-direction:column;align-items:center;gap:3px;padding:12px 14px 10px;text-align:center}
.lk-hd b{font-size:16px;font-weight:700}
.lk-hd small{font-size:12.5px;color:var(--mut)}
.lk-store .lk-row{min-height:54px}
.lk::after{content:'';position:fixed;inset:0;pointer-events:none;opacity:.07;mix-blend-mode:overlay;background-image:url("data:image/svg+xml;utf8,<svg xmlns='http://www.w3.org/2000/svg' width='160' height='160'><filter id='n'><feTurbulence type='fractalNoise' baseFrequency='.9' numOctaves='2' stitchTiles='stitch'/><feColorMatrix values='0 0 0 0 1 0 0 0 0 1 0 0 0 0 1 0 0 0 1 0'/></filter><rect width='160' height='160' filter='url(%23n)'/></svg>")}
.lk-rc{flex:none;opacity:.65}
.lk .lk-row:hover,.lk .lk-row:focus-visible,.lk-go:hover,.lk-go:focus-visible{outline:3px solid #fff;outline-offset:-3px}
.lk-join summary::-webkit-details-marker{display:none}
.lk-turn{transition:transform .2s}
.lk-join[open] .lk-turn{transform:rotate(180deg)}
.lk .lk-copy{width:100%;background:none;border:0;font:inherit;text-align:left}
.lk-links{border-top:1px solid rgba(245,240,232,.16);background:rgba(245,240,232,.04)}
.lk-links>*+*{border-top:1px solid rgba(245,240,232,.12)}
.lk-teams{padding:2px 16px 16px;border-top:1px solid rgba(245,240,232,.16);background:rgba(245,240,232,.04)}
.lk-intro{margin:10px 0 2px;font-size:13.5px;line-height:1.45;font-weight:700;color:var(--cream)}
.lk-teams em{grid-column:2;font-style:normal;font-size:12.5px;line-height:1.4;color:var(--cream);opacity:.8;margin-top:4px}
.lk-teams ul{list-style:none;margin:0;padding:0}
.lk-teams li{padding:11px 0;border-bottom:1px solid rgba(245,240,232,.14);display:grid;grid-template-columns:12px 1fr;column-gap:10px;align-items:start}
.lk-teams li::before{content:"";width:10px;height:10px;border-radius:50%;background:var(--tc);margin-top:5px;grid-row:1/3}
.lk-teams b{font-size:15px}
.lk-teams li span{font-size:13.5px;line-height:1.45;color:var(--mut);grid-column:2}
.lk .lk-go{display:flex;align-items:center;justify-content:center;min-height:44px;margin-top:12px;border-radius:22px;border:1px solid rgba(245,240,232,.55);background:rgba(245,240,232,.1);color:var(--cream);font-weight:700;font-size:14.5px;text-decoration:none}
.lk-foot{margin-top:30px;text-align:center;font-size:12.5px;color:var(--mut);line-height:1.7}
.lk-foot a{color:var(--mut);text-decoration:underline}
@media (max-width:370px){.lk-rt b{font-size:14.5px}}
@keyframes lkGlow{0%,100%{opacity:.7}50%{opacity:1}}
@keyframes lkSheen{from{left:-60%}to{left:130%}}
@keyframes lkIn{from{opacity:0;transform:translateY(12px)}to{opacity:1;transform:none}}
@keyframes lkOpen{from{opacity:0;transform:translateY(-6px)}to{opacity:1;transform:none}}
.lk-wrap>*{animation:lkIn .6s cubic-bezier(.2,.7,.2,1) both}
.lk-wrap>*:nth-child(2){animation-delay:.08s}.lk-wrap>*:nth-child(3){animation-delay:.14s}.lk-wrap>*:nth-child(4){animation-delay:.2s}.lk-wrap>*:nth-child(5){animation-delay:.26s}.lk-wrap>*:nth-child(6){animation-delay:.32s}.lk-wrap>*:nth-child(7){animation-delay:.38s}.lk-wrap>*:nth-child(8){animation-delay:.44s}.lk-wrap>*:nth-child(9){animation-delay:.5s}
.lk-join[open]>.lk-teams,.lk-join[open]>.lk-links{animation:lkOpen .28s ease both}
.lk .lk-row{transition:background-color .15s}
.lk .lk-row:active{background:rgba(245,240,232,.12)}
@media (prefers-reduced-motion:reduce){.lk-top::before,.lk-group::after{animation:none}.lk-group::after{display:none}.lk-turn,.lk .lk-row{transition:none}.lk-wrap>*,.lk-join[open]>.lk-teams,.lk-join[open]>.lk-links{animation:none}}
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

          <p className="lk-label">Get the app</p>
          <nav className="lk-group lk-store" aria-label="Get the app">
            <div className="lk-hd"><b>Get UniBlueprint</b><small>Free on iPhone and Android</small></div>
            <StoreRows />
          </nav>

          <p className="lk-label">Follow us</p>
          <nav className="lk-group" aria-label="Follow us"><Follow /></nav>

          <p className="lk-label">Explore</p>
          <nav className="lk-group" aria-label="Explore">
            <Row to="/weekly-blueprint" icon={<Newspaper size={18} aria-hidden="true" />} title="The Weekly Blueprint" />
            <JoinTeam />
          </nav>

          <p className="lk-label">Get involved</p>
          <nav className="lk-group" aria-label="Get involved">
            <Row to="/placements" icon={<FileText size={18} aria-hidden="true" />} title="Enroll in our placement" note="(for colleges)" />
            <Row to="/join#coach-form" icon={<TrendingUp size={18} aria-hidden="true" />} title="Become an Elevation coach" note="(for coaches)" />
            <Row to="/for-businesses" icon={<Heart size={18} aria-hidden="true" />} title="Become a Lifestyle partner" note="(for businesses)" />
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
