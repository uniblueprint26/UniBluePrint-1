import { Helmet } from 'react-helmet-async'
import { storeNote } from '../../config/launch'
import { TeamForm, StoreBadges } from '../../components/newlook'
import '../../components/newlook/newlook.css'

const TEAMS = [
  { name: 'Outreach', color: '#2F7F6F', body: 'Community, campus growth and partnerships. Event planning, and building relationships with colleges, student groups and business partners.' },
  { name: 'Marketing', color: '#C24A5E', body: 'Brand and creative, content and social media, and digital campaigns, across creative, digital and content.' },
  { name: 'Finance', color: '#B4572F', body: 'Budgeting and financial planning, reporting, and partner payments for a young company. Real tasks, checked by your team lead.' },
  { name: 'Tech', color: '#5B4B8A', body: 'Building and improving the live app and platform: features, testing, security, databases and infrastructure.' },
  { name: 'Legal', color: '#1E3A5F', body: 'Data protection, contracts, terms and policies for a platform that holds student data. Work is checked by a qualified person.' },
]

export default function NwJoinTeam() {
  return (
    <>
      <Helmet>
        <title>Join a team | UniBlueprint</title>
        <meta name="description" content="Join one of the five UniBlueprint teams: Outreach, Marketing, Finance, Tech or Legal. Placement, part time or volunteer." />
        <meta property="og:title" content="Join a team | UniBlueprint" />
        <meta property="og:description" content="Join one of the five UniBlueprint teams. Real work, a team lead and a mentor." />
      </Helmet>
      <div className="nw-root">
        <section className="nw-hero nw-com"><div className="nw-dots"></div><div className="nw-grid"><div className="nw-tx"><p className="nw-eyebrow">Join the team</p><h1>Pick a team. Do real work.</h1><p className="nw-lead">Five teams, each with a team lead and a mentor. Join as a placement, part time or as a volunteer, with or without a college.</p><div className="nw-ctas"><a href="#apply" className="nw-btn nw-l">Apply now</a><a href="#teams" className="nw-btn nw-g">See the teams</a></div><div className="nw-chips"><span>Applications open</span><span>We reply in 2 business days</span><span>Five teams</span></div></div></div></section>
        <span id="teams"></span>
        <section className="nw-sec nw-alt"><div className="nw-inner"><p className="nw-cap">Five teams</p><h2>Which team fits you?</h2><p className="nw-sub">Each team does real work. Choose where you want to grow.</p>
          <div className="nw-teams5">
            {TEAMS.map((tm, i) => (
              <div className="nw-team5" key={tm.name} style={{ background: tm.color }}>
                <span className="nw-n">TEAM {i + 1}</span><h3>{tm.name}</h3><p>{tm.body}</p>
                <a className="nw-apply" href={`/join-team?team=${tm.name}#apply`}>Apply to {tm.name}</a>
              </div>
            ))}
          </div>
        </div></section>
        <section className="nw-sec"><div className="nw-inner"><p className="nw-cap">How it works</p><h2>From application to your first week.</h2>
          <div className="nw-steps">
            <div className="nw-st"><h3>Apply</h3><p>Fill in the form below. It takes about five minutes.</p></div>
            <div className="nw-st"><h3>We reply</h3><p>You hear from us within 2 business days.</p></div>
            <div className="nw-st"><h3>Short chat</h3><p>A friendly call with the team lead to see if it fits both ways.</p></div>
            <div className="nw-st"><h3>Start</h3><p>You get a mentor, a first task and a place in the team.</p></div>
          </div>
        </div></section>
        <span id="apply"></span>
        <section className="nw-sec nw-alt"><div className="nw-inner"><p className="nw-cap">Apply</p><h2>Apply to join a team.</h2><p className="nw-sub">Doing a college placement? You can use this form too. Pick Academic placement in the list.</p><TeamForm /></div></section>
        <section className="nw-final"><h2>Join a team behind the app.</h2><p>Applications are open. We reply within 2 business days.</p><StoreBadges /><p className="nw-soon">{storeNote()}</p></section>
      </div>
    </>
  )
}
