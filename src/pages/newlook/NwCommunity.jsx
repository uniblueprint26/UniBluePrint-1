import { Link } from 'react-router-dom'
import { Helmet } from 'react-helmet-async'
import { StoreBadges, StoreNote } from '../../components/newlook'
import '../../components/newlook/newlook.css'

export default function NwCommunity() {
  return (
    <>
      <Helmet>
        <title>Campus Connect and Course Connect | UniBlueprint</title>
        <meta name="description" content="Your own campus community and a nationwide network of people on the same road." />
        <meta property="og:title" content="Campus Connect and Course Connect | UniBlueprint" />
        <meta property="og:description" content="Your own campus community and a nationwide network of people on the same road." />
      </Helmet>
      <div className="nw-root">
      <section className="nw-hero nw-com"><div className="nw-dots"></div><div className="nw-grid"> <div className="nw-tx"><p className="nw-eyebrow" style={{ color: "#6FC3B1", opacity: "1" }}>Campus Connect and Course Connect</p><h1>Your people, nearby and nationwide.</h1> <p className="nw-lead">Campus Connect is your own community for your campus, trade or industry. Course Connect is open to everyone across Ireland.</p> <div className="nw-ctas"><Link to="/download" className="nw-btn nw-l">Get the app</Link></div> <div className="nw-chips"><span>Take</span><span>Post</span><span>Clip</span><span>Live</span></div></div> <div style={{ display: "flex", flexDirection: "column", gap: "12px", width: "300px", maxWidth: "100%" }} aria-hidden="true"> <div className="nw-post" style={{ background: "#fff", color: "#1E3A5F", border: "0" }}><span className="nw-tg" style={{ background: "#2F7F6F" }}>Campus Connect</span><b>Anyone going to the 8am lecture?</b><span style={{ color: "#5B6B7F" }}>Lift from Salthill, two seats free.</span></div> <div className="nw-post" style={{ background: "#fff", color: "#1E3A5F", border: "0" }}><span className="nw-tg" style={{ background: "#B4572F" }}>Course Connect</span><b>Best way to learn SQL fast?</b><span style={{ color: "#5B6B7F" }}>Ten replies from people on the same road.</span></div> <div className="nw-post" style={{ background: "#fff", color: "#1E3A5F", border: "0" }}><span className="nw-tg" style={{ background: "#2F7F6F" }}>Campus Connect</span><b>Library is quiet till 3pm</b><span style={{ color: "#5B6B7F" }}>Busy spots says third floor is free.</span></div> </div> </div></section>
      <section className="nw-sec"><div className="nw-inner"><p className="nw-cap">Campus Connect</p><h2>Everything for life on your patch.</h2><p className="nw-sub">College students get their campus. Apprentices and workers get theirs, by trade or industry.</p> <div className="nw-grid3"><div className="nw-feat"><div className="nw-ic">▤</div><h3>Boards</h3><p>Ask questions, find housemates, post events.</p></div><div className="nw-feat"><div className="nw-ic">⌂</div><h3>Study rooms</h3><p>Share a booked room, or find one.</p></div><div className="nw-feat"><div className="nw-ic">◔</div><h3>Busy spots</h3><p>See how busy the library and canteen are.</p></div><div className="nw-feat"><div className="nw-ic">➜</div><h3>Lifts</h3><p>Commute buddy and ride shares.</p></div><div className="nw-feat"><div className="nw-ic">?</div><h3>Lost and found</h3><p>Get your things back.</p></div><div className="nw-feat"><div className="nw-ic">★</div><h3>Societies</h3><p>Find your people.</p></div></div></div></section>
      <section className="nw-sec nw-alt"><div className="nw-inner"><p className="nw-cap">Course Connect</p><h2>On the same road as you.</h2><p className="nw-sub">It is not about one subject. Everyone here is working to get better, wherever they are in Ireland.</p> <div className="nw-flow"><div className="nw-post"><span className="nw-tg" style={{ background: "#B4572F" }}>Q and A</span><b>Ask anything</b><span>Get answers from people who have done it.</span></div><div className="nw-post"><span className="nw-tg" style={{ background: "#B4572F" }}>Notes</span><b>Share and find</b><span>Past papers and notes from the community.</span></div><div className="nw-post"><span className="nw-tg" style={{ background: "#B4572F" }}>Projects</span><b>Team up</b><span>Find people for a project or a side hustle.</span></div></div></div></section>
      <section className="nw-final" style={{ background: "linear-gradient(160deg,#143F37,#0C211D)" }}><h2>Find your people.</h2><p>Join free. <StoreNote />.</p><StoreBadges /></section>
      </div>
    </>
  )
}
