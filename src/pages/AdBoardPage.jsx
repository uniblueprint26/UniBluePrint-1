import { Helmet } from 'react-helmet-async'
import { Link } from 'react-router-dom'
import {
  Megaphone, Star, GraduationCap, Award, Newspaper,
  Sparkles, Users, Wallet, Heart, ChevronRight, Briefcase, Tag, BookOpen, Store,
} from 'lucide-react'
import { useLaunch } from '../config/useLaunch'
import { POSTS, formatDate } from '../data/blogPosts'

// ─── Styles ────────────────────────────────────────────────────────────────────
// Card grids on this page stay at least 2-up on every screen size, phones
// included, a single full-width card per row reads as an unfinished mobile
// layout and forces a lot of scrolling for content this light (an icon, a
// title, a line or two). Font size and padding step down at narrow widths
// instead of dropping to one column.

const PAGE_STYLES = `
  .wb-sections3 {
    display: grid;
    grid-template-columns: repeat(3, 1fr);
    gap: 16px;
  }
  @media (max-width: 700px) { .wb-sections3 { grid-template-columns: repeat(2, 1fr); gap: 10px; } }

  .wb-grid {
    display: grid;
    grid-template-columns: repeat(4, 1fr);
    gap: 16px;
  }
  @media (max-width: 900px) { .wb-grid { grid-template-columns: repeat(2, 1fr); } }
  @media (max-width: 480px) { .wb-grid { gap: 10px; } }

  .wb-steps { grid-template-columns: repeat(4, 1fr); }
  @media (max-width: 900px) { .wb-steps { grid-template-columns: repeat(2, 1fr); } }
  @media (max-width: 639px) { .wb-steps { grid-template-columns: repeat(2, 1fr) !important; gap: 10px; } }

  .wb-market-grid {
    display: grid;
    grid-template-columns: repeat(3, 1fr);
    gap: 16px;
  }
  @media (max-width: 900px) { .wb-market-grid { grid-template-columns: repeat(2, 1fr); } }
  @media (max-width: 480px) { .wb-market-grid { gap: 10px; } }

  .wb-blog-grid {
    display: grid;
    grid-template-columns: repeat(3, 1fr);
    gap: 16px;
  }
  @media (max-width: 900px) { .wb-blog-grid { grid-template-columns: repeat(2, 1fr); } }
  @media (max-width: 480px) { .wb-blog-grid { gap: 10px; } }

  .wb-section-card {
    background: #FFFFFF;
    border-radius: 12px;
    padding: 20px;
    box-shadow: 0 2px 12px rgba(30,58,95,0.06);
    transition: box-shadow 180ms, transform 180ms;
  }
  .wb-section-card:hover {
    box-shadow: 0 8px 28px rgba(30,58,95,0.12);
    transform: translateY(-3px);
  }
  @media (max-width: 480px) {
    .wb-section-card { padding: 14px; border-radius: 10px; }
    .wb-section-card .wb-card-title { font-size: 14px !important; }
    .wb-section-card .wb-card-desc  { font-size: 11.5px !important; }
  }

  .wb-market-card, .wb-blog-card {
    background: #FFFFFF;
    border-radius: 12px;
    box-shadow: 0 2px 12px rgba(30,58,95,0.07);
    overflow: hidden;
  }
  @media (max-width: 480px) {
    .wb-market-card .wb-card-title, .wb-blog-card .wb-card-title { font-size: 13.5px !important; }
  }
`

// ─── Order of this page ─────────────────────────────────────────────────────────
// 1. The Weekly Blueprint magazine (the headline)  2. This week's blogs  3. Post a listing
// 4. The Marketplace as baskets. Campus Connect features are never sold on the Ad Board, and ride
// shares and lost and found live in Campus Connect, not here.

// What's inside every issue of The Weekly Blueprint. Mirrors the in-app magazine contents.
const SECTIONS = [
  { Icon: Star,          title: 'Deals and discounts', desc: "This week's Lifestyle Partner offers, plus what is waiting in the Deal Room for Pro." },
  { Icon: GraduationCap, title: 'Coach spotlights',    desc: 'A different Uni Coach featured every week, real advice from their own field.' },
  { Icon: Award,         title: 'Foundation focus',    desc: 'Useful CV, LinkedIn and interview advice from Foundation.' },
  { Icon: Newspaper,     title: 'Student spotlight',   desc: 'Real stories, with the full one always a tap away on the blog.' },
  { Icon: Sparkles,      title: 'The Lifestyle Edit',  desc: 'An editorial-style edit of Lifestyle Partner fashion and brands.' },
  { Icon: Users,         title: 'UBP team',            desc: 'Meet the people building UniBlueprint, and how to join them.' },
  { Icon: Wallet,        title: 'Money moves',         desc: 'A practical money tip every week.' },
  { Icon: Heart,         title: 'The Coach Board',     desc: 'Short, sharp tips from coaches across every field, on one page.' },
]

// The Marketplace baskets. Matches the baskets in the app.
const BASKETS = [
  { Icon: Tag,       title: 'Deals',        desc: 'Lifestyle partner offers.' },
  { Icon: Briefcase, title: 'Jobs',         desc: 'Part-time work and internships.' },
  { Icon: BookOpen,  title: 'Tutors',       desc: 'Help with a subject.' },
  { Icon: Store,     title: 'Buy and sell', desc: 'Items and skills from members.' },
  { Icon: Megaphone, title: 'From UBP',     desc: 'What to post, and where.' },
]

// ─── Sub-components ────────────────────────────────────────────────────────────

function SectionLabel({ children, light }) {
  return (
    <p style={{
      fontFamily: "'DM Sans', sans-serif",
      fontSize: '11px', fontWeight: '700', letterSpacing: '0.1em',
      textTransform: 'uppercase',
      color: light ? 'rgba(245,240,232,0.75)' : '#5B6270',
    }}>
      {children}
    </p>
  )
}

const H2 = { fontFamily: "'DM Serif Display', serif", fontSize: '34px', color: '#1E3A5F', marginTop: '8px' }
const LEAD = { fontFamily: "'DM Sans', sans-serif", fontSize: '15px', color: '#5B6270', marginTop: '10px', maxWidth: '520px', lineHeight: 1.65 }

function CardGrid({ items, className = 'wb-grid' }) {
  return (
    <div className={className}>
      {items.map(({ Icon, title, desc }) => (
        <div key={title} className="wb-section-card">
          <div style={{
            width: '38px', height: '38px', borderRadius: '10px',
            background: 'rgba(30,58,95,0.06)',
            display: 'flex', alignItems: 'center', justifyContent: 'center', marginBottom: '14px',
          }}>
            <Icon size={17} color="#1E3A5F" strokeWidth={1.8} aria-hidden="true" />
          </div>
          <h3 className="wb-card-title" style={{ fontFamily: "'DM Serif Display', serif", fontSize: '16px', color: '#1E3A5F', lineHeight: 1.3, margin: 0, fontWeight: 400 }}>
            {title}
          </h3>
          <p className="wb-card-desc" style={{ fontFamily: "'DM Sans', sans-serif", fontSize: '13px', color: '#5B6270', marginTop: '6px', lineHeight: 1.55 }}>
            {desc}
          </p>
        </div>
      ))}
    </div>
  )
}

// ─── AdBoardPage ───────────────────────────────────────────────────────────────

export default function AdBoardPage() {
  const launch = useLaunch()
  const latest = [...POSTS].sort((a, b) => (a.date < b.date ? 1 : -1)).slice(0, 3)
  const button = {
    display: 'inline-flex', alignItems: 'center', justifyContent: 'center',
    height: '44px', padding: '0 24px', background: '#1E3A5F', color: '#F5F0E8',
    borderRadius: '8px', flexShrink: 0,
    fontFamily: "'DM Sans', sans-serif", fontSize: '14px', fontWeight: '600', textDecoration: 'none',
  }

  return (
    <>
      <Helmet>
        <title>Ad Board | UniBlueprint</title>
        <meta name="description" content="The Weekly Blueprint magazine, this week's blogs, a place to post a listing and the Marketplace, all in one tab." />
        <meta property="og:title" content="Ad Board | UniBlueprint" />
        <meta property="og:description" content="The Weekly Blueprint magazine, this week's blogs, a place to post a listing and the Marketplace, all in one tab." />
      </Helmet>

      <style>{PAGE_STYLES}</style>

      {/* ── HERO ─────────────────────────────────────────────────────────── */}
      <section style={{ background: '#1E3A5F', padding: '96px 24px 72px', textAlign: 'center' }}>
        <SectionLabel light>Ad Board</SectionLabel>
        <h1 style={{
          marginTop: '10px', lineHeight: 1.1, fontFamily: "'DM Serif Display', serif",
          fontSize: 'clamp(34px, 5.5vw, 56px)', color: '#F5F0E8',
        }}>
          Magazine. Blogs. Marketplace.
        </h1>
        <p style={{
          fontFamily: "'DM Sans', sans-serif", fontSize: '17px', color: 'rgba(245,240,232,0.82)',
          margin: '16px auto 0', maxWidth: '540px', lineHeight: 1.65,
        }}>
          One tab in the app. The Weekly Blueprint magazine at the top, this week's blogs, a place to post a listing, and the Marketplace in baskets.
        </p>
      </section>

      {/* ── 1. THE WEEKLY BLUEPRINT ─────────────────────────────────────── */}
      <section style={{ background: '#F5F0E8', padding: '72px 24px' }}>
        <div style={{ maxWidth: '1100px', margin: '0 auto' }}>
          <div style={{ marginBottom: '32px' }}>
            <SectionLabel>The Weekly Blueprint</SectionLabel>
            <h2 style={H2}>A new magazine every week</h2>
            <p style={LEAD}>The same order every issue, so you always know where to find what you want.</p>
          </div>
          <CardGrid items={SECTIONS} />
          <p style={{ fontFamily: "'DM Sans', sans-serif", fontSize: '14px', color: '#5B6270', marginTop: '24px' }}>
            <Link to="/weekly-blueprint" style={{ color: '#1E3A5F', fontWeight: 600 }}>See a sample issue</Link>
          </p>
        </div>
      </section>

      {/* ── 2. THIS WEEK'S BLOGS ────────────────────────────────────────── */}
      <section style={{ background: '#FFFFFF', padding: '72px 24px' }}>
        <div style={{ maxWidth: '1100px', margin: '0 auto' }}>
          <div style={{ marginBottom: '28px' }}>
            <SectionLabel>Blogs</SectionLabel>
            <h2 style={H2}>This week's blogs</h2>
            <p style={LEAD}>Career and life articles, readable in the app or on the website. Posted by UBP.</p>
          </div>
          <div className="wb-blog-grid">
            {latest.map(post => (
              <Link key={post.slug} to={`/blog/${post.slug}`} className="wb-blog-card" style={{ display: 'block', textDecoration: 'none', padding: '18px' }}>
                <span style={{ fontFamily: "'DM Sans', sans-serif", fontSize: '10px', fontWeight: '700', color: '#4C1D95', textTransform: 'uppercase', letterSpacing: '0.06em' }}>
                  {post.category}
                </span>
                <h3 className="wb-card-title" style={{ fontFamily: "'DM Serif Display', serif", fontSize: '15px', color: '#1E3A5F', lineHeight: 1.35, margin: '8px 0 0', fontWeight: 400 }}>
                  {post.title}
                </h3>
                <p style={{ fontFamily: "'DM Sans', sans-serif", fontSize: '12px', color: '#5B6270', margin: '8px 0 0' }}>
                  Posted by UBP, {formatDate(post.date)}
                </p>
                <span style={{ display: 'inline-flex', alignItems: 'center', gap: '4px', marginTop: '12px', fontFamily: "'DM Sans', sans-serif", fontSize: '12px', fontWeight: '600', color: '#1E3A5F' }}>
                  Read more <ChevronRight size={12} aria-hidden="true" />
                </span>
              </Link>
            ))}
          </div>
        </div>
      </section>

      {/* ── 3. POST A LISTING ───────────────────────────────────────────── */}
      <section style={{ background: '#F5F0E8', padding: '56px 24px' }}>
        <div style={{
          maxWidth: '1100px', margin: '0 auto', background: '#FFFFFF', borderRadius: '14px',
          padding: '28px 32px', display: 'flex', alignItems: 'center', gap: '24px', flexWrap: 'wrap',
        }}>
          <div style={{
            width: '52px', height: '52px', borderRadius: '14px', background: '#1E3A5F', flexShrink: 0,
            display: 'flex', alignItems: 'center', justifyContent: 'center',
          }}>
            <Megaphone size={22} color="#F5F0E8" aria-hidden="true" />
          </div>
          <div style={{ flex: 1, minWidth: '200px' }}>
            <h2 style={{ fontFamily: "'DM Serif Display', serif", fontSize: '22px', color: '#1E3A5F', margin: 0, fontWeight: 400 }}>Post a listing</h2>
            <p style={{ fontFamily: "'DM Sans', sans-serif", fontSize: '14px', color: '#5B6270', marginTop: '6px', lineHeight: 1.55 }}>
              Offer a skill, sell something or advertise a job, from inside the app.
            </p>
          </div>
          <Link to={launch.cta.href} style={button}>{launch.live ? 'Get the app' : launch.cta.label}</Link>
        </div>
      </section>

      {/* ── 4. THE MARKETPLACE ──────────────────────────────────────────── */}
      <section style={{ background: '#FFFFFF', padding: '72px 24px' }}>
        <div style={{ maxWidth: '1100px', margin: '0 auto' }}>
          <div style={{ marginBottom: '28px' }}>
            <SectionLabel>Marketplace</SectionLabel>
            <h2 style={H2}>The Marketplace, in baskets</h2>
            <p style={LEAD}>Pick a basket and browse. Real listings come from members and partners.</p>
          </div>
          <CardGrid items={BASKETS} className="wb-market-grid" />
        </div>
      </section>

      {/* ── CTA ──────────────────────────────────────────────────────────── */}
      <section style={{ background: '#1E3A5F', padding: '72px 24px', textAlign: 'center' }}>
        <h2 style={{ fontFamily: "'DM Serif Display', serif", fontSize: '36px', color: '#F5F0E8', margin: 0, fontWeight: 400 }}>
          Free for every user
        </h2>
        <p style={{
          fontFamily: "'DM Sans', sans-serif", fontSize: '16px', color: 'rgba(245,240,232,0.82)',
          margin: '12px auto 0', maxWidth: '440px', lineHeight: 1.65,
        }}>
          The magazine, the blogs and the Marketplace are open to every member.
        </p>
        <div style={{ marginTop: '28px' }}>
          <Link to={launch.cta.href} style={{ ...button, height: '52px', padding: '0 36px', background: '#F5F0E8', color: '#1E3A5F', fontSize: '15px' }}>
            {launch.live ? 'Get the app' : launch.cta.label}
          </Link>
        </div>
      </section>
    </>
  )
}
