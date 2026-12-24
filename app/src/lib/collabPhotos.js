// Collab posts ("UniBlueprint x Name"): the pictures and where each profile lives.
// Coaches use their cover picture, businesses use their logo. Every picture is bundled
// with the app, so nothing needs hosting. A profile photo the person adds themselves
// still wins in the header (see CollabAvatars).
//
// Post photos are stored as "ubp-asset:<key>" in feed_posts.photo_url / image_urls.
// Img (components/ui/Img.jsx) swaps that for the bundled picture, so no web address is needed.
const FILES = {
  tadgh: require('../../assets/collab/tadgh.jpg'),
  luana: require('../../assets/collab/luana.jpg'),
  zainab: require('../../assets/collab/zainab.jpg'),
  saiemsent: require('../../assets/collab/saiemsent.jpg'),
  'jordans-kitchen': require('../../assets/collab/jordans-kitchen.jpg'),
  camila: require('../../assets/collab/camila.jpg'),
  jmc: require('../../assets/collab/jmc.jpg'),
  'jayden-1': require('../../assets/collab/jayden-1.jpg'),
  'jayden-2': require('../../assets/collab/jayden-2.jpg'),
  energie: require('../../assets/collab/energie.jpg'),
  'henry-sisters': require('../../assets/collab/henry-sisters.jpg'),
  'brave-flow': require('../../assets/collab/brave-flow.jpg'),
  leva: require('../../assets/collab/leva.jpg'),
  orbits: require('../../assets/collab/orbits.jpg'),
  'orbits-pfp': require('../../assets/collab/orbits-pfp.jpg'),
  'tadgh-pfp': require('../../assets/collab/tadgh-pfp.jpg'),
  'luana-pfp': require('../../assets/collab/luana-pfp.jpg'),
  'zainab-pfp': require('../../assets/collab/zainab-pfp.jpg'),
  'saiemsent-pfp': require('../../assets/collab/saiemsent-pfp.jpg'),
  'jordans-kitchen-pfp': require('../../assets/collab/jordans-kitchen-pfp.jpg'),
  'camila-pfp': require('../../assets/collab/camila-pfp.jpg'),
  'jmc-pfp': require('../../assets/collab/jmc-pfp.jpg'),
  'jayden-1-pfp': require('../../assets/collab/jayden-1-pfp.jpg'),
  'energie-pfp': require('../../assets/collab/energie-pfp.jpg'),
  'henry-sisters-pfp': require('../../assets/collab/henry-sisters-pfp.jpg'),
  'brave-flow-pfp': require('../../assets/collab/brave-flow-pfp.jpg'),
}

const ENTRIES = {
  'tadgh darcy': { pfp: 'tadgh-pfp', coachId: 7 },
  'luana ciweck': { pfp: 'luana-pfp', coachId: 18 },
  'zainab adeyemi': { pfp: 'zainab-pfp', coachId: 16 },
  saiemsent: { pfp: 'saiemsent-pfp', partnerId: 'saiemsent' },
  "jordan's kitchen": { pfp: 'jordans-kitchen-pfp', partnerId: 'jordanskitchen' },
  'camila aruk': { pfp: 'camila-pfp', coachId: 17 },
  'jmc fitness': { pfp: 'jmc-pfp', coachId: 2 },
  'jayden reynolds': { pfp: 'jayden-1-pfp', coachId: 12 },
  'aoife keogh': { pfp: 'brave-flow-pfp', coachId: 13 },
  'energie fitness': { pfp: 'energie-pfp', partnerId: 'energie' },
  'henry sisters co': { pfp: 'henry-sisters-pfp', partnerId: 'henrysisters' },
  orbits: { pfp: 'orbits-pfp', route: 'OrbitsPartner' },
}

function entryFor(name) {
  return ENTRIES[String(name || '').trim().toLowerCase()] || null
}

export function collabPhotoFor(name) {
  const e = entryFor(name)
  return e ? FILES[e.pfp] || null : null
}

// "ubp-asset:jayden-1" -> the bundled picture, or null if it is not one of ours.
export function bundledPhoto(uri) {
  if (typeof uri !== 'string' || !uri.startsWith('ubp-asset:')) return null
  return FILES[uri.slice('ubp-asset:'.length)] || null
}

// Opens the coach or business profile for a collab. Returns true if it went anywhere.
export function openCollabProfile(navigation, name) {
  const e = entryFor(name)
  if (!e || !navigation) return false
  if (e.route) {
    navigation.navigate(e.route)
    return true
  }
  if (e.coachId != null) {
    // Loaded on tap so this file never imports a screen at start up.
    const coach = require('../screens/ElevationScreen').COACHES.find(c => c.id === e.coachId)
    if (!coach) return false
    navigation.navigate('CoachProfile', { coach })
    return true
  }
  navigation.navigate('PartnerProfile', { partnerId: e.partnerId })
  return true
}
