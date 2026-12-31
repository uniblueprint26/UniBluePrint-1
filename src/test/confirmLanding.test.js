import { describe, expect, it } from 'vitest'
import { confirmLanding } from '../lib/confirmLanding'

describe('confirmLanding', () => {
  it('sends a confirmed sign up to the page that says so', () => {
    expect(confirmLanding({ pathname: '/', hash: '#access_token=x&type=signup' })).toBe('/app?confirmed=1#access_token=x&type=signup')
  })
  it('says when the link is too old', () => {
    expect(confirmLanding({ pathname: '/', hash: '#error=access_denied&error_code=otp_expired&sb=' })).toBe('/app?confirmed=1&error=expired')
  })
  it('leaves everything else alone', () => {
    expect(confirmLanding({ pathname: '/', hash: '' })).toBeNull()
    expect(confirmLanding({ pathname: '/', hash: '#about' })).toBeNull()
    expect(confirmLanding({ pathname: '/', hash: '#access_token=x&type=recovery' })).toBeNull()
    expect(confirmLanding({ pathname: '/reset-password', hash: '#error_code=otp_expired' })).toBeNull()
  })
})
