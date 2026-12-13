import { Linking } from 'react-native'
import { goToRoute, hasRoute } from '../../../lib/wrapped'

// A button or link in a block can open an app screen (only if that screen exists in this build) or
// a web address. If neither works the button is not drawn.
export function targetOf(item, navigation) {
  if (!item) return null
  if (item.route && hasRoute(navigation, item.route)) return { kind: 'route', name: item.route }
  if (item.url) return { kind: 'url', url: item.url }
  return null
}

export function openTarget(target, navigation) {
  if (!target) return
  try {
    if (target.kind === 'route') goToRoute(navigation, target.name)
    else if (target.kind === 'url') Linking.openURL(target.url).catch(() => {})
  } catch { /* a button that cannot open does nothing */ }
}
