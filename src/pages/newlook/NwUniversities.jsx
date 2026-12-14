import { Helmet } from 'react-helmet-async'
import { StoreBadges, StoreNote, UniversityForm } from '../../components/newlook'
import '../../components/newlook/newlook.css'

export default function NwUniversities() {
  return (
    <>
      <Helmet>
        <title>For universities and colleges | UniBlueprint</title>
        <meta name="description" content="Bring Campus Connect and student support to your college." />
        <meta property="og:title" content="For universities and colleges | UniBlueprint" />
        <meta property="og:description" content="Bring Campus Connect and student support to your college." />
      </Helmet>
      <div className="nw-root">
      <section className="nw-hero nw-fnd"><div className="nw-dots"></div><div className="nw-grid"><div className="nw-tx"><p className="nw-eyebrow">For universities and colleges</p><h1>Support your students. Strengthen your outcomes.</h1><p className="nw-lead">UniBlueprint gives students CV support, coaches and a campus community, so your careers office and student services can reach more people.</p><div className="nw-ctas"><a href="#enquire" className="nw-btn nw-l">Get in touch</a></div><div className="nw-chips"><span>Free for students to join</span><span>Campus Connect for your campus</span></div></div><div className="nw-panel2" aria-hidden="true"><div className="nw-ps"><b>Campus Connect</b><span>Your campus board. Events, study groups, lifts and lost property.</span></div><div className="nw-ps"><b>Busy spots</b><span>Library, third floor: quiet.</span></div><div className="nw-ps nw-ok"><b>1 member here</b><span>Join your campus board.</span></div></div></div></section>
      <section className="nw-sec"><div className="nw-inner"><p className="nw-cap">Why partner</p><h2>Built to support your institution.</h2><div className="nw-grid3"><div className="nw-feat"><div className="nw-ic">▤</div><h3>Student success support</h3><p>CVs, career documents and coaching in one place. It extends your careers team without adding headcount.</p></div><div className="nw-feat"><div className="nw-ic">⌂</div><h3>A campus community</h3><p>Campus Connect boards help students find each other and feel they belong.</p></div><div className="nw-feat"><div className="nw-ic">◎</div><h3>Engagement insight</h3><p>Anonymous engagement data to help shape your student support.</p></div><div className="nw-feat"><div className="nw-ic">✔</div><h3>Safe by design</h3><p>Members are 18 and over. Every post and profile can be reported, and our team reviews reports.</p></div></div></div></section>
      <section className="nw-sec nw-alt"><div className="nw-inner"><p className="nw-cap">How it works</p><h2>Three steps to launch.</h2><div className="nw-steps"><div className="nw-st"><h3>Get in touch</h3><p>We talk about fit and answer your questions.</p></div><div className="nw-st"><h3>Set up your campus</h3><p>We set up your institution on Campus Connect and the community boards.</p></div><div className="nw-st"><h3>Students join</h3><p>Students download the app or sign up on the web and join their campus board.</p></div></div></div></section>
      <span id="enquire"></span>
      <section className="nw-sec"><div className="nw-inner"><p className="nw-cap">Enquire</p><h2>Tell us about your institution.</h2><p className="nw-sub">We reply within 2 business days.</p><UniversityForm /></div></section>
      <section className="nw-final"><h2>Better support for every student.</h2><p>Start a conversation with us.</p><StoreBadges /><p className="nw-soon"><StoreNote /></p></section>
      </div>
    </>
  )
}
