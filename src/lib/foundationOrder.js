import { supabase } from './supabase'
import { fetchAppFlags, formatFlagDate } from './appFlags'

// The website's Foundation payment step. A builder page calls payForFoundation()
// right before it submits to a Campus Handler. It resolves once Stripe has really
// confirmed the charge, and rejects if ordering is closed, the member cancels, or
// checkout fails. The overlay (FoundationPayOverlay) draws every step; this file
// only talks to it through a small event.
//
// The server enforces the same rules: create-foundation-checkout-session refuses
// while foundation_ordering_enabled is off, and submit_document_for_review refuses
// without a paid foundation_payments row. Nothing here can be skipped by editing the page.

const EVENT = 'ubp-foundation-pay'
const POLL_MS = 3000
const POLL_TIMEOUT_MS = 10 * 60 * 1000

function emit(detail) {
  window.dispatchEvent(new CustomEvent(EVENT, { detail }))
}
export const FOUNDATION_PAY_EVENT = EVENT

export async function isFoundationOrderingOpen() {
  const v = (await fetchAppFlags({ force: true })).foundation_ordering_enabled
  return v === true
}

async function checkPaid({ table, documentId, tier }) {
  const { data, error } = await supabase
    .from('foundation_payments')
    .select('status')
    .eq('document_table', table)
    .eq('document_id', documentId)
    .eq('tier', tier)
    .eq('status', 'paid')
    .limit(1)
    .maybeSingle()
  return !error && !!data
}

export function payForFoundation({ table, documentId, tier, serviceLabel }) {
  return new Promise((resolve, reject) => {
    let timer = null
    let cancelled = false
    const stop = () => { if (timer) clearInterval(timer); timer = null }
    const fail = (message) => {
      stop()
      emit({ phase: 'error', message, onClose: () => { emit({ phase: 'idle' }); reject(new Error(message)) } })
    }
    const done = () => { stop(); emit({ phase: 'idle' }); resolve() }
    const cancel = () => { cancelled = true; stop(); emit({ phase: 'idle' }); reject(new Error('Payment cancelled.')) }

    ;(async () => {
      emit({ phase: 'checking', serviceLabel, onCancel: cancel })
      const flags = await fetchAppFlags({ force: true })
      if (flags.foundation_ordering_enabled !== true) {
        const when = formatFlagDate(flags.foundation_production_starts_at)
        emit({
          phase: 'closed',
          message: when
            ? `Ordering is not open yet. Production starts ${when}.`
            : 'Ordering opens in January.',
          onClose: () => { emit({ phase: 'idle' }); reject(new Error('Ordering is not open yet.')) },
        })
        return
      }

      try {
        if (await checkPaid({ table, documentId, tier })) { done(); return }
        const { data, error } = await supabase.functions.invoke('create-foundation-checkout-session', {
          body: { document_table: table, document_id: documentId, tier },
        })
        if (cancelled) return
        if (error || data?.error) throw new Error(data?.error || error?.message || 'Could not start checkout. Please try again.')
        if (data.already_paid) { done(); return }

        const productionStarts = formatFlagDate(flags.foundation_production_starts_at)
        const held = Date.parse(flags.foundation_production_starts_at || '') > Date.now()
        const pay = () => {
          window.open(data.url, '_blank', 'noopener')
          emit({ phase: 'waiting', serviceLabel, amountCents: data.amount_cents, onCancel: cancel, onRecheck: recheck, url: data.url })
          startPolling()
        }
        const recheck = async () => { if (await checkPaid({ table, documentId, tier })) done() }
        const startPolling = () => {
          stop()
          const deadline = Date.now() + POLL_TIMEOUT_MS
          timer = setInterval(async () => {
            if (cancelled) return stop()
            if (await checkPaid({ table, documentId, tier })) return done()
            if (Date.now() > deadline) fail("We haven't seen your payment yet. If you finished checkout, wait a moment and try again.")
          }, POLL_MS)
        }

        emit({
          phase: 'confirm',
          serviceLabel,
          tier,
          amountCents: data.amount_cents,
          holdNote: held && productionStarts ? `Your order joins the queue now. We start production on ${productionStarts}.` : '',
          onPay: pay,
          onCancel: cancel,
        })
      } catch (err) {
        if (!cancelled) fail(err?.message || 'Something went wrong. Please try again.')
      }
    })()
  })
}
