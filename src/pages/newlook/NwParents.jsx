import { Link } from 'react-router-dom'
import { Helmet } from 'react-helmet-async'
import { StoreBadges, StoreNote } from '../../components/newlook'
import '../../components/newlook/newlook.css'

export default function NwParents() {
  return (
    <>
      <Helmet>
        <title>For parents and guardians | UniBlueprint</title>
        <meta name="description" content="A clear look at what UniBlueprint is, how it keeps people safe, and who it is for." />
        <meta property="og:title" content="For parents and guardians | UniBlueprint" />
        <meta property="og:description" content="A clear look at what UniBlueprint is, how it keeps people safe, and who it is for." />
      </Helmet>
      <div className="nw-root">
      <section className="nw-hero nw-com"><div className="nw-dots"></div><div className="nw-grid"><div className="nw-tx"><p className="nw-eyebrow">For parents and guardians</p><h1>A clear look at what UniBlueprint is.</h1><p className="nw-lead">UniBlueprint is an app for adults aged 18 and over. Here is what it does, how we keep people safe, and how your son or daughter stays in control.</p><div className="nw-ctas"><a href="#safe" className="nw-btn nw-l">How we keep it safe</a></div><div className="nw-chips"><span>18 and over only</span><span>No payments in the app</span><span>You can ask us anything</span></div></div></div></section>
      <section className="nw-sec"><div className="nw-inner"><p className="nw-cap">What it is</p><h2>Career help and community, in one app.</h2><div className="nw-grid3"><div className="nw-feat"><div className="nw-ic">▤</div><h3>Career documents</h3><p>CVs and cover letters, checked by a trained person.</p></div><div className="nw-feat"><div className="nw-ic">↗</div><h3>Coaches</h3><p>Browse coaches and read their profiles before sending an enquiry.</p></div><div className="nw-feat"><div className="nw-ic">♡</div><h3>Discount cards</h3><p>Show a code at local businesses to save money. The card cannot pay for anything.</p></div><div className="nw-feat"><div className="nw-ic">⌂</div><h3>Community</h3><p>Campus and nationwide communities for people on the same road.</p></div><div className="nw-feat"><div className="nw-ic">☎</div><h3>Wellbeing</h3><p>Irish helplines, free for everyone.</p></div><div className="nw-feat"><div className="nw-ic">€</div><h3>Money tools</h3><p>A budgeting tool and a bill tracker. They only record what the member types in.</p></div></div></div></section>
      <span id="safe"></span>
      <section className="nw-sec nw-alt"><div className="nw-inner"><p className="nw-cap">How we keep it safe</p><h2>Safety is built in.</h2><div className="nw-grid3"><div className="nw-feat"><div className="nw-ic">18</div><h3>Adults only</h3><p>You must be 18 or over to join, and under 18s are blocked.</p></div><div className="nw-feat"><div className="nw-ic">⚑</div><h3>Report and block</h3><p>Every post, message and profile can be reported, and anyone can be blocked.</p></div><div className="nw-feat"><div className="nw-ic">⏱</div><h3>Reviewed by people</h3><p>Our team reviews reports. We aim to review each within 24 hours.</p></div></div></div></section>
      <section className="nw-sec"><div className="nw-inner"><p className="nw-cap">Their choice</p><h2>Your son or daughter stays in control.</h2><p className="nw-sub">Members choose what they share. They can show progress to a parent if they want to, and can delete their account at any time.</p><div className="nw-band" style={{ background: "var(--navy)" }}><div><b>Questions about safety?</b><span>Read our child safety standards, or email us. We reply within 2 business days.</span></div><Link to="/contact" className="nw-btn" style={{ color: "var(--navy)" }}>Contact us</Link></div></div></section>
      <section className="nw-final"><h2>Peace of mind, plainly explained.</h2><p>Questions? We are happy to talk.</p><StoreBadges /><p className="nw-soon"><StoreNote /></p></section>
      </div>
    </>
  )
}
