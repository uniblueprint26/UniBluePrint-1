import { useState, useMemo } from 'react'
import { Link } from 'react-router-dom'
import { Helmet } from 'react-helmet-async'
import {
  Search, BookOpen, CreditCard, UserCheck, Award,
  Users, MessageCircle, Settings, ChevronDown,
} from 'lucide-react'

// ─── Help centre data ──────────────────────────────────────────────────────────
// Real answers, written here, so nothing is a dead click. `to` is an optional link shown under the answer.

const CATEGORIES = [
  {
    icon: BookOpen,
    title: 'Foundation',
    description: 'CVs, cover letters, LinkedIn and more.',
    items: [
      { q: 'How do I get a document made?', a: 'Choose a service, fill in the guided form and pay on this website. A trained Campus Handler checks the result before it reaches you. The app never takes payment.', to: ['/foundation-blueprint', 'See Foundation'] },
      { q: 'Standard or Premium?', a: 'Standard delivery is within 48 hours. Premium is delivered the same day.' },
      { q: 'How do I ask for a revision?', a: 'Raise a quality issue within 48 hours of delivery. We offer a revision first. The Refund Policy has the details.', to: ['/refund-policy', 'Read the Refund Policy'] },
      { q: 'My document is taking longer than expected.', a: 'Contact us with your email and the service you ordered. We reply within 2 business days.', to: ['/contact', 'Contact us'] },
    ],
  },
  {
    icon: Award,
    title: 'Elevation',
    description: 'Coaching, branding and mentorship.',
    items: [
      { q: 'How do I book a coach?', a: 'Read a coach profile, then send an enquiry or book from their page.', to: ['/elevation-blueprint', 'See Elevation'] },
      { q: 'Can I reschedule a session?', a: 'Cancel at least 24 hours before the session for a full refund. The Refund Policy has the rest.', to: ['/refund-policy', 'Read the Refund Policy'] },
    ],
  },
  {
    icon: CreditCard,
    title: 'Plans and payments',
    description: 'Pro, payments and cancellations.',
    items: [
      { q: 'What does Pro cost?', a: 'Pro is 6.99 euro a month or 49.99 euro a year. It is free for everyone until 31 January 2027, and we take no payment details before then. Plans are bought on this website, not in the app.', to: ['/pricing', 'See pricing'] },
      { q: 'How do I cancel Pro?', a: 'Cancel any time in Account Settings. Pro keeps working until the end of the period you have paid for.' },
      { q: 'Which payment methods work?', a: 'Card, Apple Pay and Google Pay. Payments are processed by Stripe.' },
      { q: 'I think I was charged by mistake.', a: 'Contact us within 7 days of the charge with your account email and the details.', to: ['/contact', 'Contact us'] },
    ],
  },
  {
    icon: UserCheck,
    title: 'Account',
    description: 'Sign in, settings and deleting your account.',
    items: [
      { q: 'I forgot my password.', a: 'Use Forgot password on the sign in page and we will email you a link.', to: ['/forgot-password', 'Reset your password'] },
      { q: 'I did not get a verification email.', a: 'Check your spam folder first. If it is not there, contact us with the email you signed up with.', to: ['/contact', 'Contact us'] },
      { q: 'How do I delete my account?', a: 'In the app go to Profile, then Privacy and Data, then Delete account. You can also use the Delete your account page on this website.', to: ['/delete-account', 'Delete your account'] },
    ],
  },
  {
    icon: Users,
    title: 'Campus Connect',
    description: 'Your own community, in the same situation.',
    items: [
      { q: 'What is Campus Connect?', a: 'Your own community in the same situation. For college students it is their campus. Apprentices and workers get their own version, such as a trade group or an industry group.' },
      { q: 'Where are ride shares and lost and found?', a: 'In Campus Connect, alongside events, study groups and accommodation.' },
      { q: 'How do I report something?', a: 'Tap the flag on any post, comment, message, listing or profile. You can block the person in the same place.' },
    ],
  },
  {
    icon: MessageCircle,
    title: 'Course Connect',
    description: 'Everyone across Ireland, on the same journey.',
    items: [
      { q: 'What is Course Connect?', a: 'A nationwide network. Everyone on it is working to get better, wherever they are in Ireland. It is not about one subject.' },
      { q: 'Who sees my post?', a: 'You choose when you post. Course Connect is the default and is public across Ireland. You can pick your Campus Connect community or Friends only, which means people you follow who follow you back.' },
    ],
  },
  {
    icon: Settings,
    title: 'Technical',
    description: 'Devices, bugs and access.',
    items: [
      { q: 'Which devices work?', a: 'iPhone, Android, and the website on any modern browser.' },
      { q: 'The app is not loading.', a: 'Close and reopen it, then check you have the latest version. If it still fails, contact us with your phone model.', to: ['/contact', 'Contact us'] },
      { q: 'How do I report a bug?', a: 'Use the Contact page and tell us what you did and what you saw.', to: ['/contact', 'Report a bug'] },
      { q: 'What about accessibility?', a: 'Our accessibility statement says what we support and how to ask for help.', to: ['/accessibility', 'Accessibility statement'] },
    ],
  },
]

// ─── Sub-components ────────────────────────────────────────────────────────────

const linkStyle = { color: '#1E3A5F', fontWeight: 600 }

function Item({ q, a, to, open }) {
  return (
    <details open={open || undefined} style={{ borderTop: '1px solid rgba(30,58,95,0.1)', padding: '2px 0' }}>
      <summary style={{
        cursor: 'pointer', listStyle: 'none', minHeight: '44px',
        display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: '12px',
        fontFamily: "'DM Sans', sans-serif", fontSize: '14px', fontWeight: 600, color: '#1E3A5F',
      }}>
        <span>{q}</span>
        <ChevronDown size={16} color="#5B6270" aria-hidden="true" style={{ flexShrink: 0 }} />
      </summary>
      <p style={{ fontFamily: "'DM Sans', sans-serif", fontSize: '14px', color: '#5B6270', lineHeight: 1.65, margin: '0 0 8px' }}>{a}</p>
      {to && (
        <p style={{ fontFamily: "'DM Sans', sans-serif", fontSize: '14px', margin: '0 0 12px' }}>
          <Link to={to[0]} style={linkStyle}>{to[1]}</Link>
        </p>
      )}
    </details>
  )
}

function CategoryCard({ icon: Icon, title, description, items, open }) {
  return (
    <div style={{
      background: '#FFFFFF', borderRadius: '12px',
      boxShadow: '0px 2px 12px rgba(30,58,95,0.08)',
      padding: '24px',
    }}>
      <div style={{
        width: '48px', height: '48px', borderRadius: '50%',
        background: '#F5F0E8',
        display: 'flex', alignItems: 'center', justifyContent: 'center',
        marginBottom: '12px',
      }}>
        <Icon size={24} color="#1E3A5F" aria-hidden="true" />
      </div>
      <h2 style={{ fontFamily: "'DM Serif Display', serif", fontSize: '20px', color: '#1E3A5F', margin: 0 }}>{title}</h2>
      <p style={{ fontFamily: "'DM Sans', sans-serif", fontSize: '13px', color: '#5B6270', margin: '4px 0 12px' }}>{description}</p>
      {items.map(it => <Item key={it.q} {...it} open={open} />)}
    </div>
  )
}

// ─── HelpPage ──────────────────────────────────────────────────────────────────

export default function HelpPage() {
  const [query, setQuery] = useState('')
  const needle = query.trim().toLowerCase()

  const shown = useMemo(() => CATEGORIES
    .map(c => ({ ...c, items: c.items.filter(i => !needle || `${c.title} ${i.q} ${i.a}`.toLowerCase().includes(needle)) }))
    .filter(c => c.items.length > 0), [needle])

  return (
    <>
      <Helmet>
        <title>Help Centre | UniBlueprint</title>
        <meta name="description" content="Answers about Foundation, Elevation, plans and payments, your account and the Campus Connect and Course Connect communities." />
        <meta property="og:title" content="Help Centre | UniBlueprint" />
        <meta property="og:description" content="Answers about Foundation, Elevation, plans and payments, your account and the Campus Connect and Course Connect communities." />
      </Helmet>

      <section style={{ background: '#FFFFFF', padding: '80px 24px 48px', textAlign: 'center' }}>
        <h1 style={{ fontFamily: "'DM Serif Display', serif", fontSize: 'clamp(34px, 6vw, 48px)', color: '#1E3A5F' }}>
          Help Centre
        </h1>
        <p style={{
          fontFamily: "'DM Sans', sans-serif", fontSize: '18px', color: '#5B6270',
          margin: '12px auto 0', maxWidth: '480px', lineHeight: 1.6,
        }}>
          How can we help you today?
        </p>

        <div style={{ maxWidth: '560px', margin: '32px auto 0', position: 'relative' }}>
          <Search
            size={18} color="#5B6270" aria-hidden="true"
            style={{ position: 'absolute', left: '16px', top: '50%', transform: 'translateY(-50%)', pointerEvents: 'none' }}
          />
          <input
            type="search"
            value={query}
            onChange={e => setQuery(e.target.value)}
            placeholder="Search the help centre"
            aria-label="Search the help centre"
            style={{
              width: '100%', height: '52px',
              border: '1.5px solid rgba(30,58,95,0.15)',
              borderRadius: '10px',
              paddingLeft: '44px', paddingRight: '16px',
              fontFamily: "'DM Sans', sans-serif",
              fontSize: '15px', color: '#1E3A5F',
              background: '#FFFFFF',
              boxSizing: 'border-box',
            }}
          />
        </div>
      </section>

      <section style={{ background: '#F5F0E8', padding: '48px 24px 72px' }}>
        <div style={{ maxWidth: '1100px', margin: '0 auto' }}>
          {shown.length > 0 ? (
            <div className="services-grid">
              {shown.map(c => <CategoryCard key={c.title} {...c} open={!!needle} />)}
            </div>
          ) : (
            <p style={{ fontFamily: "'DM Sans', sans-serif", fontSize: '15px', color: '#5B6270', textAlign: 'center' }}>
              No answers match that. <Link to="/contact" style={linkStyle}>Contact us</Link> and we will help directly.
            </p>
          )}
        </div>
      </section>

      <section style={{ background: '#FFFFFF', padding: '64px 24px', textAlign: 'center' }}>
        <h2 style={{ fontFamily: "'DM Serif Display', serif", fontSize: '32px', color: '#1E3A5F' }}>Still need help?</h2>
        <p style={{
          fontFamily: "'DM Sans', sans-serif", fontSize: '16px', color: '#5B6270',
          margin: '12px auto 0', maxWidth: '480px', lineHeight: 1.6,
        }}>
          Our team reads every message and responds within 2 business days.
        </p>
        <div style={{ display: 'flex', gap: '12px', justifyContent: 'center', flexWrap: 'wrap', marginTop: '28px' }}>
          <Link to="/contact" style={{
            display: 'inline-flex', alignItems: 'center', justifyContent: 'center',
            height: '48px', padding: '0 28px', background: '#1E3A5F', color: '#F5F0E8',
            borderRadius: '8px', fontFamily: "'DM Sans', sans-serif", fontSize: '14px', fontWeight: '600', textDecoration: 'none',
          }}>
            Contact us
          </Link>
          <Link to="/faqs" style={{
            display: 'inline-flex', alignItems: 'center', justifyContent: 'center',
            height: '48px', padding: '0 28px', background: 'none', color: '#1E3A5F',
            border: '1.5px solid rgba(30,58,95,0.25)', borderRadius: '8px',
            fontFamily: "'DM Sans', sans-serif", fontSize: '14px', fontWeight: '600', textDecoration: 'none',
          }}>
            Browse FAQs
          </Link>
        </div>
      </section>
    </>
  )
}
