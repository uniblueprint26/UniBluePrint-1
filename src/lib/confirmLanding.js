// People on an older version of the app come back from the confirm email to the homepage, because
// that version does not say where to send them. This spots them and gives the address of the page
// that tells them it worked and to go back to the app and sign in.
//
// Returns null for every other visit, password resets included.
export function confirmLanding({ pathname, hash }) {
  if (pathname !== '/' || !hash) return null
  const p = new URLSearchParams(hash.replace(/^#/, ''))
  if (p.get('error_code') === 'otp_expired') return '/app?confirmed=1&error=expired'
  // Keep the hash: the sign in library still reads it, then clears it.
  if (p.get('type') === 'signup' && p.get('access_token')) return '/app?confirmed=1' + hash
  return null
}
