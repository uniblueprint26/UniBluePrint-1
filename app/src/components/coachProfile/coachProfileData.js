import { Linking } from 'react-native'
import { NATIVE_NEUTRAL_BILLING } from '../../constants/platformPolicy'

// iOS and Android (neutral billing, see constants/platformPolicy.js): in
// person coaching is a real-world service (App Store 3.1.3(e), "goods and
// services outside the app"), not digital content, so "Book a Coach" sends the
// person to the website's booking page (Linking.openURL) instead of the in-app
// CoachBookingScreen flow. That is only done for coaches that are clearly
// delivered in person (isRealWorldCoach). For online, digital or unclear
// coaching there is no booking link and no price list on native, and the
// person can still send a message. Web keeps the in-app booking flow.
export const NATIVE_BOOKING_LINK = NATIVE_NEUTRAL_BILLING

// ── Link helper ───────────────────────────────────────────────────────────────

export function openLink(type, value) {
  if (!value) return
  const urls = {
    instagram: `https://www.instagram.com/${value}`,
    tiktok:    `https://www.tiktok.com/@${value}`,
    linktree:  value,
    email:     `mailto:${value}`,
    phone:     `tel:${value}`,
  }
  Linking.openURL(urls[type])
}

// ── Screen ────────────────────────────────────────────────────────────────────

// ── Booking / Enquiry Modal ─────────────────────────────────────────────────
// Writes a real row to coach_enquiries — Operations/Founder and, if the
// coach is a registered platform user, the coach themself are notified.
// Sits alongside the direct-contact links, not instead of them, since most
// coaches in this listing are not yet registered platform users.
