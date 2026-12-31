import { Helmet } from 'react-helmet-async'
import { Link, useSearchParams } from 'react-router-dom'
import { ChevronRight } from 'lucide-react'
import { useLaunch } from '../../config/useLaunch'
import { ICONS } from './linksIcons'

// A quick page with both store buttons: uniblueprint.ie/app
// Unlike /get it never redirects, so it is safe to share as one link to "download UBP".
// Store links follow the launch switch in app_flags (via useLaunch) and fall back to the real store
// pages, so they never go dead.
const APP_STORE = 'https://apps.apple.com/ie/app/id6841933019'
const GOOGLE_PLAY = 'https://play.google.com/store/apps/details?id=com.uniblueprint.app'

function Brand({ k, size = 18 }) {
  const i = ICONS[k]
  return <svg viewBox={i.vb} width={size} height={size} fill="currentColor" aria-hidden="true"><path d={i.d} /></svg>
}

const CSS = `
.ap{--cream:#F5F0E8;--mut:#B9C3D3;min-height:100vh;background:radial-gradient(560px 360px at 50% -4%,#1B3566 0%,#0B1730 62%) #0B1730;color:var(--cream);font-family:'DM Sans',system-ui,sans-serif;padding:28px 16px 48px;display:flex;flex-direction:column;align-items:center}
.ap *{box-sizing:border-box}
.ap-wrap{width:100%;max-width:420px;padding-top:6vh}
.ap-top{text-align:center}
.ap-mark{display:block;margin:0 auto;width:120px;height:auto;filter:drop-shadow(0 6px 18px rgba(0,0,0,.45))}
.ap-bio{font-size:14px;line-height:1.4;margin:8px auto 0;letter-spacing:.03em;opacity:.92}
.ap-sr{position:absolute;width:1px;height:1px;overflow:hidden;clip:rect(0 0 0 0);white-space:nowrap}
.ap-card{margin-top:26px;border-radius:18px;border:1px solid rgba(245,240,232,.34);background:linear-gradient(180deg,rgba(245,240,232,.11),rgba(245,240,232,.03));box-shadow:inset 0 1px 0 rgba(255,255,255,.22),0 10px 30px rgba(0,0,0,.35);-webkit-backdrop-filter:blur(10px);backdrop-filter:blur(10px);overflow:hidden}
.ap-note{display:flex;flex-direction:column;gap:6px;padding:18px 16px;text-align:center}
.ap-note b{font-size:18px}
.ap-note span{font-size:14.5px;line-height:1.45;color:var(--mut)}
.ap-note a{margin-top:4px;font-size:14px;color:var(--cream);text-decoration:underline}
.ap-hd{display:flex;flex-direction:column;align-items:center;gap:3px;padding:14px 14px 12px;text-align:center}
.ap-hd b{font-size:16px}
.ap-hd small{font-size:12.5px;color:var(--mut)}
.ap .ap-row{display:flex;align-items:center;gap:12px;min-height:58px;padding:7px 16px;color:var(--cream);text-decoration:none;border-top:1px solid rgba(245,240,232,.16)}
.ap-ri{display:flex;flex:none;width:22px;justify-content:center}
.ap-rt{flex:1;font-size:15px;font-weight:700}
.ap-rc{flex:none;opacity:.65}
.ap .ap-row:active{background:rgba(245,240,232,.12)}
.ap .ap-row:hover,.ap .ap-row:focus-visible{outline:3px solid #fff;outline-offset:-3px}
.ap-more{margin-top:22px;text-align:center;font-size:13.5px}
.ap-more a{color:var(--mut);text-decoration:underline}
`

// Read once, before the sign in library tidies the address bar.
const landedHash = typeof window === 'undefined' ? '' : window.location.hash

export default function NwApp() {
  const { state } = useLaunch()
  const [params] = useSearchParams()
  // The confirm email lands here. An old or used link comes back with an error in the address.
  const confirmed = params.get('confirmed') === '1'
  const expired = confirmed && (params.has('error') || /[#&]error=/.test(landedHash))
  return (
    <>
      <Helmet>
        <title>Get UniBlueprint</title>
        <meta name="robots" content="noindex" />
        <meta name="description" content="Download the UniBlueprint app on the App Store or Google Play. Free to download." />
      </Helmet>
      <style>{CSS}</style>
      <div className="ap nw-root">
        <main className="ap-wrap">
          <header className="ap-top">
            <h1 className="ap-sr">UniBlueprint</h1>
            <img className="ap-mark" src="/images/ubp-mark.png" alt="UBP" width="120" height="60" />
            <p className="ap-bio">The structure behind your success.</p>
          </header>
          {confirmed && (
            <section className="ap-card ap-note" role="status">
              <b>{expired ? 'This link has been used or is too old' : 'Your email is confirmed'}</b>
              <span>{expired
                ? 'You may already be confirmed. Go back to the UniBlueprint app and sign in. If that does not work, ask for a new link in the app.'
                : 'You are all set. Go back to the UniBlueprint app and sign in.'}</span>
              <Link to="/sign-in">Sign in on the website</Link>
            </section>
          )}
          <nav className="ap-card" aria-label="Download UniBlueprint">
            <div className="ap-hd"><b>{confirmed ? 'Need the app?' : 'Get UniBlueprint'}</b><small>Free on iPhone and Android</small></div>
            <a className="ap-row" href={state.ios.href || APP_STORE} target="_blank" rel="noopener noreferrer" aria-label="Download UniBlueprint on the App Store">
              <span className="ap-ri"><Brand k="apple" size={19} /></span><span className="ap-rt">Download on the App Store</span><ChevronRight className="ap-rc" size={18} aria-hidden="true" />
            </a>
            <a className="ap-row" href={state.android.href || GOOGLE_PLAY} target="_blank" rel="noopener noreferrer" aria-label="Get UniBlueprint on Google Play">
              <span className="ap-ri"><Brand k="play" size={17} /></span><span className="ap-rt">Get it on Google Play</span><ChevronRight className="ap-rc" size={18} aria-hidden="true" />
            </a>
          </nav>
          <p className="ap-more"><Link to="/links">More from UniBlueprint</Link></p>
        </main>
      </div>
    </>
  )
}
