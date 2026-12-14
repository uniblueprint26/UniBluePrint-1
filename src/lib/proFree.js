// Pro is free for every account until the end of 31 January 2027. The app
// reads the same date from app_flags.pro_free_until. This constant is the
// website's copy of it: change both together if the date ever moves.
export const PRO_FREE_UNTIL = '2027-01-31'
export const PRO_FREE_LINE = 'Pro is free for everyone until 31 January'

// True up to the end of the day (UTC, which is Irish time in January).
export function isProFreeNow(now = Date.now()) {
  return now <= Date.parse(`${PRO_FREE_UNTIL}T23:59:59.999Z`)
}

// Pro checkout opens at the app_flags switch pro_checkout_open_at. This is the default used if the
// switch cannot be read, so a missing row never opens checkout early.
export const CHECKOUT_OPEN_DEFAULT = '2027-02-01T00:00:00+00:00'
export const CLOSED_LABEL = 'Free until 31 January'

export function checkoutIsClosed(value, now = Date.now()) {
  const t = Date.parse(typeof value === 'string' ? value : '')
  const opens = Number.isNaN(t) ? Date.parse(CHECKOUT_OPEN_DEFAULT) : t
  return now < opens
}
