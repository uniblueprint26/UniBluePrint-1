// Photos for collab posts ("UniBlueprint x Name"). Coaches use their cover photo,
// businesses use their logo. These are bundled with the app, so no upload is needed.
// A profile photo the person adds themselves still wins (see CollabAvatars).
const PHOTOS = {
  'tadgh darcy': require('../../assets/coaches/tadgh-darcy/hero.jpg'),
  'luana ciweck': require('../../assets/coaches/luana-ciweck/hero.jpg'),
  'zainab adeyemi': require('../../assets/coaches/zainab-adeyemi/hero.jpg'),
  saiemsent: require('../../assets/partners/saiemsent/logo.jpg'),
  "jordan's kitchen": require('../../assets/partners/jordanskitchen/logo.png'),
}

export function collabPhotoFor(name) {
  return PHOTOS[String(name || '').trim().toLowerCase()] || null
}
