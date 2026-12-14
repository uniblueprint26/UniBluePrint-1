import { Link } from 'react-router-dom'
import { Helmet } from 'react-helmet-async'
import { StoreBadges, LaunchLink } from '../../components/newlook'
import { PRICING_ROWS } from '../../data/servicePrices'
import { useFoundationOrdering, foundationOrderLine, foundationQueueLine } from '../../lib/foundationOrder'
import '../../components/newlook/newlook.css'

export default function NwFoundation() {
  const ordering = useFoundationOrdering()
  const rows = PRICING_ROWS.foundation.filter((r) => r.href)
  return (
    <>
      <Helmet>
        <title>Foundation | UniBlueprint</title>
        <meta name="description" content="CVs, cover letters and career documents, checked by a trained person before you get them." />
        <meta property="og:title" content="Foundation: career documents, done properly | UniBlueprint" />
        <meta property="og:description" content="CVs, cover letters and career documents, checked by a trained person before you get them." />
      </Helmet>
      <div className="nw-root">
      <section className="nw-hero nw-fnd"><div className="nw-dots"></div><div className="nw-grid"> <div className="nw-tx"><p className="nw-eyebrow">Foundation</p><h1>Career documents, done properly.</h1> <p className="nw-lead">A CV and cover letter that look right and say the right things. Every one is checked by a trained person before you get it.</p> <div className="nw-ctas"><LaunchLink /><Link to="/pricing" className="nw-btn nw-g">See prices</Link></div> <div className="nw-chips"><span>CV</span><span>Cover letter</span><span>LinkedIn</span><span>Interview prep</span></div></div> <div className="nw-doc" aria-hidden="true"><div className="nw-h"></div><div className="nw-l"></div><div className="nw-l" style={{ width: "80%" }}></div><div className="nw-bad">Your summary is too long. Cut it to three lines.</div><div className="nw-l"></div><div className="nw-l" style={{ width: "70%" }}></div><div className="nw-ok">Skills section reads clearly. Nice.</div></div> </div></section>
      <section className="nw-sec"><div className="nw-inner"><p className="nw-cap">What you get</p><h2>Everything for your next application.</h2><p className="nw-sub">Pick what you need. Each document comes back with clear notes you can use again.</p> <div className="nw-grid3"> <div className="nw-feat"><div className="nw-ic">▤</div><h3>CV review and build</h3><p>Fixed layout, sharper wording, ready for Irish employers.</p></div> <div className="nw-feat"><div className="nw-ic">✉</div><h3>Cover letters</h3><p>Written around the job you want, in your own voice.</p></div> <div className="nw-feat"><div className="nw-ic">in</div><h3>LinkedIn</h3><p>A profile that gets found and gets read.</p></div> <div className="nw-feat"><div className="nw-ic">?</div><h3>Interview prep</h3><p>Questions to expect and how to answer them.</p></div> <div className="nw-feat"><div className="nw-ic">◎</div><h3>Career profile</h3><p>Know your strengths and the roles that fit.</p></div> <div className="nw-feat"><div className="nw-ic">▦</div><h3>Job search support</h3><p>A plan and a tracker for your applications.</p></div> </div></div></section>
      <section className="nw-sec"><div className="nw-inner"><p className="nw-cap">Prices</p><h2>Pay for what you need.</h2><p className="nw-sub">{foundationOrderLine(ordering)}{foundationQueueLine(ordering) ? ` ${foundationQueueLine(ordering)}` : ''} Prices are per document. All services are half price during the free trial.</p>
        <div className="nw-grid3">
          {rows.map((r) => (
            <div className="nw-feat" key={r.name}>
              <h3>{r.name}</h3>
              <p><b>{r.trial}</b> in the free trial. {r.std} standard.</p>
              {ordering.open ? <p><Link to={r.href}>Order</Link></p> : <p className="nw-fine">Opens in January</p>}
            </div>
          ))}
        </div></div></section>
      <section className="nw-sec nw-alt"><div className="nw-inner"><p className="nw-cap">How it works</p><h2>Send it. Get it back better.</h2> <div className="nw-steps" style={{ marginTop: "20px" }}><div className="nw-st"><h3>Send your document</h3><p>Upload what you have, or start fresh with a guide.</p></div><div className="nw-st"><h3>A person reviews it</h3><p>A trained Campus Handler checks it before it reaches you.</p></div><div className="nw-st"><h3>Get it back with notes</h3><p>Use it straight away and keep the notes for next time.</p></div></div></div></section>
      <section className="nw-final"><h2>Start with one document.</h2><p>Join free and see what a proper review looks like.</p><StoreBadges /></section>
      </div>
    </>
  )
}
