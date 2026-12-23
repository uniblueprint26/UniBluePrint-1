// App Store and Google Play badges. They use Apple's and Google's official badge artwork, unchanged
// (public/badges). Do not recolour, redraw or stretch them. They read the launch switch in
// src/config/launch.js: coming soon (shown faded, not a link), or live (a link to the store).
import { useLaunch } from '../../config/useLaunch'

const ART = {
  ios: { src: '/badges/app-store.svg', w: 120, h: 40, alt: 'Download on the App Store' },
  android: { src: '/badges/google-play.png', w: 564, h: 168, alt: 'Get it on Google Play' },
}

const LABEL = {
  ios: { soon: 'App Store, coming soon', live: 'Download on the App Store' },
  android: { soon: 'Google Play, coming soon', live: 'Get it on Google Play' },
}

function Badge({ phone, state }) {
  const art = ART[phone]
  const label = LABEL[phone][state.mode]
  const img = <img src={art.src} width={art.w} height={art.h} alt={state.href ? art.alt : label} loading="lazy" decoding="async" />
  if (!state.href) return <div className={`nw-badge nw-soon nw-${phone}`} role="img" aria-label={label}>{img}</div>
  return <a className={`nw-badge nw-${phone}`} href={state.href} target="_blank" rel="noopener noreferrer" aria-label={label}>{img}</a>
}

export default function StoreBadges({ big = false, small = false }) {
  const cls = ['nw-stores', big && 'nw-big', small && 'nw-sm'].filter(Boolean).join(' ')
  const s = useLaunch().state
  return (
    <div className={cls}>
      <Badge phone="ios" state={s.ios} />
      <Badge phone="android" state={s.android} />
    </div>
  )
}

// The small line under the store badges, for example "Coming to iOS and Android on 26 December 2026".
export function StoreNote() {
  return <>{useLaunch().note}</>
}
