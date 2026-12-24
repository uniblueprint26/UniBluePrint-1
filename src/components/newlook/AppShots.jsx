import { Link } from 'react-router-dom'

// Real screens from the app, one card per place. The pictures live in public/app-shots.
// Only show a screen that is live in the app today, with no prices, plans or empty lists.
const SHOTS = [
  { src: '/app-shots/lifestyle.webp', cap: 'Lifestyle', head: 'Show your code. Save money.', text: 'Discount cards from Irish businesses.', c1: '#C14A5E', c2: '#69222F', to: '/lifestyle-blueprint', alt: 'The Lifestyle screen, a stack of discount cards from Irish businesses' },
  { src: '/app-shots/elevation.webp', cap: 'Elevation', head: 'Find a coach in a swipe.', text: 'Fitness, careers, creative and more.', c1: '#5C4B8A', c2: '#2C2149', to: '/elevation-blueprint', alt: 'The Elevation screen, a coach profile card with a Meet button' },
  { src: '/app-shots/adboard.webp', cap: 'The Weekly Blueprint', head: 'Read the Weekly Blueprint.', text: 'A weekly magazine for students and workers.', c1: '#1E3A5E', c2: '#11233D', to: '/weekly-blueprint', alt: 'The Ad Board screen, with the Weekly Blueprint magazine at the top' },
  { src: '/app-shots/wellbeing.webp', cap: 'Wellbeing', head: 'Need to talk?', text: 'Irish helplines, free for everyone.', c1: '#C14A5E', c2: '#69222F', to: '/safety', alt: 'The Wellbeing screen, a list of free Irish helplines' },
]

export default function AppShots() {
  return (
    <section className="nw-sec nw-shots">
      <div className="nw-inner">
        <p className="nw-cap">See it in the app</p>
        <h2>Everything in your pocket.</h2>
        <p className="nw-sub">Real screens from the app, in one place.</p>
        <div className="nw-shotrow">
          {SHOTS.map((s) => (
            <Link key={s.cap} to={s.to} className="nw-shot" style={{ '--c1': s.c1, '--c2': s.c2 }}>
              <div className="nw-shot-t">
                <span>{s.cap}</span>
                <h3>{s.head}</h3>
                <p>{s.text}</p>
              </div>
              <div className="nw-shot-ph"><img src={s.src} alt={s.alt} loading="lazy" width="748" height="1342" /></div>
            </Link>
          ))}
        </div>
      </div>
    </section>
  )
}
