import { useEffect, useState } from 'react'
import { Helmet } from 'react-helmet-async'
import { CheckCircle } from 'lucide-react'
import { fetchAppFlags, formatFlagDate } from '../lib/appFlags'

// Stripe redirects here after a Foundation payment. The page that started the order is
// still open in the other tab and moves on by itself, so this page only says what happens next.
export default function FoundationPaymentSuccessPage() {
  const [startsOn, setStartsOn] = useState('')
  useEffect(() => {
    fetchAppFlags().then((f) => {
      const iso = f.foundation_production_starts_at
      if (Date.parse(iso || '') > Date.now()) setStartsOn(formatFlagDate(iso))
    })
  }, [])

  return (
    <>
      <Helmet>
        <title>Payment Received | UniBlueprint</title>
        <meta name="robots" content="noindex" />
      </Helmet>

      <section style={{
        background: '#F5F0E8', minHeight: '80vh',
        padding: '80px 24px',
        display: 'flex', alignItems: 'center', justifyContent: 'center',
      }}>
        <div style={{ maxWidth: '520px', width: '100%', textAlign: 'center' }}>
          <div style={{ background: '#FFFFFF', borderRadius: '16px', boxShadow: '0px 2px 12px rgba(30,58,95,0.08)', padding: '48px 40px' }}>
            <CheckCircle size={56} color="#16A34A" style={{ margin: '0 auto 20px' }} />
            <h1 style={{ fontFamily: "'DM Serif Display', serif", fontSize: '32px', color: '#1E3A5F' }}>
              Payment received
            </h1>
            <p style={{ fontFamily: "'DM Sans', sans-serif", fontSize: '16px', color: '#5B6270', marginTop: '12px', lineHeight: 1.6 }}>
              Thanks, your Foundation request is paid for. Go back to the tab where you started it. It sends your request to a Campus Handler by itself. You can close this tab now.
            </p>
            {startsOn && (
              <p style={{ fontFamily: "'DM Sans', sans-serif", fontSize: '15px', color: '#1E3A5F', marginTop: '14px', lineHeight: 1.6 }}>
                Your order is in the queue. Production starts on {startsOn}, and you will find your finished document in My Documents.
              </p>
            )}
            <p style={{ fontFamily: "'DM Sans', sans-serif", fontSize: '13px', color: '#5B6270', marginTop: '20px' }}>
              A receipt has been sent to your email. If anything looks wrong with this payment, <a href="/contact" style={{ color: '#1E3A5F', fontWeight: '500' }}>contact us</a>.
            </p>
          </div>
        </div>
      </section>
    </>
  )
}
