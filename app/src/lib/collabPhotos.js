// Collab posts ("UniBlueprint x Name"): who they are, their photo and where their
// profile lives. Coaches use their cover photo, businesses use their logo. The
// photos are bundled with the app, so no upload is needed. A profile photo the
// person adds themselves still wins (see CollabAvatars).
const ENTRIES = {
  'tadgh darcy': { photo: require('../../assets/coaches/tadgh-darcy/hero.jpg'), coachId: 7 },
  'luana ciweck': { photo: require('../../assets/coaches/luana-ciweck/hero.jpg'), coachId: 18 },
  'zainab adeyemi': { photo: require('../../assets/coaches/zainab-adeyemi/hero.jpg'), coachId: 16 },
  saiemsent: { photo: require('../../assets/partners/saiemsent/logo.jpg'), partnerId: 'saiemsent' },
  "jordan's kitchen": { photo: require('../../assets/partners/jordanskitchen/logo.png'), partnerId: 'jordanskitchen' },
  'camila aruk': { photo: require('../../assets/collab/camila.jpg'), coachId: 17 },
  'jmc fitness': { photo: require('../../assets/collab/jmc.jpg'), coachId: 2 },
  'jayden reynolds': { photo: require('../../assets/collab/jayden.jpg'), coachId: 12 },
  'aoife keogh': { photo: require('../../assets/collab/brave-flow.jpg'), coachId: 13 },
  'energie fitness': { photo: require('../../assets/collab/energie.jpg'), partnerId: 'energie' },
  'henry sisters co': { photo: require('../../assets/collab/henry-sisters.jpg'), partnerId: 'henrysisters' },
}

function entryFor(name) {
  return ENTRIES[String(name || '').trim().toLowerCase()] || null
}

export function collabPhotoFor(name) {
  return entryFor(name)?.photo || null
}

// Opens the coach or business profile for a collab. Returns true if it went anywhere.
export function openCollabProfile(navigation, name) {
  const e = entryFor(name)
  if (!e || !navigation) return false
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
