import { Linking } from 'react-native'
import { AtSign, Link2 } from 'lucide-react-native'

export function openSocialLink(key, rawValue) {
  const value = String(rawValue || '').trim()
  if (!value) return
  if (/^https?:\/\//i.test(value)) {
    Linking.openURL(value)
    return
  }
  if (key === 'instagram') {
    Linking.openURL(`https://www.instagram.com/${value.replace(/^@/, '')}`)
    return
  }
  // LinkedIn/"Other" typed without a protocol — best-effort https://.
  Linking.openURL(`https://${value}`)
}

export const SOCIAL_ICON = { instagram: AtSign, linkedin: Link2, other: Link2 }

// ── Add an endorsement modal ─────────────────────────────────────────────────
// Lets the viewer give the profile owner either one tag from the shared,
// fixed ENDORSEMENT_TAGS vocabulary, OR a free-typed custom note — the same
// "pick from a list OR type your own" pattern used for interests
// (hooks/useInterests.js) and Directory credentials
// (constants/directory.js' MAX_CREDENTIAL_LENGTH), just applied here to
// endorsements. Preset tags already given by this viewer to this person are
// excluded from the list entirely (peer_endorsements_unique_preset_idx
// enforces this at the database level too — this is just the UI not
// offering a tag that would fail); a custom note has no such limit, so the
// text field is always available.
