import { useEffect, useState } from 'react'
import { Loader2, CreditCard, CheckCircle, AlertCircle } from 'lucide-react'
import { FOUNDATION_PAY_EVENT } from '../../lib/foundationOrder'

// Mounted once in the site layout. It draws every step of the Foundation payment
// (see lib/foundationOrder.js): checking, the price and Pay button, waiting for
// Stripe, and the closed or error messages. Nothing renders while idle.
const NAVY = '#1E3A5F'
const SANS = "'DM Sans', sans-serif"
const SERIF = "'DM Serif Display', serif"

const money = (cents) => (typeof cents === 'number' ? `€${(cents / 100).toFixed(2)}` : '')

export default function FoundationPayOverlay() {
  const [s, setS] = useState({ phase: 'idle' })
  useEffect(() => {
    const on = (e) => setS(e.detail || { phase: 'idle' })
    window.addEventListener(FOUNDATION_PAY_EVENT, on)
    return () => window.removeEventListener(FOUNDATION_PAY_EVENT, on)
  }, [])
  if (s.phase === 'idle') return null

  const btn = (primary) => ({
    fontFamily: SANS, fontSize: 15, fontWeight: 600, padding: '12px 20px', borderRadius: 10, cursor: 'pointer',
    border: primary ? 'none' : `1.5px solid rgba(30,58,95,0.2)`, background: primary ? NAVY : '#fff', color: primary ? '#F5F0E8' : NAVY,
  })

  return (
    <div role="dialog" aria-modal="true" aria-label="Payment" style={{
      position: 'fixed', inset: 0, background: 'rgba(15,28,46,0.55)', display: 'flex',
      alignItems: 'center', justifyContent: 'center', zIndex: 2000, padding: 16,
    }}>
      <div style={{ background: '#fff', borderRadius: 16, maxWidth: 440, width: '100%', padding: '32px 28px', boxShadow: '0 12px 40px rgba(0,0,0,0.25)', textAlign: 'center' }}>
        {s.phase === 'checking' && (
          <>
            <Loader2 size={32} color={NAVY} style={{ animation: 'spin 1s linear infinite' }} aria-hidden="true" />
            <p style={{ fontFamily: SANS, color: '#5B6270', marginTop: 14 }}>Getting your order ready</p>
            <style>{'@keyframes spin{to{transform:rotate(360deg)}}'}</style>
          </>
        )}

        {s.phase === 'closed' && (
          <>
            <AlertCircle size={36} color={NAVY} aria-hidden="true" />
            <h2 style={{ fontFamily: SERIF, fontSize: 26, color: NAVY, margin: '12px 0 8px' }}>Ordering is not open yet</h2>
            <p style={{ fontFamily: SANS, color: '#5B6270', lineHeight: 1.6 }}>{s.message}</p>
            <p style={{ fontFamily: SANS, color: '#5B6270', lineHeight: 1.6, marginTop: 8 }}>Your answers are saved. You can come back and order when it opens.</p>
            <button type="button" style={{ ...btn(true), marginTop: 20 }} onClick={s.onClose}>Okay</button>
          </>
        )}

        {s.phase === 'confirm' && (
          <>
            <CreditCard size={34} color={NAVY} aria-hidden="true" />
            <h2 style={{ fontFamily: SERIF, fontSize: 26, color: NAVY, margin: '12px 0 4px' }}>{s.serviceLabel || 'Your order'}</h2>
            <p style={{ fontFamily: SANS, color: '#5B6270' }}>{s.tier === 'premium' ? 'Premium, reviewed same day' : 'Standard, reviewed within 48 hours'}</p>
            <p style={{ fontFamily: SERIF, fontSize: 40, color: NAVY, margin: '14px 0' }}>{money(s.amountCents)}</p>
            {s.holdNote && <p style={{ fontFamily: SANS, color: '#5B6270', lineHeight: 1.6, marginBottom: 14 }}>{s.holdNote}</p>}
            <p style={{ fontFamily: SANS, fontSize: 13, color: '#5B6270', marginBottom: 18 }}>Payment opens in a new tab with Stripe. Keep this page open.</p>
            <div style={{ display: 'flex', gap: 10, justifyContent: 'center' }}>
              <button type="button" style={btn(false)} onClick={s.onCancel}>Cancel</button>
              <button type="button" style={btn(true)} onClick={s.onPay}>Pay {money(s.amountCents)}</button>
            </div>
          </>
        )}

        {s.phase === 'waiting' && (
          <>
            <Loader2 size={32} color={NAVY} style={{ animation: 'spin 1s linear infinite' }} aria-hidden="true" />
            <h2 style={{ fontFamily: SERIF, fontSize: 24, color: NAVY, margin: '14px 0 6px' }}>Waiting for your payment</h2>
            <p style={{ fontFamily: SANS, color: '#5B6270', lineHeight: 1.6 }}>Finish paying in the other tab. This page moves on by itself when Stripe confirms it.</p>
            <div style={{ display: 'flex', gap: 10, justifyContent: 'center', marginTop: 18, flexWrap: 'wrap' }}>
              <button type="button" style={btn(false)} onClick={s.onCancel}>Cancel</button>
              <button type="button" style={btn(false)} onClick={s.onRecheck}>I have paid, check again</button>
            </div>
            <style>{'@keyframes spin{to{transform:rotate(360deg)}}'}</style>
          </>
        )}

        {s.phase === 'error' && (
          <>
            <AlertCircle size={36} color="#B42318" aria-hidden="true" />
            <h2 style={{ fontFamily: SERIF, fontSize: 24, color: NAVY, margin: '12px 0 8px' }}>That did not work</h2>
            <p style={{ fontFamily: SANS, color: '#5B6270', lineHeight: 1.6 }}>{s.message}</p>
            <button type="button" style={{ ...btn(true), marginTop: 20 }} onClick={s.onClose}>Close</button>
          </>
        )}
      </div>
    </div>
  )
}
