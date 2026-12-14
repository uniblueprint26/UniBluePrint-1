import { Helmet } from 'react-helmet-async'
import { StoreBadges, StoreNote } from '../../components/newlook'
import '../../components/newlook/newlook.css'

export default function NwCompass() {
  return (
    <>
      <Helmet>
        <title>Course Compass | UniBlueprint</title>
        <meta name="description" content="Course Compass, a UniBlueprint partner: guidance for every direction." />
        <meta property="og:title" content="Course Compass | UniBlueprint" />
        <meta property="og:description" content="Course Compass, a UniBlueprint partner: guidance for every direction." />
      </Helmet>
      <div className="nw-root">
      <section className="nw-hero nw-elev"><div className="nw-dots"></div><div className="nw-grid"><div className="nw-tx"><p className="nw-eyebrow">A UniBlueprint partner</p><h1>Course Compass</h1><p className="nw-lead">Guidance for every direction. Six compasses for the decisions young people in Ireland face most, from CAO choices to careers.</p><div className="nw-ctas"><a href="https://coursecompass.ie" target="_blank" rel="noopener noreferrer" className="nw-btn nw-l">Visit Course Compass</a></div><div className="nw-chips"><span>Free guidance</span><span>Made in Ireland</span></div></div></div></section>
      <section className="nw-sec"><div className="nw-inner"><p className="nw-cap">Six compasses</p><h2>Find your direction.</h2><p className="nw-sub">Each one covers a different decision. Pick the one that fits where you are.</p><div className="nw-grid3"><div className="nw-feat"><div className="nw-ic">◎</div><h3>Career Compass</h3><p>Find your career direction. Explore industries, roles and the paths real people took.</p></div><div className="nw-feat"><div className="nw-ic">◎</div><h3>CAO Compass</h3><p>Navigate the CAO with confidence. Points, preferences, personal statements and key dates.</p></div><div className="nw-feat"><div className="nw-ic">◎</div><h3>Apprenticeship Compass</h3><p>Explore professional and trade apprenticeships across Ireland. Earn while you learn.</p></div><div className="nw-feat"><div className="nw-ic">◎</div><h3>Postgrad Compass</h3><p>Masters, PhD, MBA and professional qualifications, and how to apply.</p></div><div className="nw-feat"><div className="nw-ic">◎</div><h3>Interview Compass</h3><p>Prepare for graduate scheme interviews and assessment centres.</p></div><div className="nw-feat"><div className="nw-ic">◎</div><h3>Scholarship Compass</h3><p>Find funding, grants, bursaries and scholarships in Ireland and abroad.</p></div></div></div></section>
      <section className="nw-final"><h2>Not sure what is next?</h2><p>Start with the compass that fits.</p><StoreBadges /><p className="nw-soon"><StoreNote /></p></section>
      </div>
    </>
  )
}
