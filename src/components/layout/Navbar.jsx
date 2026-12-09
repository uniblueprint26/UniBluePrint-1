import { useState, useRef, useEffect } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import {
  Menu, X, ChevronDown, LogIn, UserCircle,
  FileText, Linkedin, Award, Briefcase, MessageSquare, Search,
  Dumbbell, GraduationCap, Wallet, Megaphone, Sparkles, Trophy, Flower2,
  Instagram, UserCheck, Tag, Users, Globe, PiggyBank, Newspaper,
} from 'lucide-react'
import { useAuth } from '../../context/AuthContext'
import { supabase } from '../../lib/supabase'
import UBPLogo from '../ui/UBPLogo'
import { HUB_REGISTRY } from '../studio/hubRegistry'

// ─── Nav data ─────────────────────────────────────────────────────────────────

const FOUNDATION_SERVICES = [
  { label: 'CV Optimisation', icon: FileText, href: '/foundation-blueprint' },
  { label: 'Cover Letter Assistance', icon: FileText, href: '/foundation-blueprint' },
  { label: 'LinkedIn Optimisation', icon: Linkedin, href: '/foundation-blueprint' },
  { label: 'Portfolio Building', icon: Briefcase, href: '/foundation-blueprint' },
  { label: 'Application Form Assistance', icon: Award, href: '/foundation-blueprint' },
  { label: 'Interview Preparation', icon: MessageSquare, href: '/foundation-blueprint' },
  { label: 'Job Search Support', icon: Search, href: '/foundation-blueprint' },
]

const ELEVATION_SERVICES = [
  { label: 'Fitness', icon: Dumbbell, href: '/elevation-blueprint' },
  { label: 'Academic Grinds', icon: GraduationCap, href: '/elevation-blueprint' },
  { label: 'Finance', icon: Wallet, href: '/elevation-blueprint' },
  { label: 'Marketing', icon: Megaphone, href: '/elevation-blueprint' },
  { label: 'Creative', icon: Sparkles, href: '/elevation-blueprint' },
  { label: 'Sports', icon: Trophy, href: '/elevation-blueprint' },
  { label: 'Yoga', icon: Flower2, href: '/elevation-blueprint' },
  { label: 'Our Coaches', icon: UserCheck, href: '/elevation-blueprint' },
]

// The other five pillars/features, each is its own product, not a list of
// sub-services the way Foundation and Elevation are, so they show as single
// direct links rather than a drilled-down column. Canonical order matches
// the rest of the app/site: Foundation, Elevation, Lifestyle, Campus,
// Course, Budgeting, then Ad Board (a standalone feature, not one of the
// five pillars, it holds The Weekly Blueprint magazine, a blog, and a
// marketplace, not just the magazine).
const MORE_PILLARS = [
  { label: 'Lifestyle Blueprint', icon: Tag,       href: '/lifestyle-blueprint' },
  { label: 'Campus Connect',      icon: Users,      href: '/campus-connect' },
  { label: 'Course Connect',      icon: Globe,      href: '/course-connect' },
  { label: 'Budgeting Tool',      icon: PiggyBank,  href: '/budgeting' },
  { label: 'Ad Board',            icon: Newspaper,  href: '/ad-board' },
]

const JOIN_LINKS = [
  { label: 'Join a team', href: '/join-team' },
  { label: 'Academic placements', href: '/placements' },
  { label: 'Campus Handler', href: '/join#handler-form' },
  { label: 'Uni Coach', href: '/join#coach-form' },
  { label: 'Ambassador', href: '/join#ambassador-form' },
  { label: 'Blueprint Contributor', href: '/contributors' },
]

// Which staff surface a signed-in user's account-dropdown "Dashboard" link
// points at, keyed by role and checked in this order (same roles + priority
// RequireRole's allow-lists use per staff route in App.jsx: founder outranks
// co_director/operations, which outrank the single-hub roles, since a
// founder also passes every other route's role check).
//
// Fix: this list predated the Legal/Tech/Outreach/Marketing/Co-Director hubs
// (Studio Phases 2, 3, 4, 5, 6) and was never extended for them -- a staff
// member who holds ONLY one of those five roles (not also founder/
// operations/co_director) had no "Dashboard" link in this dropdown at all,
// on either desktop or mobile, despite RequireRole already letting them
// into their own hub by URL. HUB_REGISTRY (src/components/studio/
// hubRegistry.js) is the single already-existing source of truth for
// "hub key -> path", kept in sync with App.jsx's own RequireRole allow-lists
// by the same convention CommandPalette.jsx relies on -- reused here rather
// than re-typing a third copy of these paths.
const DASHBOARD_ROLE_ROUTES = [
  { role: 'founder', href: HUB_REGISTRY.founder.path },
  { role: 'co_director', href: HUB_REGISTRY.co_director.path },
  { role: 'operations', href: '/admin/operations' },
  { role: 'finance', href: HUB_REGISTRY.finance.path },
  { role: 'legal', href: HUB_REGISTRY.legal.path },
  { role: 'tech', href: HUB_REGISTRY.tech.path },
  { role: 'outreach', href: HUB_REGISTRY.outreach.path },
  { role: 'marketing', href: HUB_REGISTRY.marketing.path },
  { role: 'handler', href: HUB_REGISTRY.handler.path },
  { role: 'business', href: '/portal/partner' },
]

const MOBILE_SERVICE_LINKS = [
  { label: 'Foundation Blueprint', href: '/foundation-blueprint' },
  { label: 'Elevation Blueprint', href: '/elevation-blueprint' },
  { label: 'Our Coaches', href: '/elevation-blueprint' },
  { label: 'Lifestyle Blueprint', href: '/lifestyle-blueprint' },
  { label: 'Campus Connect', href: '/campus-connect' },
  { label: 'Course Connect', href: '/course-connect' },
  { label: 'Budgeting Tool', href: '/budgeting' },
  { label: 'Ad Board', href: '/ad-board' },
]

// ─── Small reusable pieces ─────────────────────────────────────────────────────

function NavLink({ to, children }) {
  return (
    <Link
      to={to}
      style={{
        fontFamily: "'DM Sans', sans-serif",
        fontSize: '14px',
        fontWeight: '500',
        color: '#1E3A5F',
        textDecoration: 'none',
        transition: 'opacity 150ms',
        whiteSpace: 'nowrap',
        display: 'inline-flex',
        alignItems: 'center',
        minHeight: '44px',
      }}
      onMouseEnter={e => (e.currentTarget.style.opacity = '0.7')}
      onMouseLeave={e => (e.currentTarget.style.opacity = '1')}
    >
      {children}
    </Link>
  )
}

function DropdownTrigger({ id, controls, label, isOpen, onClick, onFocus, onMouseEnter, onMouseLeave }) {
  return (
    <button
      id={id}
      aria-expanded={isOpen}
      aria-haspopup="true"
      aria-controls={controls}
      onClick={onClick}
      onFocus={onFocus}
      onMouseEnter={onMouseEnter}
      onMouseLeave={onMouseLeave}
      style={{
        fontFamily: "'DM Sans', sans-serif",
        fontSize: '14px',
        fontWeight: '500',
        color: '#1E3A5F',
        background: 'none',
        border: 'none',
        cursor: 'pointer',
        display: 'flex',
        alignItems: 'center',
        gap: '4px',
        padding: 0,
        transition: 'opacity 150ms',
        whiteSpace: 'nowrap',
        opacity: isOpen ? 0.7 : 1,
      }}
    >
      {label}
      <ChevronDown
        size={14} aria-hidden="true"
        style={{
          transition: 'transform 150ms',
          transform: isOpen ? 'rotate(180deg)' : 'rotate(0deg)',
        }}
      />
    </button>
  )
}

// ─── Main component ────────────────────────────────────────────────────────────

export default function Navbar({ onSearchOpen }) {
  const { user, roles = [] } = useAuth()
  const navigate = useNavigate()
  const dashboardLink = DASHBOARD_ROLE_ROUTES.find(r => roles.includes(r.role)) || null

  const [isServicesOpen, setIsServicesOpen] = useState(false)
  const [isJoinOpen, setIsJoinOpen] = useState(false)
  const [isUserOpen, setIsUserOpen] = useState(false)
  const [isMenuOpen, setIsMenuOpen] = useState(false)
  const [mobileServicesOpen, setMobileServicesOpen] = useState(false)
  const [mobileJoinOpen, setMobileJoinOpen] = useState(false)

  const servicesTimer = useRef(null)
  const joinTimer = useRef(null)
  const menuRef = useRef(null)
  const userRef = useRef(null)
  const servicesRef = useRef(null)
  const joinRef = useRef(null)
  // Escape closes the menu and returns focus to its trigger button, but
  // focusing that button normally re-opens the menu (see onFocus below),
  // which would undo the Escape instantly. These suppress that one re-open.
  const suppressServicesOpenRef = useRef(false)
  const suppressJoinOpenRef = useRef(false)

  const initials = user?.user_metadata?.full_name
    ? user.user_metadata.full_name.charAt(0).toUpperCase()
    : user?.email?.charAt(0).toUpperCase() ?? 'U'

  // Services hover
  const onServicesEnter = () => {
    clearTimeout(servicesTimer.current)
    if (suppressServicesOpenRef.current) return
    setIsServicesOpen(true)
  }
  const onServicesLeave = () => { servicesTimer.current = setTimeout(() => setIsServicesOpen(false), 200) }
  const closeServicesAndReturnFocus = () => {
    setIsServicesOpen(false)
    suppressServicesOpenRef.current = true
    document.getElementById('nav-services-trigger')?.focus()
    setTimeout(() => { suppressServicesOpenRef.current = false }, 0)
  }

  // Join hover
  const onJoinEnter = () => {
    clearTimeout(joinTimer.current)
    if (suppressJoinOpenRef.current) return
    setIsJoinOpen(true)
  }
  const onJoinLeave = () => { joinTimer.current = setTimeout(() => setIsJoinOpen(false), 200) }
  const closeJoinAndReturnFocus = () => {
    setIsJoinOpen(false)
    suppressJoinOpenRef.current = true
    document.getElementById('nav-join-trigger')?.focus()
    setTimeout(() => { suppressJoinOpenRef.current = false }, 0)
  }

  // Click-outside user dropdown
  useEffect(() => {
    if (!isUserOpen) return
    const handler = (e) => { if (userRef.current && !userRef.current.contains(e.target)) setIsUserOpen(false) }
    document.addEventListener('mousedown', handler)
    return () => document.removeEventListener('mousedown', handler)
  }, [isUserOpen])

  // Keyboard trap + body lock for mobile menu
  useEffect(() => {
    if (!isMenuOpen) return

    document.body.style.overflow = 'hidden'

    const handleKey = (e) => {
      if (e.key === 'Escape') { setIsMenuOpen(false); return }
      if (e.key !== 'Tab' || !menuRef.current) return
      const focusable = Array.from(
        menuRef.current.querySelectorAll('a[href], button:not([disabled])')
      )
      if (!focusable.length) return
      const first = focusable[0]
      const last = focusable[focusable.length - 1]
      if (e.shiftKey && document.activeElement === first) { e.preventDefault(); last.focus() }
      else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first.focus() }
    }

    document.addEventListener('keydown', handleKey)
    setTimeout(() => menuRef.current?.querySelector('button')?.focus(), 50)

    return () => {
      document.removeEventListener('keydown', handleKey)
      document.body.style.overflow = ''
    }
  }, [isMenuOpen])

  const handleSignOut = async () => {
    await supabase.auth.signOut()
    setIsUserOpen(false)
    setIsMenuOpen(false)
    navigate('/')
  }

  const closeMenu = () => setIsMenuOpen(false)

  // ─── Auth buttons (desktop) ─────────────────────────────────────────────────
  const desktopAuthSection = user ? (
    <div ref={userRef} style={{ position: 'relative', marginLeft: '8px' }}>
      <button
        onClick={() => setIsUserOpen(v => !v)}
        aria-label="Account menu"
        aria-expanded={isUserOpen}
        style={{
          width: '36px', height: '36px',
          borderRadius: '50%',
          background: '#1E3A5F',
          color: '#F5F0E8',
          border: 'none',
          cursor: 'pointer',
          fontFamily: "'DM Sans', sans-serif",
          fontSize: '14px',
          fontWeight: '600',
          display: 'flex', alignItems: 'center', justifyContent: 'center',
          flexShrink: 0,
        }}
      >
        {initials}
      </button>

      {isUserOpen && (
        <div style={{
          position: 'absolute', top: 'calc(100% + 8px)', right: 0,
          background: '#fff',
          borderRadius: '10px',
          boxShadow: '0px 4px 20px rgba(30,58,95,0.14)',
          minWidth: '160px',
          overflow: 'hidden',
          zIndex: 99,
        }}>
          <Link
            to="/foundation/my-documents"
            onClick={() => setIsUserOpen(false)}
            style={{ display: 'block', padding: '12px 16px', fontFamily: "'DM Sans', sans-serif", fontSize: '14px', color: '#1E3A5F', borderBottom: '1px solid rgba(30,58,95,0.08)' }}
          >
            My Documents
          </Link>
          {dashboardLink && (
            <Link
              to={dashboardLink.href}
              onClick={() => setIsUserOpen(false)}
              style={{ display: 'block', padding: '12px 16px', fontFamily: "'DM Sans', sans-serif", fontSize: '14px', color: '#1E3A5F', borderBottom: '1px solid rgba(30,58,95,0.08)' }}
            >
              Dashboard
            </Link>
          )}
          <Link
            to="/subscription-management"
            onClick={() => setIsUserOpen(false)}
            style={{ display: 'block', padding: '12px 16px', fontFamily: "'DM Sans', sans-serif", fontSize: '14px', color: '#1E3A5F', borderBottom: '1px solid rgba(30,58,95,0.08)' }}
          >
            My Account
          </Link>
          <button
            onClick={handleSignOut}
            style={{ display: 'block', width: '100%', textAlign: 'left', padding: '12px 16px', fontFamily: "'DM Sans', sans-serif", fontSize: '14px', color: '#DC2626', background: 'none', border: 'none', cursor: 'pointer' }}
          >
            Sign Out
          </button>
        </div>
      )}
    </div>
  ) : (
    <div style={{ display: 'flex', alignItems: 'center', marginLeft: '8px' }}>
      <Link
        to="/sign-in"
        style={{
          fontFamily: "'DM Sans', sans-serif", fontSize: '14px', fontWeight: '500',
          color: '#1E3A5F',
          border: '1px solid #1E3A5F', borderRadius: '8px',
          height: '36px', padding: '0 20px',
          display: 'inline-flex', alignItems: 'center',
          textDecoration: 'none',
          whiteSpace: 'nowrap',
        }}
      >
        Sign In
      </Link>
      <Link
        to="/sign-up"
        style={{
          fontFamily: "'DM Sans', sans-serif", fontSize: '14px', fontWeight: '500',
          color: '#F5F0E8',
          background: '#1E3A5F', borderRadius: '8px',
          height: '36px', padding: '0 20px',
          display: 'inline-flex', alignItems: 'center',
          textDecoration: 'none',
          marginLeft: '8px',
          whiteSpace: 'nowrap',
        }}
      >
        Sign Up
      </Link>
    </div>
  )

  // ─── DESKTOP NAVBAR ─────────────────────────────────────────────────────────
  const desktopNav = (
    <header
      className="desktop-nav-only"
      style={{
        background: '#ffffff',
        boxShadow: '0px 1px 4px rgba(30,58,95,0.06)',
        minHeight: '72px',
        position: 'sticky', top: 0, zIndex: 100,
        alignItems: 'center',
        justifyContent: 'space-between',
        paddingLeft: '32px', paddingRight: '32px',
        paddingBottom: '0',
        gap: '24px',
      }}
    >
      {/* Logo */}
      <Link to="/" aria-label="UniBlueprint home" style={{ flexShrink: 0 }}>
        <UBPLogo height={36} />
      </Link>

      {/* Centre nav */}
      <nav
        aria-label="Main navigation"
        style={{ display: 'flex', alignItems: 'center', gap: '32px', flex: 1, justifyContent: 'center' }}
      >
        <NavLink to="/">Home</NavLink>
        <NavLink to="/how-it-works">How It Works</NavLink>

        {/* Services mega dropdown */}
        <div
          ref={servicesRef}
          style={{ position: 'relative' }}
          onMouseEnter={onServicesEnter}
          onMouseLeave={onServicesLeave}
          onBlur={(e) => {
            if (!servicesRef.current?.contains(e.relatedTarget)) setIsServicesOpen(false)
          }}
          onKeyDown={(e) => {
            if (e.key === 'Escape') {
              closeServicesAndReturnFocus()
              return
            }
            if (e.key === 'ArrowDown' || e.key === 'ArrowUp') {
              e.preventDefault()
              const links = Array.from(servicesRef.current?.querySelectorAll('a.dropdown-link') || [])
              if (!links.length) return
              const idx = links.indexOf(document.activeElement)
              if (e.key === 'ArrowDown') links[idx < 0 ? 0 : (idx + 1) % links.length]?.focus()
              else links[idx < 0 ? links.length - 1 : (idx - 1 + links.length) % links.length]?.focus()
            }
          }}
        >
          <DropdownTrigger
            id="nav-services-trigger"
            controls="nav-services-dropdown"
            label="Services"
            isOpen={isServicesOpen}
            onClick={() => setIsServicesOpen(true)}
            onFocus={onServicesEnter}
            onMouseEnter={onServicesEnter}
            onMouseLeave={onServicesLeave}
          />

          {isServicesOpen && (
            // Outer box is transparent and starts flush against the trigger (top: 100%,
            // no gap) so its hoverable area has no dead zone for the mouse to cross on
            // the way from the trigger down to the menu — the visual 20px gap moves to
            // paddingTop on this same hoverable box instead of a position offset, and the
            // actual white card (background/shadow/content) is the inner div below. A gap
            // created via `top: calc(100% + 20px)` on the card itself isn't covered by any
            // element's hit box, so a mouse moving through it fires onMouseLeave before the
            // 200ms close timer's grace period can be cancelled by re-entering the menu —
            // that's what was closing this dropdown before a click could land.
            <div
              style={{ position: 'absolute', top: '100%', left: '50%', transform: 'translateX(-50%)', paddingTop: '20px', zIndex: 99 }}
              onMouseEnter={onServicesEnter}
              onMouseLeave={onServicesLeave}
            >
              <div
                id="nav-services-dropdown"
                role="navigation"
                aria-label="Services menu"
                style={{
                  width: '600px',
                  background: '#ffffff',
                  borderRadius: '12px',
                  boxShadow: '0px 4px 20px rgba(30,58,95,0.14)',
                  padding: '24px',
                  display: 'grid',
                  gridTemplateColumns: '1fr 1fr',
                  gap: '0 24px',
                }}
              >
                {/* Foundation column */}
                <div>
                  <p style={{ fontFamily: "'DM Sans', sans-serif", fontSize: '11px', fontWeight: '600', color: '#5B6270', textTransform: 'uppercase', letterSpacing: '0.08em', marginBottom: '8px' }}>
                    Foundation Blueprint
                  </p>
                  {FOUNDATION_SERVICES.map(({ label, icon: Icon, href }) => (
                    <Link key={label} to={href} className="dropdown-link" onClick={() => setIsServicesOpen(false)}>
                      <Icon size={16} color="#1E3A5F" aria-hidden="true" style={{ flexShrink: 0 }} />
                      {label}
                    </Link>
                  ))}
                </div>

                {/* Elevation column */}
                <div>
                  <p style={{ fontFamily: "'DM Sans', sans-serif", fontSize: '11px', fontWeight: '600', color: '#5B6270', textTransform: 'uppercase', letterSpacing: '0.08em', marginBottom: '8px' }}>
                    Elevation Blueprint
                  </p>
                  {ELEVATION_SERVICES.map(({ label, icon: Icon, href }) => (
                    <Link key={label} to={href} className="dropdown-link" onClick={() => setIsServicesOpen(false)}>
                      <Icon size={16} color="#1E3A5F" aria-hidden="true" style={{ flexShrink: 0 }} />
                      {label}
                    </Link>
                  ))}
                </div>

                {/* Remaining pillars/features, full width, below the two service columns */}
                <div style={{
                  gridColumn: '1 / -1',
                  borderTop: '1px solid rgba(30,58,95,0.08)',
                  marginTop: '16px', paddingTop: '16px',
                  display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: '4px 12px',
                }}>
                  {MORE_PILLARS.map(({ label, icon: Icon, href }) => (
                    <Link key={label} to={href} className="dropdown-link" onClick={() => setIsServicesOpen(false)}>
                      <Icon size={16} color="#1E3A5F" aria-hidden="true" style={{ flexShrink: 0 }} />
                      {label}
                    </Link>
                  ))}
                </div>
              </div>
            </div>
          )}
        </div>

        <NavLink to="/pricing">Pricing</NavLink>
        <NavLink to="/about">About</NavLink>
      </nav>

      {/* Right section */}
      <div style={{ display: 'flex', alignItems: 'center', gap: '20px', flexShrink: 0 }}>
        {/* Search */}
        <button
          onClick={onSearchOpen}
          aria-label="Search"
          style={{
            width: '44px',
            height: '44px',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            background: 'none',
            border: 'none',
            cursor: 'pointer',
            color: '#5B6270',
            transition: 'color 150ms',
            flexShrink: 0,
          }}
          onMouseEnter={e => (e.currentTarget.style.color = '#1E3A5F')}
          onMouseLeave={e => (e.currentTarget.style.color = '#5B6270')}
        >
          <Search size={20} aria-hidden="true" />
        </button>

        <Link
          to="/for-universities"
          style={{
            fontFamily: "'DM Sans', sans-serif", fontSize: '13px',
            color: '#5B6270', textDecoration: 'none',
            transition: 'color 150ms', whiteSpace: 'nowrap',
          }}
          onMouseEnter={e => (e.currentTarget.style.color = '#1E3A5F')}
          onMouseLeave={e => (e.currentTarget.style.color = '#5B6270')}
        >
          For Universities
        </Link>

        {/* Join the Team dropdown */}
        <div
          ref={joinRef}
          style={{ position: 'relative' }}
          onMouseEnter={onJoinEnter}
          onMouseLeave={onJoinLeave}
          onBlur={(e) => {
            if (!joinRef.current?.contains(e.relatedTarget)) setIsJoinOpen(false)
          }}
          onKeyDown={(e) => {
            if (e.key === 'Escape') {
              closeJoinAndReturnFocus()
              return
            }
            if (e.key === 'ArrowDown' || e.key === 'ArrowUp') {
              e.preventDefault()
              const links = Array.from(joinRef.current?.querySelectorAll('a.dropdown-link') || [])
              if (!links.length) return
              const idx = links.indexOf(document.activeElement)
              if (e.key === 'ArrowDown') links[idx < 0 ? 0 : (idx + 1) % links.length]?.focus()
              else links[idx < 0 ? links.length - 1 : (idx - 1 + links.length) % links.length]?.focus()
            }
          }}
        >
          <DropdownTrigger
            id="nav-join-trigger"
            controls="nav-join-dropdown"
            label="Join the Team"
            isOpen={isJoinOpen}
            onClick={() => setIsJoinOpen(true)}
            onFocus={onJoinEnter}
            onMouseEnter={onJoinEnter}
            onMouseLeave={onJoinLeave}
          />

          {isJoinOpen && (
            // Same fix as the Services dropdown above: transparent outer box flush
            // against the trigger (no dead zone for the mouse to cross), visual 20px gap
            // moved to paddingTop instead of a position offset the hoverable area doesn't
            // cover.
            <div
              style={{ position: 'absolute', top: '100%', right: 0, paddingTop: '20px', zIndex: 99 }}
              onMouseEnter={onJoinEnter}
              onMouseLeave={onJoinLeave}
            >
              <div
                id="nav-join-dropdown"
                role="navigation"
                aria-label="Join the Team menu"
                style={{
                  background: '#ffffff',
                  borderRadius: '10px',
                  boxShadow: '0px 4px 20px rgba(30,58,95,0.14)',
                  padding: '8px',
                  minWidth: '180px',
                }}
              >
                {JOIN_LINKS.map(({ label, href }) => (
                  <Link key={label} to={href} className="dropdown-link" onClick={() => setIsJoinOpen(false)}>
                    {label}
                  </Link>
                ))}
              </div>
            </div>
          )}
        </div>

        {/* Auth */}
        {desktopAuthSection}
      </div>
    </header>
  )

  // ─── MOBILE NAVBAR ──────────────────────────────────────────────────────────
  const mobileNav = (
    <header
      className="mobile-nav-only"
      style={{
        background: '#ffffff',
        boxShadow: '0px 1px 4px rgba(30,58,95,0.06)',
        minHeight: '56px',
        position: 'sticky', top: 0, zIndex: 100,
        alignItems: 'center',
        justifyContent: 'space-between',
        paddingLeft: '16px', paddingRight: '16px',
        paddingBottom: '0',
      }}
    >
      <Link to="/" aria-label="UniBlueprint home">
        <UBPLogo height={32} />
      </Link>

      <div style={{ display: 'flex', alignItems: 'center', gap: '4px' }}>
        {/* Collapsed auth icon */}
        {user ? (
          <button
            onClick={() => setIsMenuOpen(true)}
            aria-label="Open account menu"
            style={{ width: '44px', height: '44px', display: 'flex', alignItems: 'center', justifyContent: 'center', background: 'none', border: 'none', cursor: 'pointer' }}
          >
            <div style={{
              width: '28px', height: '28px', borderRadius: '50%',
              background: '#1E3A5F', color: '#F5F0E8',
              display: 'flex', alignItems: 'center', justifyContent: 'center',
              fontFamily: "'DM Sans', sans-serif", fontSize: '12px', fontWeight: '600',
            }}>
              {initials}
            </div>
          </button>
        ) : (
          <Link
            to="/sign-in"
            aria-label="Sign in"
            style={{ width: '44px', height: '44px', display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#1E3A5F' }}
          >
            <LogIn size={22} />
          </Link>
        )}

        <button
          onClick={() => setIsMenuOpen(true)}
          aria-label="Open navigation menu"
          aria-expanded={isMenuOpen}
          aria-controls="mobile-menu"
          style={{ width: '44px', height: '44px', display: 'flex', alignItems: 'center', justifyContent: 'center', background: 'none', border: 'none', cursor: 'pointer', color: '#1E3A5F' }}
        >
          <Menu size={24} aria-hidden="true" />
        </button>
      </div>
    </header>
  )

  // ─── MOBILE MENU ────────────────────────────────────────────────────────────
  const mobileSubLinkStyle = {
    display: 'block',
    fontFamily: "'DM Sans', sans-serif",
    fontSize: '15px',
    color: '#1E3A5F',
    padding: '10px 24px 10px 32px',
    textDecoration: 'none',
    opacity: 0.8,
  }

  const mobilePrimaryLinkStyle = {
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'space-between',
    fontFamily: "'DM Serif Display', serif",
    fontSize: '24px',
    color: '#1E3A5F',
    padding: '20px 24px',
    borderBottom: '1px solid rgba(30,58,95,0.08)',
    textDecoration: 'none',
    background: 'none',
    border: 'none',
    width: '100%',
    textAlign: 'left',
    cursor: 'pointer',
  }

  const mobileMenu = (
    <>
      {/* Backdrop */}
      <div
        aria-hidden="true"
        onClick={closeMenu}
        style={{
          position: 'fixed', inset: 0,
          background: 'rgba(0,0,0,0.3)',
          zIndex: 199,
          opacity: isMenuOpen ? 1 : 0,
          pointerEvents: isMenuOpen ? 'auto' : 'none',
          transition: 'opacity 300ms',
        }}
      />

      {/* Menu panel */}
      <div
        id="mobile-menu"
        ref={menuRef}
        role="dialog"
        aria-modal="true"
        aria-label="Navigation menu"
        style={{
          position: 'fixed', top: 0, right: 0, bottom: 0, width: '100%',
          background: '#F5F0E8',
          zIndex: 200,
          transform: isMenuOpen ? 'translateX(0)' : 'translateX(100%)',
          transition: isMenuOpen ? 'transform 300ms ease-out' : 'transform 250ms ease-in',
          overflowY: 'auto',
          display: 'flex',
          flexDirection: 'column',
        }}
      >
        {/* Top bar */}
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', position: 'relative', padding: '16px 16px 0' }}>
          <Link to="/" onClick={closeMenu} aria-label="UniBlueprint home">
            <UBPLogo height={48} />
          </Link>
          <button
            onClick={closeMenu}
            aria-label="Close navigation menu"
            style={{
              position: 'absolute', right: '4px', top: '8px',
              width: '44px', height: '44px',
              display: 'flex', alignItems: 'center', justifyContent: 'center',
              background: 'none', border: 'none', cursor: 'pointer', color: '#1E3A5F',
            }}
          >
            <X size={28} />
          </button>
        </div>

        {/* Links */}
        <nav aria-label="Mobile navigation" style={{ marginTop: '16px', flex: 1 }}>
          <Link to="/" onClick={closeMenu} style={{ ...mobilePrimaryLinkStyle, borderBottom: '1px solid rgba(30,58,95,0.08)' }}>Home</Link>
          <Link to="/how-it-works" onClick={closeMenu} style={{ ...mobilePrimaryLinkStyle, borderBottom: '1px solid rgba(30,58,95,0.08)' }}>How It Works</Link>

          {/* Services expandable */}
          <div>
            <button
              onClick={() => setMobileServicesOpen(v => !v)}
              aria-expanded={mobileServicesOpen}
              aria-controls="mobile-services-panel"
              style={{ ...mobilePrimaryLinkStyle, borderBottom: mobileServicesOpen ? 'none' : '1px solid rgba(30,58,95,0.08)' }}
            >
              Services
              <ChevronDown size={20} aria-hidden="true" style={{ transition: 'transform 200ms', transform: mobileServicesOpen ? 'rotate(180deg)' : 'rotate(0deg)', flexShrink: 0 }} />
            </button>
            <div id="mobile-services-panel" hidden={!mobileServicesOpen}>
              <div style={{ borderBottom: '1px solid rgba(30,58,95,0.08)', paddingBottom: '8px' }}>
                {MOBILE_SERVICE_LINKS.map(({ label, href }) => (
                  <Link key={label} to={href} onClick={closeMenu} style={mobileSubLinkStyle}>{label}</Link>
                ))}
              </div>
            </div>
          </div>

          <Link to="/pricing" onClick={closeMenu} style={{ ...mobilePrimaryLinkStyle, borderBottom: '1px solid rgba(30,58,95,0.08)' }}>Pricing</Link>
          <Link to="/about" onClick={closeMenu} style={{ ...mobilePrimaryLinkStyle, borderBottom: '1px solid rgba(30,58,95,0.08)' }}>About</Link>
          <Link to="/for-universities" onClick={closeMenu} style={{ ...mobilePrimaryLinkStyle, borderBottom: '1px solid rgba(30,58,95,0.08)' }}>For Universities</Link>

          {/* Join the Team expandable */}
          <div>
            <button
              onClick={() => setMobileJoinOpen(v => !v)}
              aria-expanded={mobileJoinOpen}
              aria-controls="mobile-join-panel"
              style={{ ...mobilePrimaryLinkStyle, borderBottom: mobileJoinOpen ? 'none' : '1px solid rgba(30,58,95,0.08)' }}
            >
              Join the Team
              <ChevronDown size={20} aria-hidden="true" style={{ transition: 'transform 200ms', transform: mobileJoinOpen ? 'rotate(180deg)' : 'rotate(0deg)', flexShrink: 0 }} />
            </button>
            <div id="mobile-join-panel" hidden={!mobileJoinOpen}>
              <div style={{ borderBottom: '1px solid rgba(30,58,95,0.08)', paddingBottom: '8px' }}>
                {JOIN_LINKS.map(({ label, href }) => (
                  <Link key={label} to={href} onClick={closeMenu} style={mobileSubLinkStyle}>{label}</Link>
                ))}
              </div>
            </div>
          </div>
        </nav>

        {/* Bottom auth buttons */}
        <div style={{ padding: '24px 24px 40px', display: 'flex', flexDirection: 'column', gap: '12px' }}>
          {user ? (
            <>
              <Link
                to="/foundation/my-documents"
                onClick={closeMenu}
                style={{
                  display: 'flex', alignItems: 'center', justifyContent: 'center',
                  height: '52px', borderRadius: '8px',
                  border: '1px solid #1E3A5F',
                  fontFamily: "'DM Sans', sans-serif", fontSize: '15px', fontWeight: '600',
                  color: '#1E3A5F', textDecoration: 'none',
                }}
              >
                My Documents
              </Link>
              {dashboardLink && (
                <Link
                  to={dashboardLink.href}
                  onClick={closeMenu}
                  style={{
                    display: 'flex', alignItems: 'center', justifyContent: 'center',
                    height: '52px', borderRadius: '8px',
                    border: '1px solid #1E3A5F',
                    fontFamily: "'DM Sans', sans-serif", fontSize: '15px', fontWeight: '600',
                    color: '#1E3A5F', textDecoration: 'none',
                  }}
                >
                  Dashboard
                </Link>
              )}
              <Link
                to="/subscription-management"
                onClick={closeMenu}
                style={{
                  display: 'flex', alignItems: 'center', justifyContent: 'center',
                  height: '52px', borderRadius: '8px',
                  border: '1px solid #1E3A5F',
                  fontFamily: "'DM Sans', sans-serif", fontSize: '15px', fontWeight: '600',
                  color: '#1E3A5F', textDecoration: 'none',
                }}
              >
                My Account
              </Link>
              <button
                onClick={handleSignOut}
                style={{
                  height: '52px', borderRadius: '8px',
                  background: '#1E3A5F', border: 'none',
                  fontFamily: "'DM Sans', sans-serif", fontSize: '15px', fontWeight: '600',
                  color: '#F5F0E8', cursor: 'pointer',
                }}
              >
                Sign Out
              </button>
            </>
          ) : (
            <>
              <Link
                to="/sign-in"
                onClick={closeMenu}
                style={{
                  display: 'flex', alignItems: 'center', justifyContent: 'center',
                  height: '52px', borderRadius: '8px',
                  border: '1px solid #1E3A5F',
                  fontFamily: "'DM Sans', sans-serif", fontSize: '15px', fontWeight: '600',
                  color: '#1E3A5F', textDecoration: 'none',
                }}
              >
                Sign In
              </Link>
              <Link
                to="/sign-up"
                onClick={closeMenu}
                style={{
                  display: 'flex', alignItems: 'center', justifyContent: 'center',
                  height: '52px', borderRadius: '8px',
                  background: '#1E3A5F', border: 'none',
                  fontFamily: "'DM Sans', sans-serif", fontSize: '15px', fontWeight: '600',
                  color: '#F5F0E8', textDecoration: 'none',
                }}
              >
                Sign Up
              </Link>
            </>
          )}
        </div>
      </div>
    </>
  )

  return (
    <>
      {desktopNav}
      {mobileNav}
      {mobileMenu}
    </>
  )
}
