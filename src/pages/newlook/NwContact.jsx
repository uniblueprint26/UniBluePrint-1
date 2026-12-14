import { Helmet } from 'react-helmet-async'
import { ContactForm, StoreBadges, StoreNote } from '../../components/newlook'
import '../../components/newlook/newlook.css'

export default function NwContact() {
  return (
    <>
      <Helmet>
        <title>Contact | UniBlueprint</title>
        <meta name="description" content="Talk to the UniBlueprint team. We reply within 2 business days." />
        <meta property="og:title" content="Contact UniBlueprint | UniBlueprint" />
        <meta property="og:description" content="Talk to the UniBlueprint team. We reply within 2 business days." />
      </Helmet>
      <div className="nw-root">
      <section className="nw-hero nw-prc"><div className="nw-dots"></div><div className="nw-grid"><div className="nw-tx"><p className="nw-eyebrow">Contact</p><h1>Talk to us.</h1><p className="nw-lead">We reply to every message within 2 business days.</p><div className="nw-chips"><span>General</span><span>Partnership</span><span>Join the team</span></div></div></div></section>
      <section className="nw-sec"><div className="nw-inner"><div className="nw-two"><ContactForm /><div className="nw-side"><div className="nw-feat"><h3>Email</h3><p>desmond@uniblueprint.ie</p></div><div className="nw-feat"><h3>Safety or child safety</h3><p>Use the same email. We aim to review every report within 24 hours.</p></div><div className="nw-feat"><h3>Press and partnerships</h3><p>Use the same email. Choose Media or press as the subject.</p></div><div className="nw-feat"><h3>Quick answer?</h3><p>Browse the FAQs first.</p></div></div></div></div></section>
      <section className="nw-final"><h2>We are listening.</h2><p>Every message is read.</p><StoreBadges /><p className="nw-soon"><StoreNote /></p></section>
      </div>
    </>
  )
}
