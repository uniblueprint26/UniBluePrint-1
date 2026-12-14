import { useMemo, useState } from 'react'
import { Link } from 'react-router-dom'
import { Helmet } from 'react-helmet-async'
import { StoreBadges, StoreNote } from '../../components/newlook'
import { LAUNCH_DATE_TEXT } from '../../config/launch'
import { useFoundationOrdering, foundationOrderLine, foundationQueueLine } from '../../lib/foundationOrder'
import '../../components/newlook/newlook.css'

// Plain text answers only. The search box filters these, so keep each one short.
function buildGroups(ordering) {
  const orderAnswer = `${foundationOrderLine(ordering)}${foundationQueueLine(ordering) ? ` ${foundationQueueLine(ordering)}` : ''} Foundation is paid for on the website. The app never takes payment.`
  return [
    {
      cap: "General", title: "The basics.",
      items: [
        ["What is UniBlueprint?", "UniBlueprint is an app and website for young people in Ireland. It has career document support, coaches, discount cards from Irish businesses, wellbeing support and two communities: Campus Connect and Course Connect."],
        ["Who is it for?", "Anyone aged 18 or over in Ireland: students, apprentices and workers, on every pathway."],
        ["Is it free?", "Yes. Joining is free. Pro is free for everyone until 31 January 2027. Campus Connect, Course Connect, the Budgeting tool and all Wellbeing support are free for every user."],
        ["How do I get started?", `Sign up on the website, or download the app when it arrives on ${LAUNCH_DATE_TEXT}. Make a free account with your email. No card needed.`],
      ],
    },
    {
      cap: "Pricing", title: "Plans and services.",
      items: [
        ["What does Pro cost?", "Pro is 6.99 euro a month or 49.99 euro a year. It is free for everyone until 31 January."],
        ["How do I subscribe?", "Pro is free until 31 January 2027, so there is nothing to subscribe to yet. After that, plans and services are bought on the UniBlueprint website. The apps do not sell anything."],
        ["What is the free trial?", "During the free trial every service is half price, and Pro is free until 31 January 2027. The discount applies automatically. No code is needed."],
        ["Can I cancel?", "Yes. Pro keeps working until the end of the period you have paid for. Pro is free until 31 January 2027 and we take no payment details before then. The Refund Policy has the full details."],
      ],
    },
    {
      cap: "Lifestyle and Wellbeing", title: "Cards and support.",
      items: [
        ["How do I use a discount card?", "Open a card, show your member code or QR at the till, and the business gives you the offer. The app never takes a payment."],
        ["Is Wellbeing really free?", "Yes. Wellbeing support is free for every user, always. It is not medical advice. In an emergency call 999 or 112."],
        ["Are the businesses real?", "Yes. Partners are real Irish businesses. We check who they are before the blue Verified tick appears."],
      ],
    },
    {
      cap: "Foundation and Elevation", title: "Documents and coaches.",
      items: [
        ["What is a Campus Handler?", "A trained reviewer who checks every Foundation output before it reaches you, so you never get an unchecked result."],
        ["How long does Foundation take?", "Standard delivery is within 48 hours. Premium delivery is the same day."],
        ["When can I order Foundation?", orderAnswer],
        ["What is a Uni Coach?", "A verified specialist who delivers Elevation services. You read their profile, then send an enquiry. Matching is free."],
      ],
    },
    {
      cap: "Safety and privacy", title: "Staying safe.",
      items: [
        ["How old do I have to be?", "18 or over. You enter your date of birth to join, and anyone under 18 is blocked."],
        ["How do I report something?", "Tap the flag on any post, comment, message, listing or profile. You can block the person in the same place."],
        ["Can I delete my account?", "Yes. In the app: Profile, Privacy and Data, Delete account. Or use the Delete your account page on the website."],
      ],
    },
    {
      cap: "Technical", title: "Help with your account.",
      items: [
        ["What devices does it work on?", "iPhone and Android, and the website on any modern browser."],
        ["Something is wrong with my account.", "Sign out and back in first. If it still looks wrong, use the Contact page with your email and we will look into it."],
      ],
    },
  ]
}

export default function NwFaqs() {
  const ordering = useFoundationOrdering()
  const [query, setQuery] = useState('')
  const groups = useMemo(() => buildGroups(ordering), [ordering])
  const needle = query.trim().toLowerCase()
  const shown = useMemo(() => groups
    .map((g) => ({ ...g, items: g.items.filter(([q, a]) => !needle || `${q} ${a}`.toLowerCase().includes(needle)) }))
    .filter((g) => g.items.length > 0), [groups, needle])

  return (
    <>
      <Helmet>
        <title>FAQs | UniBlueprint</title>
        <meta name="description" content="Short, honest answers about UniBlueprint." />
        <meta property="og:title" content="FAQs | UniBlueprint" />
        <meta property="og:description" content="Short, honest answers about UniBlueprint." />
      </Helmet>
      <div className="nw-root">
        <section className="nw-hero nw-prc"><div className="nw-dots"></div><div className="nw-grid"><div className="nw-tx">
          <p className="nw-eyebrow">Help</p>
          <h1>Questions, answered.</h1>
          <p className="nw-lead">Short, honest answers about UniBlueprint. Cannot find yours? We reply within 2 business days.</p>
          <label htmlFor="faq-search" className="nw-vh" style={{ position: 'absolute', left: -9999 }}>Search the FAQs</label>
          <input id="faq-search" className="nw-in" type="search" placeholder="Search the FAQs" value={query} onChange={(e) => setQuery(e.target.value)} autoComplete="off" style={{ maxWidth: 420, marginTop: 8 }} />
        </div></div></section>
        {shown.map((g, i) => (
          <section key={g.cap} className={`nw-sec${i % 2 ? ' nw-alt' : ''}`}><div className="nw-inner">
            <p className="nw-cap">{g.cap}</p><h2>{g.title}</h2>
            <div className="nw-qas">
              {g.items.map(([q, a]) => (
                <details className="nw-qa" key={q} open={needle ? true : undefined}><summary>{q}</summary><p>{a}</p></details>
              ))}
            </div>
          </div></section>
        ))}
        {shown.length === 0 && (
          <section className="nw-sec"><div className="nw-inner">
            <h2>No answers match that.</h2>
            <p className="nw-sub">Try a shorter word, or <Link to="/contact">ask us directly</Link>.</p>
          </div></section>
        )}
        <section className="nw-final"><h2>Still need help?</h2><p>Our team replies within 2 business days.</p><StoreBadges /><p className="nw-soon"><StoreNote /></p></section>
      </div>
    </>
  )
}
