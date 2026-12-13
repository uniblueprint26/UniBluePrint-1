import { Share } from 'react-native'
import * as Clipboard from 'expo-clipboard'
import { shareCard } from './shareCard'
import { SITE_URL } from '../constants/site'

// Sharing a Weekly Blueprint page: a picture of the page (react-native-view-shot, the same capture
// the Wrapped pages use) with a short message and a link. If the picture cannot be made (web, or a
// build without the native module) it shares the message alone, and copies it if the share sheet
// cannot open. The link goes to the website's download page until the website has its own page for
// an issue. When it does, change SHARE_LINK here and nowhere else.
export const SHARE_LINK = `${SITE_URL}/download`

export function weeklyShareMessage(issue, title) {
  const num = issue && issue.issue_number > 0 ? `The Weekly Blueprint, issue ${issue.issue_number}` : 'The Weekly Blueprint'
  const line = title ? `${title}. ` : ''
  return `${line}${num}. Read it in the UBP app: ${SHARE_LINK}`
}

// Returns 'picture', 'text', 'copied' or 'failed'.
export async function shareWeeklyPage(ref, issue, title) {
  const message = weeklyShareMessage(issue, title)
  try {
    if (ref && (await shareCard({ current: ref }, { message, title: title || 'The Weekly Blueprint' }))) return 'picture'
  } catch { /* fall through to text */ }
  try {
    await Share.share({ message })
    return 'text'
  } catch {
    try { await Clipboard.setStringAsync(message); return 'copied' } catch { return 'failed' }
  }
}
