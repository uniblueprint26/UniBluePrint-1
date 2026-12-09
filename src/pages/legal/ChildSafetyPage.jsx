import { Link } from 'react-router-dom'
import { Helmet } from 'react-helmet-async'
import { SUPPORT_EMAIL } from '../../lib/site'

// Public child safety standards page. Google Play asks social apps for a link to
// published standards against child sexual abuse and exploitation, a way for
// people to report concerns in the app, and a named contact. Enter
// https://uniblueprint.ie/child-safety in the Play Console child safety
// standards declaration. Legal should read this page before it is submitted.
// Keep it in step with Terms section 8 and Privacy section 10.

const H  = { fontFamily: "'DM Serif Display', serif", fontSize: '22px', color: '#1E3A5F', marginBottom: '12px' }
const P  = { fontFamily: "'DM Sans', sans-serif", fontSize: '14px', color: '#5B6270', lineHeight: 1.8, marginBottom: '12px' }
const LI = { marginBottom: '8px' }
const STRONG = { color: '#1E3A5F' }

function Section({ title, children }) {
  return (
    <div style={{ marginBottom: '40px' }}>
      <h2 style={H}>{title}</h2>
      {children}
    </div>
  )
}

export default function ChildSafetyPage() {
  return (
    <>
      <Helmet>
        <title>Child safety standards | UniBlueprint</title>
        <meta name="description" content="How UniBlueprint keeps children away from the app and acts on any report of child sexual abuse or exploitation." />
        <link rel="canonical" href="https://uniblueprint.ie/child-safety" />
      </Helmet>

      <section style={{ background: '#FFFFFF', padding: '80px 24px', textAlign: 'center' }}>
        <h1 style={{ fontFamily: "'DM Serif Display', serif", fontSize: '44px', color: '#1E3A5F' }}>
          Child safety standards
        </h1>
        <p style={{ fontFamily: "'DM Sans', sans-serif", fontSize: '14px', color: '#5B6270', marginTop: '8px' }}>
          For the UniBlueprint app on iPhone and Android, and the website
        </p>
      </section>

      <section style={{ background: '#F5F0E8', padding: '64px 24px' }}>
        <div style={{ maxWidth: '760px', margin: '0 auto' }}>
          <div style={{
            background: '#FFFFFF', borderRadius: '12px',
            boxShadow: '0px 2px 12px rgba(30,58,95,0.08)',
            padding: '48px 40px',
          }}>

            <Section title="Our position">
              <p style={P}>UniBlueprint has zero tolerance for child sexual abuse and exploitation. Any content, account or behaviour that sexualises or endangers a person under 18 is banned, and it is removed when we find it.</p>
            </Section>

            <Section title="UniBlueprint is for people aged 18 and over">
              <ul style={{ ...P, paddingLeft: '20px' }}>
                <li style={LI}>You must enter your date of birth to sign up. Anyone under 18 is blocked.</li>
                <li style={LI}>Our Terms and Privacy Policy say the service is for people aged 18 and over.</li>
                <li style={LI}>The app store listings are rated 18 and over.</li>
                <li style={LI}>If we learn that an account belongs to someone under 18, we close it.</li>
              </ul>
            </Section>

            <Section title="What is not allowed">
              <p style={P}>Our <Link to="/terms" style={{ color: '#1E3A5F', fontWeight: '500' }}>Community Standards</Link> ban sexual content and anything involving a person under 18, harassment, threats, and the sharing of other people's personal details.</p>
            </Section>

            <Section title="How to report a concern">
              <ul style={{ ...P, paddingLeft: '20px' }}>
                <li style={LI}><strong style={STRONG}>In the app:</strong> every post, clip, Live moment, comment, message, listing and member profile has a Report option. Pick a reason and send it. You can block the person in the same place.</li>
                <li style={LI}><strong style={STRONG}>By email:</strong> write to <a href={`mailto:${SUPPORT_EMAIL}`} style={{ color: '#1E3A5F', fontWeight: '500' }}>{SUPPORT_EMAIL}</a>. This is our child safety contact.</li>
              </ul>
            </Section>

            <Section title="What we do with a report">
              <ul style={{ ...P, paddingLeft: '20px' }}>
                <li style={LI}>Reports go to our moderation team. We aim to review every report within 24 hours.</li>
                <li style={LI}>We remove content that breaks our standards and close the accounts that posted it.</li>
                <li style={LI}>Posts and messages are checked for abusive language before they go live.</li>
                <li style={LI}>Where the law requires it, we report child sexual abuse material to the relevant authorities.</li>
              </ul>
              <p style={P}>If a child is in immediate danger, call 999 or 112.</p>
            </Section>

            <Section title="More information">
              <p style={P}>Read the <Link to="/privacy" style={{ color: '#1E3A5F', fontWeight: '500' }}>Privacy Policy</Link>, the <Link to="/terms" style={{ color: '#1E3A5F', fontWeight: '500' }}>Terms of Service</Link> and our <Link to="/contact" style={{ color: '#1E3A5F', fontWeight: '500' }}>contact page</Link>.</p>
            </Section>

          </div>
        </div>
      </section>
    </>
  )
}
