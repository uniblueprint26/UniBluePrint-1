import { Helmet } from 'react-helmet-async'
import { Navigate } from 'react-router-dom'
import { useLaunch } from '../../config/useLaunch'
import { StoreBadges, StoreNote, WaitlistCard } from '../../components/newlook'
import '../../components/newlook/newlook.css'

export default function NwWaitlist() {
  // Once the apps are live there is nothing left to wait for, so send people to the download page.
  const launch = useLaunch()
  if (launch.live) return <Navigate to="/download" replace />
  return (
    <>
      <Helmet>
        <title>Join the waitlist | UniBlueprint</title>
        <meta name="description" content="Be first on launch day. One email when UniBlueprint is on the App Store and Google Play." />
        <meta property="og:title" content="Join the UniBlueprint waitlist | UniBlueprint" />
        <meta property="og:description" content="Be first on launch day. One email when UniBlueprint is on the App Store and Google Play." />
      </Helmet>
      <div className="nw-root">
      <section className="nw-hero"><div className="nw-dots"></div><div className="nw-grid"><div className="nw-tx"><p className="nw-eyebrow">Waitlist</p><h1>Be first on launch day.</h1><p className="nw-lead">Join the waitlist and we will email you the moment UniBlueprint is on the App Store and Google Play. Free to join. No spam.</p><div className="nw-chips"><span>Free</span><span>One email on launch day</span><span>Leave any time</span></div></div><WaitlistCard source="waitlist" /></div></section>
      <section className="nw-sec"><div className="nw-inner"><p className="nw-cap">What happens next</p><h2>Three simple steps.</h2><div className="nw-steps"><div className="nw-st"><h3>You join</h3><p>Add your email. It takes ten seconds.</p></div><div className="nw-st"><h3>We keep it safe</h3><p>We use your email only to tell you about launch, and the magazine if you ticked it.</p></div><div className="nw-st"><h3>Launch day</h3><p>You get one email with the links to download the app.</p></div></div></div></section>
      <section className="nw-sec nw-alt"><div className="nw-inner"><p className="nw-cap">Who it is for</p><h2>Anyone aged 18 or over in Ireland.</h2><p className="nw-sub">Students, apprentices and workers on every pathway. Tell us which one you are and we will point you to the right place first.</p><div className="nw-grid3"><div className="nw-feat"><div className="nw-ic">▤</div><h3>Students</h3><p>University, college, PLC and everything in between.</p></div><div className="nw-feat"><div className="nw-ic">⚙</div><h3>Apprentices</h3><p>Trade and professional apprenticeships.</p></div><div className="nw-feat"><div className="nw-ic">↗</div><h3>Workers</h3><p>Already working and looking for the next step.</p></div></div></div></section>
      <section className="nw-sec nw-alt"><div className="nw-inner"><p className="nw-cap">Questions</p><h2>Quick answers.</h2><div className="nw-qas"><details className="nw-qa"><summary>What will you do with my email?</summary><p>We use it to tell you when the app is live. If you ticked the box, we also send The Weekly Blueprint. We never sell your email.</p></details><details className="nw-qa"><summary>Can I leave the list?</summary><p>Yes. Every email has an unsubscribe link. You can also write to us and we will remove you.</p></details><details className="nw-qa"><summary>Do I need to join to use UniBlueprint?</summary><p>No. You can join free on the website today. The waitlist is only for the launch email.</p></details><details className="nw-qa"><summary>When is launch?</summary><p>26 December 2026. Join the waitlist and you will be the first to know.</p></details></div></div></section>
      <section className="nw-final"><h2>Be first to know.</h2><p>Join the waitlist. One email on launch day.</p><StoreBadges /><p className="nw-soon"><StoreNote /></p></section>
      </div>
    </>
  )
}
