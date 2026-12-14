import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { AlertCircle } from 'lucide-react'
import { STRIPE_STATUS } from '../../lib/stripe'
import { supabase } from '../../lib/supabase'
import { useAuth } from '../../context/AuthContext'
import { useAppFlag } from '../../lib/appFlags'
import { CHECKOUT_OPEN_DEFAULT, CLOSED_LABEL, checkoutIsClosed } from '../../lib/proFree'

// Pro checkout is closed until the app_flags switch `pro_checkout_open_at` (default 1 February 2027).
// While it is closed the button says "Free until 31 January" and does nothing. The server enforces
// the same rule: create-checkout-session returns 403 before that moment, so editing this page does
// not open checkout early. If the flag cannot be read, the closed default applies.
// supabase-js gives a generic message for a non 2xx answer. The real one is in the response body.
async function readFunctionError(fnError, data) {
  if (data?.error) return data.error
  try {
    const body = await fnError?.context?.json?.()
    if (body?.error) return body.error
  } catch { /* fall through */ }
  return fnError?.message || 'Could not start checkout. Please try again.'
}

// Two fallback states, shown instead of real checkout:
//  - not signed in: send to sign-up first (a checkout session needs a real
//    user id to attribute the subscription to, via client_reference_id)
//  - Stripe not configured on this site: a plain message, never a dead click
export default function CheckoutButton({ tier = 'pro_monthly', label = 'Get Pro', style: extraStyle }) {
  const { user } = useAuth()
  const navigate = useNavigate()
  const { value: openAt } = useAppFlag('pro_checkout_open_at', CHECKOUT_OPEN_DEFAULT)
  const closed = checkoutIsClosed(openAt)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')

  async function handleClick() {
    if (closed) return
    if (STRIPE_STATUS !== 'configured') {
      setError('Checkout is not available right now. Please try again soon.')
      return
    }
    if (!user) {
      navigate('/sign-up')
      return
    }

    setLoading(true)
    setError('')
    try {
      const { data, error: fnError } = await supabase.functions.invoke('create-checkout-session', {
        body: { tier },
      })
      if (fnError || !data?.url) {
        throw new Error(await readFunctionError(fnError, data))
      }
      window.location.href = data.url
    } catch (err) {
      setError(err.message || 'Something went wrong. Please try again.')
      setLoading(false)
    }
  }

  return (
    <>
      <button
        type="button"
        onClick={handleClick}
        disabled={loading}
        aria-disabled={closed || loading}
        style={{
          display: 'inline-flex',
          alignItems: 'center',
          justifyContent: 'center',
          height: '52px',
          padding: '0 32px',
          background: '#1E3A5F',
          color: '#F5F0E8',
          border: 'none',
          borderRadius: '8px',
          fontFamily: "'DM Sans', sans-serif",
          fontSize: '15px',
          fontWeight: '600',
          cursor: loading || closed ? 'default' : 'pointer',
          opacity: loading ? 0.7 : 1,
          width: '100%',
          transition: 'opacity 150ms',
          ...extraStyle,
        }}
        onMouseEnter={e => !loading && !closed && (e.currentTarget.style.opacity = '0.85')}
        onMouseLeave={e => !loading && !closed && (e.currentTarget.style.opacity = '1')}
      >
        {closed ? CLOSED_LABEL : loading ? 'Redirecting to checkout...' : label}
      </button>

      {!!error && (
        <p role="alert" style={{
          display: 'flex', alignItems: 'center', gap: '6px',
          marginTop: '8px', fontFamily: "'DM Sans', sans-serif", fontSize: '13px', color: '#B42318',
        }}>
          <AlertCircle size={14} aria-hidden="true" /> {error}
        </p>
      )}
    </>
  )
}
