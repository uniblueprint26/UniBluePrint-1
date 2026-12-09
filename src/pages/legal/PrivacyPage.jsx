import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { Helmet } from 'react-helmet-async'
import { Download, Trash2, Loader2 } from 'lucide-react'
import { supabase } from '../../lib/supabase'
import { invokeFunction } from '../../lib/invokeFunction'
import { useAuth } from '../../context/AuthContext'
import {
  FormCard, FormField, FormInput, FormTextarea, FormSelect,
  SubmitButton, SuccessCard, ErrorBanner, FormConsent, parseDbError,
} from '../../components/ui/Form'
import { SUPPORT_EMAIL } from '../../lib/site'

// GDPR request workflow:
// 1. New row inserted into gdpr_requests (name/email for anonymous website
//    visitors, or user_id for logged-in app users, see PrivacyDataScreen.jsx)
// 2. Operations reviews it from their portal, verifies identity if needed
// 3. Action performed (deletion, export, correction, or restriction) within
//    the 30-day due_at deadline the table computes automatically
// 4. Status updated to 'completed' from the Operations portal
// 5. Confirmation sent to the requester
// See migration 20260824130000_gdpr_system.sql for the real table this writes to.

const REQUEST_TYPES = [
  { value: 'deletion',    label: 'Delete my data' },
  { value: 'export',      label: 'Access my data' },
  { value: 'correction',  label: 'Correct my data' },
  { value: 'restriction', label: 'Restrict processing' },
]

const H  = { fontFamily: "'DM Serif Display', serif", fontSize: '22px', color: '#1E3A5F', marginBottom: '12px' }
const H3 = { fontFamily: "'DM Serif Display', serif", fontSize: '17px', color: '#1E3A5F', marginBottom: '8px', marginTop: '20px' }
const P  = { fontFamily: "'DM Sans', sans-serif", fontSize: '14px', color: '#5B6270', lineHeight: 1.8, marginBottom: '12px' }
const LI = { marginBottom: '6px' }
const TH = { padding: '10px 12px', textAlign: 'left', background: '#F5F0E8', color: '#1E3A5F', fontWeight: '600', fontSize: '12px', textTransform: 'uppercase', letterSpacing: '0.04em', fontFamily: "'DM Sans', sans-serif" }
const TD = { padding: '10px 12px', borderBottom: '1px solid rgba(30,58,95,0.08)', fontFamily: "'DM Sans', sans-serif", fontSize: '13px', color: '#6B7280' }

function Section({ title, children }) {
  return (
    <div style={{ marginBottom: '40px' }}>
      <h2 style={H}>{title}</h2>
      {children}
    </div>
  )
}

function RetentionTable() {
  const rows = [
    ['Account data',             'Name, email, profile information',                   'Duration of account. Deleted when you delete your account'],
    ['Usage data',               'Page views, feature interactions, session logs',     '26 months'],
    ['Calendar, Live and notes', 'Calendar events, Live moments, award votes, time capsule notes, Split the bill entries', 'Duration of account, and removed when you delete it. Live moments are visible for 24 hours, then private to you'],
    ['Payment records',          'Transaction amounts, dates, Stripe references',      '7 years (Irish tax and accounting law)'],
    ['Support communications',   'Email threads, in-app support messages',             '3 years after last contact'],
    ['Marketing consent',        'Opt-in records, unsubscribe timestamps',             'Until consent withdrawn, plus 1 year'],
    ['Campus Ambassador data',   'Role application details, activity records',          '3 years after end of role'],
    ['Cookie consent',           'Banner consent preference stored in local storage',  '1 year from consent date'],
  ]
  return (
    <div style={{ overflowX: 'auto', marginTop: '16px' }}>
      <table style={{ width: '100%', borderCollapse: 'collapse' }}>
        <thead>
          <tr>
            <th style={TH}>Category</th>
            <th style={TH}>Data included</th>
            <th style={TH}>Retention period</th>
          </tr>
        </thead>
        <tbody>
          {rows.map(([cat, data, period]) => (
            <tr key={cat}>
              <td style={{ ...TD, fontWeight: 600, color: '#1E3A5F', whiteSpace: 'nowrap' }}>{cat}</td>
              <td style={TD}>{data}</td>
              <td style={TD}>{period}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  )
}

export function GdprForm({ defaultRequestType = '' }) {
  const [form, setForm] = useState({ name: '', email: '', request_type: defaultRequestType, message: '' })
  const [honeypot, setHoneypot] = useState('')
  const [loading, setLoading]   = useState(false)
  const [success, setSuccess]   = useState(false)
  const [error, setError]       = useState(null)
  const set = key => e => setForm(f => ({ ...f, [key]: e.target.value }))

  async function handleSubmit(e) {
    e.preventDefault()
    if (honeypot) { setSuccess(true); return }
    setLoading(true); setError(null)
    const { error: dbError } = await supabase.from('gdpr_requests').insert([{ ...form, status: 'pending' }])
    if (dbError) { setError(parseDbError(dbError)); setLoading(false) }
    else setSuccess(true)
  }

  if (success) return <SuccessCard title="Request received" subtitle="We will process your request within 30 days as required by GDPR." />
  return (
    <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
      <input type="text" name="website" value={honeypot} onChange={e => setHoneypot(e.target.value)} style={{ display: 'none' }} tabIndex={-1} autoComplete="off" />
      {error && <ErrorBanner message={error} onRetry={() => setError(null)} />}
      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '16px' }}>
        <FormField label="Full name">
          <FormInput value={form.name} onChange={set('name')} placeholder="Your name" required />
        </FormField>
        <FormField label="Email">
          <FormInput type="email" value={form.email} onChange={set('email')} placeholder="you@example.ie" required />
        </FormField>
      </div>
      <FormField label="Request type">
        <FormSelect value={form.request_type} onChange={set('request_type')} required>
          <option value="">Select request type</option>
          {REQUEST_TYPES.map(r => <option key={r.value} value={r.value}>{r.label}</option>)}
        </FormSelect>
      </FormField>
      <FormField label="Message" hint="Tell us more about your request (optional).">
        <FormTextarea value={form.message} onChange={set('message')} placeholder="Additional details..." rows={4} />
      </FormField>
      <FormConsent />
      <SubmitButton loading={loading} label="Submit request" />
    </form>
  )
}

// ─── Self-service export/delete (logged-in users only) ─────────────────────
// Same two operations PrivacyDataScreen.jsx already ships on mobile
// (export_my_gdpr_data RPC + delete-account Edge Function), ported to the
// browser: no Share API here, so export downloads a JSON file via a Blob
// instead, and there's no native Alert.alert, so deletion gets an inline
// confirm panel before it fires.

const actionBtnBase = {
  height: '48px', borderRadius: '8px', border: 'none',
  fontFamily: "'DM Sans', sans-serif", fontSize: '14px', fontWeight: '600',
  display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '8px',
  width: '100%', transition: 'background 150ms',
}

function GdprSelfServiceActions({ user }) {
  const navigate = useNavigate()
  const [busy, setBusy] = useState(null) // 'export' | 'delete' | null
  const [error, setError] = useState(null)
  const [confirming, setConfirming] = useState(false)

  async function handleExport() {
    setBusy('export'); setError(null)
    try {
      const { data, error: rpcError } = await supabase.rpc('export_my_gdpr_data')
      if (rpcError) throw rpcError
      // Best-effort audit trail, mirrors the mobile app; must not block the
      // download if this insert fails for any reason.
      supabase.from('gdpr_requests').insert({
        user_id: user.id, request_type: 'export', status: 'completed',
        processed_at: new Date().toISOString(), notes: 'Self-service export via website.',
      }).then(({ error: logError }) => {
        if (logError) console.warn('gdpr_requests log insert failed (non-blocking):', logError)
      })
      const blob = new Blob([JSON.stringify(data ?? {}, null, 2)], { type: 'application/json' })
      const url = URL.createObjectURL(blob)
      const a = document.createElement('a')
      a.href = url
      a.download = `uniblueprint-my-data-${new Date().toISOString().slice(0, 10)}.json`
      document.body.appendChild(a)
      a.click()
      a.remove()
      setTimeout(() => URL.revokeObjectURL(url), 0)
    } catch (err) {
      setError(err.message || 'Something went wrong. Please try again.')
    } finally {
      setBusy(null)
    }
  }

  async function handleDelete() {
    setBusy('delete'); setError(null)
    try {
      await invokeFunction('delete-account')
      await supabase.auth.signOut()
      navigate('/')
    } catch (err) {
      setError(err.message || 'Something went wrong. Please try again.')
      setBusy(null)
    }
  }

  return (
    <div style={{ marginBottom: '28px', paddingBottom: '28px', borderBottom: '1px solid rgba(30,58,95,0.1)' }}>
      <h3 style={H3}>Logged in as {user.email}</h3>
      <p style={P}>Get an instant copy of your data, or delete your account. Both actions run immediately, no 30-day wait.</p>
      {error && <ErrorBanner message={error} onRetry={() => setError(null)} />}
      <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
        <button
          onClick={handleExport}
          disabled={busy !== null}
          style={{
            ...actionBtnBase,
            background: busy === 'export' ? 'rgba(30,58,95,0.7)' : '#1E3A5F',
            color: '#F5F0E8',
            cursor: busy !== null ? 'not-allowed' : 'pointer',
          }}
        >
          {busy === 'export'
            ? <Loader2 size={16} aria-hidden="true" style={{ animation: 'spin 0.8s linear infinite' }} />
            : <Download size={16} aria-hidden="true" />}
          {busy === 'export' ? 'Preparing your data...' : 'Download my data'}
        </button>

        {!confirming ? (
          <button
            onClick={() => setConfirming(true)}
            disabled={busy !== null}
            style={{
              ...actionBtnBase,
              background: 'transparent',
              border: '1.5px solid #DC2626',
              color: '#DC2626',
              cursor: busy !== null ? 'not-allowed' : 'pointer',
            }}
          >
            <Trash2 size={16} aria-hidden="true" />
            Delete my account
          </button>
        ) : (
          <div style={{ background: 'rgba(220,38,38,0.06)', borderRadius: '8px', padding: '16px' }}>
            <p style={{ ...P, color: '#1E3A5F', marginBottom: '12px' }}>
              This permanently deletes your account and cannot be undone. Are you sure?
            </p>
            <div style={{ display: 'flex', gap: '10px' }}>
              <button
                onClick={() => setConfirming(false)}
                disabled={busy !== null}
                style={{
                  ...actionBtnBase,
                  background: 'transparent',
                  border: '1.5px solid rgba(30,58,95,0.2)',
                  color: '#1E3A5F',
                  cursor: busy !== null ? 'not-allowed' : 'pointer',
                }}
              >
                Cancel
              </button>
              <button
                onClick={handleDelete}
                disabled={busy !== null}
                style={{
                  ...actionBtnBase,
                  background: busy === 'delete' ? 'rgba(220,38,38,0.7)' : '#DC2626',
                  color: '#F5F0E8',
                  cursor: busy !== null ? 'not-allowed' : 'pointer',
                }}
              >
                {busy === 'delete'
                  ? <Loader2 size={16} aria-hidden="true" style={{ animation: 'spin 0.8s linear infinite' }} />
                  : <Trash2 size={16} aria-hidden="true" />}
                {busy === 'delete' ? 'Deleting...' : 'Yes, delete my account'}
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  )
}

function GdprSection() {
  const { user } = useAuth()
  return (
    <>
      {user && <GdprSelfServiceActions user={user} />}
      <p style={{ ...P, marginBottom: '16px' }}>
        {user
          ? 'For a correction or restriction request, or anything not covered above, submit a request below.'
          : 'Submit a request below and we will process it within 30 days.'}
      </p>
      <GdprForm />
    </>
  )
}

export default function PrivacyPage() {
  return (
    <>
      <Helmet>
        <title>Privacy Policy | UniBlueprint</title>
        <meta name="description" content="UniBlueprint Privacy Policy, how we collect, use, and protect your personal data under GDPR and the Irish Data Protection Act 2018." />
        <meta property="og:title" content="Privacy Policy | UniBlueprint" />
        <meta property="og:description" content="UniBlueprint Privacy Policy, how we collect, use, and protect your personal data under GDPR and the Irish Data Protection Act 2018." />
      </Helmet>

      <section style={{ background: '#FFFFFF', padding: '80px 24px', textAlign: 'center' }}>
        <h1 style={{ fontFamily: "'DM Serif Display', serif", fontSize: '44px', color: '#1E3A5F' }}>
          Privacy Policy
        </h1>
        <p style={{ fontFamily: "'DM Sans', sans-serif", fontSize: '14px', color: '#5B6270', marginTop: '8px' }}>
          Last updated: November 2026
        </p>
      </section>

      <section style={{ background: '#F5F0E8', padding: '64px 24px' }}>
        <div style={{ maxWidth: '760px', margin: '0 auto' }}>
          <div style={{
            background: '#FFFFFF', borderRadius: '12px',
            boxShadow: '0px 2px 12px rgba(30,58,95,0.08)',
            padding: '48px 40px',
          }}>

            <Section title="1. Who We Are">
              <p style={P}>UniBlueprint Limited is the data controller for personal data collected through the UniBlueprint platform. We are a company registered in Ireland under company number 826545, with our registered office at Ballyhaunis Road, Claremorris, Co. Mayo, F12 V0F9, Ireland, and we operate under the EU General Data Protection Regulation (GDPR) 2016/679 and the Irish Data Protection Act 2018.</p>
              <p style={P}>
                For privacy-related queries, contact us at{' '}
                <a href={`mailto:${SUPPORT_EMAIL}`} style={{ color: '#1E3A5F', fontWeight: '500' }}>{SUPPORT_EMAIL}</a>.
                {' '}For GDPR requests, use the form at the bottom of this page.
              </p>
            </Section>

            <Section title="2. Data We Collect">
              <p style={P}>We collect the following categories of personal data:</p>
              <ul style={{ ...P, paddingLeft: '20px' }}>
                <li style={LI}><strong style={{ color: '#1E3A5F' }}>Account data:</strong> name, email address, and password (stored as a secure hash).</li>
                <li style={LI}><strong style={{ color: '#1E3A5F' }}>Profile data:</strong> institution, course, year of study or pathway, and preferences you provide.</li>
                <li style={LI}><strong style={{ color: '#1E3A5F' }}>Service request data:</strong> CV content, essays, cover letters, application materials, and coaching notes you submit for Foundation Blueprint or Elevation Blueprint services.</li>
                <li style={LI}><strong style={{ color: '#1E3A5F' }}>Community data:</strong> posts, replies, and messages you create in Campus Connect or Course Connect, and listings, boards, questions and answers you post.</li>
                <li style={LI}><strong style={{ color: '#1E3A5F' }}>Safety data:</strong> reports you make about content or people, reports made about you, and the members you block. We use these to keep the community safe and to act on reports.</li>
                <li style={LI}><strong style={{ color: '#1E3A5F' }}>Payment data:</strong> processed by Stripe on our behalf. We do not store your card number, CVV, or full payment details, only a Stripe customer reference. Payments are made on the website only. The iOS and Android apps do not take payments.</li>
                <li style={LI}><strong style={{ color: '#1E3A5F' }}>Usage data:</strong> pages visited, features used, session duration, and in-app interactions such as which partner offers and cards you open.</li>
                <li style={LI}><strong style={{ color: '#1E3A5F' }}>Budget goals:</strong> if you use the Budgeting tool, the goals and amounts you choose to save to your account.</li>
                <li style={LI}><strong style={{ color: '#1E3A5F' }}>Photos and clips:</strong> pictures and short videos you choose from your photo library for your profile, posts or listings. We only access the ones you pick.</li>
                <li style={LI}><strong style={{ color: '#1E3A5F' }}>Follows:</strong> the people you follow, and, when that option is switched on, the partners and coaches you follow. Others cannot see who follows a partner or coach. They only see a total.</li>
                <li style={LI}><strong style={{ color: '#1E3A5F' }}>Saved on your phone only (mobile app):</strong> your favourite discount cards, the deals you mark as used, the hidden extras you have found, your member codes (worked out on your phone from your account, never sent to us) and any Foundation answers you save before ordering. These stay on your phone and are not sent to our servers. Deleting the app removes them.</li>
                <li style={LI}><strong style={{ color: '#1E3A5F' }}>Date of birth:</strong> collected at sign up to confirm you are 18 or over.</li>
                <li style={LI}><strong style={{ color: '#1E3A5F' }}>Location (mobile app, optional):</strong> only when you tap Find Near Me, and only while the app is open. It is read on your phone to sort partners by distance and is not sent to our servers or stored.</li>
                <li style={LI}><strong style={{ color: '#1E3A5F' }}>Calendar:</strong> events you type into the UniBlueprint Calendar, the names of your calendars, and events you bring in from a calendar link are saved to your account and are private to you. If you choose to bring in your phone calendar, the app reads the calendars you pick, only after you say yes, and only to show them to you. It never writes to your phone calendar. Events read from your phone stay on your phone and are not sent to us.</li>
                <li style={LI}><strong style={{ color: '#1E3A5F' }}>Camera and Live moments (mobile app):</strong> the camera is used only inside Live, after we explain why. The photo you take, and the caption you write, are uploaded as a Live moment and shown to the audience you choose for 24 hours. After that it moves to a private archive that only you can open. We do not record video or sound and the app uses no microphone.</li>
                <li style={LI}><strong style={{ color: '#1E3A5F' }}>Coach ratings:</strong> the star rating you give a coach in the app, one per coach, linked to your account. Ratings help other members choose a coach.</li>
                <li style={LI}><strong style={{ color: '#1E3A5F' }}>Award votes:</strong> your vote in the UBP Awards, one per category. Votes are used only to count results. Other members cannot see how you voted.</li>
                <li style={LI}><strong style={{ color: '#1E3A5F' }}>Time capsule notes:</strong> the short private note you write to your future self. It is locked until the capsule opens and only you can read it. It is shared only if you choose to post it as a Take.</li>
                <li style={LI}><strong style={{ color: '#1E3A5F' }}>Split the bill entries:</strong> the item name, the amount, who paid and who has settled up, for splits you create or are added to by a friend. This is tracking only. UniBlueprint never holds, collects or moves money.</li>
                <li style={LI}><strong style={{ color: '#1E3A5F' }}>Push notification token and notifications (mobile app):</strong> if you allow notifications, an identifier for your phone so we can send them. You can say no when we ask, and turn them off at any time in your phone settings or in the app. The token is removed when you sign out.</li>
                <li style={LI}><strong style={{ color: '#1E3A5F' }}>Device and technical data:</strong> browser type, operating system, IP address, and device identifiers (collected automatically when you visit the Platform).</li>
                <li style={LI}><strong style={{ color: '#1E3A5F' }}>Marketing preferences:</strong> your opt-in or opt-out status for marketing communications.</li>
              </ul>
            </Section>

            <Section title="3. How We Use Your Data">
              <p style={P}>We use your personal data to:</p>
              <ul style={{ ...P, paddingLeft: '20px' }}>
                <li style={LI}>Create and manage your Account and provide access to UniBlueprint services;</li>
                <li style={LI}>Process payments via Stripe for Pro subscriptions and individual services;</li>
                <li style={LI}>Deliver Foundation Blueprint outputs via Campus Handlers and Elevation Blueprint sessions via Uni Coaches;</li>
                <li style={LI}>Operate Campus Connect and Course Connect community features, including Live moments, award voting, time capsule notes and Split the bill;</li>
                <li style={LI}>Review reports, enforce our Community Standards and act against content or accounts that break them;</li>
                <li style={LI}>Show you your own calendar, including your phone calendar when you allow it;</li>
                <li style={LI}>Send notifications you have allowed, such as new posts from people you follow, trending posts and reminders;</li>
                <li style={LI}>Send transactional emails (order confirmations, delivery notifications, password resets);</li>
                <li style={LI}>Send marketing communications via Mailchimp, only where you have provided explicit, separate opt-in consent for marketing emails, distinct from your account and transactional emails;</li>
                <li style={LI}>Analyse usage to improve the Platform and fix issues;</li>
                <li style={LI}>Detect and prevent fraud and misuse;</li>
                <li style={LI}>Comply with our legal obligations under Irish and EU law.</li>
              </ul>
            </Section>

            <Section title="4. Legal Basis for Processing">
              <p style={P}>We process your personal data on the following legal bases under Article 6 of GDPR:</p>
              <ul style={{ ...P, paddingLeft: '20px' }}>
                <li style={LI}><strong style={{ color: '#1E3A5F' }}>Contract (Article 6(1)(b)):</strong> to create your Account, deliver services you have requested, and process related payments.</li>
                <li style={LI}><strong style={{ color: '#1E3A5F' }}>Legitimate interests (Article 6(1)(f)):</strong> to improve the Platform, detect fraud, ensure security, and send service-related communications. Our interests do not override your rights and freedoms.</li>
                <li style={LI}><strong style={{ color: '#1E3A5F' }}>Consent (Article 6(1)(a)):</strong> for marketing emails and analytics cookies. You can withdraw consent at any time without affecting any prior processing.</li>
                <li style={LI}><strong style={{ color: '#1E3A5F' }}>Legal obligation (Article 6(1)(c)):</strong> to retain financial records for 7 years and to comply with data protection law.</li>
              </ul>
            </Section>

            <Section title="5. Data Sharing and Third Parties">
              <p style={P}>We share your personal data with the following third parties only where necessary to provide the Platform:</p>
              <ul style={{ ...P, paddingLeft: '20px' }}>
                <li style={LI}><strong style={{ color: '#1E3A5F' }}>Supabase:</strong> database hosting and user authentication infrastructure. Data stored within the EU.</li>
                <li style={LI}><strong style={{ color: '#1E3A5F' }}>Stripe:</strong> payment processing. Stripe is the data controller for your card data under their own Privacy Policy. A Data Processing Agreement is in place under GDPR Article 28.</li>
                <li style={LI}><strong style={{ color: '#1E3A5F' }}>Expo (push notifications):</strong> delivers push notifications to the UniBlueprint mobile app. The notification text and your device token pass through Expo, and then Apple, or Google through its Firebase Cloud Messaging service on Android.</li>
                <li style={LI}><strong style={{ color: '#1E3A5F' }}>Sentry (error reports):</strong> if enabled in the mobile app, receives crash and error reports with technical device information, not the content of your posts or messages.</li>
                <li style={LI}><strong style={{ color: '#1E3A5F' }}>Resend:</strong> transactional email delivery (order confirmations, password resets).</li>
                <li style={LI}><strong style={{ color: '#1E3A5F' }}>Mailchimp:</strong> marketing email delivery, only for users who have explicitly opted in via the marketing-consent checkbox on sign-up or early-access sign-up. We do not share your data with Mailchimp unless you have ticked that box.</li>
                <li style={LI}><strong style={{ color: '#1E3A5F' }}>Google Analytics:</strong> platform usage analytics, only if you have accepted analytics cookies via the consent banner.</li>
              </ul>
              <p style={P}>We do not sell, rent, or trade your personal data to any third party. We may disclose your data where required by Irish or EU law, court order, or lawful request from a public authority.</p>
              <p style={P}>Campus Handlers and Uni Coaches access only the content you explicitly submit for review as part of a service request. They operate under confidentiality obligations and may not retain or reuse your content.</p>
            </Section>

            <Section title="6. International Data Transfers">
              <p style={P}>UniBlueprint stores and processes your data primarily within the European Economic Area (EEA). Some of our service providers, such as Stripe, Google, Expo, Sentry and Mailchimp, may process limited data outside the EEA. Where any data is transferred outside the EEA, those transfers are made under appropriate safeguards including Standard Contractual Clauses approved by the European Commission.</p>
            </Section>

            <Section title="7. Data Retention">
              <p style={P}>We keep your personal data only for as long as necessary for the purposes set out in this policy or as required by law. The table below sets out our standard retention periods by data category.</p>
              <RetentionTable />
              <p style={{ ...P, marginTop: '16px' }}>When a retention period expires, we securely delete or anonymise the data. If you delete your Account, your profile, service data and the files you uploaded (pictures, clips and Live photos) are deleted straight away, and are removed from our backups within 30 days, except where retention is required by law (for example, 7-year financial record retention).</p>
            </Section>

            <Section title="8. Your Rights Under GDPR">
              <p style={P}>Under the GDPR and the Irish Data Protection Act 2018, you have the following rights in relation to your personal data:</p>
              <ul style={{ ...P, paddingLeft: '20px' }}>
                <li style={LI}><strong style={{ color: '#1E3A5F' }}>Access (Article 15):</strong> request a copy of the personal data we hold about you.</li>
                <li style={LI}><strong style={{ color: '#1E3A5F' }}>Rectification (Article 16):</strong> correct inaccurate or incomplete personal data.</li>
                <li style={LI}><strong style={{ color: '#1E3A5F' }}>Erasure (Article 17):</strong> request deletion of your data ("right to be forgotten"), where no legal ground for retention applies.</li>
                <li style={LI}><strong style={{ color: '#1E3A5F' }}>Restriction (Article 18):</strong> request that we limit the processing of your data in certain circumstances.</li>
                <li style={LI}><strong style={{ color: '#1E3A5F' }}>Portability (Article 20):</strong> receive your data in a structured, machine-readable format.</li>
                <li style={LI}><strong style={{ color: '#1E3A5F' }}>Objection (Article 21):</strong> object to processing based on legitimate interests or for direct marketing at any time.</li>
                <li style={LI}><strong style={{ color: '#1E3A5F' }}>Withdraw consent:</strong> withdraw any previously given consent at any time. Withdrawal does not affect the lawfulness of processing before withdrawal.</li>
              </ul>
              <p style={P}>
                To exercise any of these rights, use the request form at the bottom of this page or contact us at{' '}
                <a href={`mailto:${SUPPORT_EMAIL}`} style={{ color: '#1E3A5F', fontWeight: '500' }}>{SUPPORT_EMAIL}</a>.
                {' '}We will respond within 30 days as required by GDPR Article 12. We may need to verify your identity before processing your request.
              </p>
            </Section>

            <Section title="9. Cookies">
              <p style={P}>
                We use cookies and similar tracking technologies on the Platform. For full details of what cookies we use, why, and how to manage them, see our{' '}
                <Link to="/cookies" style={{ color: '#1E3A5F', fontWeight: '500' }}>Cookie Policy</Link>.
                {' '}You can manage your cookie preferences using the banner that appears when you first visit UniBlueprint.
              </p>
            </Section>

            <Section title="10. Children's Privacy">
              <p style={P}>UniBlueprint is not directed at children under 18 years of age. We do not knowingly collect personal data from anyone under 18. If you become aware that a person under 18 has provided personal data to UniBlueprint without appropriate consent, please contact us at <a href={`mailto:${SUPPORT_EMAIL}`} style={{ color: '#1E3A5F', fontWeight: '500' }}>{SUPPORT_EMAIL}</a> and we will take steps to delete that data promptly.</p>
              <p style={P}>You can delete your account at any time from the UniBlueprint app (Profile, Privacy and Data, Delete) or by following the steps on our <Link to="/delete-account" style={{ color: '#1E3A5F', fontWeight: '500' }}>Delete your account</Link> page.</p>
            </Section>

            <Section title="11. Security">
              <p style={P}>We implement appropriate technical and organisational measures to protect your personal data, including encryption in transit (TLS/HTTPS), secure password hashing, role-based access controls, and regular security reviews of our infrastructure.</p>
              <p style={P}>If a personal data breach occurs that is likely to result in a high risk to your rights and freedoms, we will notify you and the Data Protection Commission without undue delay and, where required, within 72 hours as required by GDPR Article 33.</p>
            </Section>

            <Section title="12. Changes to This Policy">
              <p style={P}>We may update this Privacy Policy from time to time to reflect changes in our practices or legal requirements. We will notify you of material changes by email or in-app notification. The date at the top of this page indicates when the policy was last updated. Continued use of UniBlueprint after the effective date of any changes constitutes acceptance of the updated policy.</p>
            </Section>

            <Section title="13. Data Protection Officer">
              <p style={P}>UniBlueprint Limited does not currently have an appointed Data Protection Officer. Under GDPR Article 37, a DPO is required only where processing is carried out by a public authority, where core activities consist of large-scale systematic monitoring of individuals, or where core activities involve large-scale processing of special categories of data. UniBlueprint does not meet any of these criteria at this time.</p>
              <p style={P}>All data protection matters are handled directly by the UniBlueprint team. For any privacy-related query or GDPR rights request, contact us at <a href={`mailto:${SUPPORT_EMAIL}`} style={{ color: '#1E3A5F', fontWeight: '500' }}>{SUPPORT_EMAIL}</a>.</p>
            </Section>

            <Section title="14. How to Make a Complaint">
              <p style={P}>If you are not satisfied with how we have handled your personal data, you have the right to lodge a complaint with the Data Protection Commission (DPC), the supervisory authority for data protection in Ireland.</p>
              <p style={P}>
                <strong style={{ color: '#1E3A5F' }}>Data Protection Commission</strong><br />
                21 Fitzwilliam Square South, Dublin 2, D02 RD28<br />
                <a href="https://www.dataprotection.ie" target="_blank" rel="noopener noreferrer" style={{ color: '#1E3A5F', fontWeight: '500' }}>dataprotection.ie</a>
              </p>
              <p style={P}>We encourage you to contact us first at <a href={`mailto:${SUPPORT_EMAIL}`} style={{ color: '#1E3A5F', fontWeight: '500' }}>{SUPPORT_EMAIL}</a>, we will do our best to resolve your concern quickly and fairly.</p>
            </Section>

            <Section title="15. Contact Us">
              <p style={P}>
                For any privacy-related queries, please contact us at{' '}
                <a href={`mailto:${SUPPORT_EMAIL}`} style={{ color: '#1E3A5F', fontWeight: '500' }}>{SUPPORT_EMAIL}</a>.
                {' '}For GDPR rights requests, use the form below.
              </p>
            </Section>

          </div>

          <div style={{ marginTop: '48px' }}>
            <FormCard
              title="Exercise Your Rights"
              subtitle="Manage your data below."
            >
              <GdprSection />
            </FormCard>
          </div>
        </div>
      </section>
    </>
  )
}
