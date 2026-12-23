import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { Helmet } from 'react-helmet-async'
import { QRCodeSVG } from 'qrcode.react'
import { useLaunch } from '../../config/useLaunch'
import { LAUNCH_DATE_TEXT } from '../../config/launch'
import { StoreBadges } from '../../components/newlook'
import '../../components/newlook/newlook.css'

// One link for every poster, bio and QR code: uniblueprint.ie/get
// On an iPhone it opens the App Store, on an Android phone it opens Google Play. Anywhere else it
// shows both badges and a QR code that points back here. Before the apps are live it says so.
const GET_URL = 'https://uniblueprint.ie/get'

function phoneKind() {
  if (typeof navigator === 'undefined') return null
  const ua = navigator.userAgent || ''
  if (/iPhone|iPod|iPad/i.test(ua)) return 'ios'
  if (/Macintosh/i.test(ua) && navigator.maxTouchPoints > 1) return 'ios'
  if (/Android/i.test(ua)) return 'android'
  return null
}

export default function NwGet() {
  const launch = useLaunch()
  const { ios, android } = launch.state
  const [kind] = useState(phoneKind)
  const target = kind === 'ios' ? ios.href : kind === 'android' ? android.href : null

  useEffect(() => {
    if (target) window.location.replace(target)
  }, [target])

  return (
    <>
      <Helmet>
        <title>Get the app | UniBlueprint</title>
        <meta name="robots" content="noindex" />
        <meta name="description" content="Get the UniBlueprint app for iPhone and Android." />
      </Helmet>
      <div className="nw-root">
        <section className="nw-final" style={{ minHeight: '70vh', display: 'flex', flexDirection: 'column', justifyContent: 'center', alignItems: 'center' }}>
          {target ? (
            <>
              <h2>Opening the store.</h2>
              <p>If nothing happens, use the button below.</p>
              <StoreBadges big />
            </>
          ) : launch.live ? (
            <>
              <h2>Get the UniBlueprint app.</h2>
              <p>Free to download. Pick your phone, or scan the code with your camera.</p>
              <StoreBadges big />
              <div style={{ background: '#fff', padding: 14, borderRadius: 16, marginTop: 24 }}>
                <QRCodeSVG value={GET_URL} size={160} level="M" title="Scan to get the UniBlueprint app" />
              </div>
            </>
          ) : (
            <>
              <h2>Coming on {LAUNCH_DATE_TEXT}.</h2>
              <p>The app is not in the stores yet. Join the waitlist and we will tell you the moment it is.</p>
              <StoreBadges big />
              <p style={{ marginTop: 18 }}><Link to="/waitlist" style={{ textDecoration: 'underline' }}>Join the waitlist</Link></p>
            </>
          )}
        </section>
      </div>
    </>
  )
}
