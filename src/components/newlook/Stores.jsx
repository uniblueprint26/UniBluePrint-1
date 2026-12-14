// App Store and Google Play badges. They read the launch switch in src/config/launch.js:
// coming soon (not a link), or live (link to the store).
// At launch, swap the icons for Apple's and Google's official badge artwork if you want it.
import { useLaunch } from '../../config/useLaunch'

const Apple = ({ size }) => (
  <svg viewBox="0 0 24 24" width={size} height={size} fill="#fff" aria-hidden="true">
    <path d="M12.152 6.896c-.948 0-2.415-1.078-3.96-1.04-2.04.027-3.91 1.183-4.961 3.014-2.117 3.675-.546 9.103 1.519 12.09 1.013 1.454 2.208 3.09 3.792 3.039 1.52-.065 2.09-.987 3.935-.987 1.831 0 2.35.987 3.96.948 1.637-.026 2.676-1.48 3.676-2.948 1.156-1.688 1.636-3.325 1.662-3.415-.039-.013-3.182-1.221-3.22-4.857-.026-3.04 2.48-4.494 2.597-4.559-1.429-2.09-3.623-2.324-4.39-2.376-2-.156-3.675 1.09-4.61 1.09zM15.53 3.83c.843-1.012 1.4-2.427 1.245-3.83-1.207.052-2.662.805-3.532 1.818-.78.896-1.454 2.338-1.273 3.714 1.338.104 2.715-.688 3.559-1.701" />
  </svg>
)

const Play = ({ size }) => (
  <svg viewBox="0 0 24 24" width={size} height={size} aria-hidden="true">
    <path fill="#00A0FF" d="M3.6 1.5c-.4.3-.6.8-.6 1.4v18.2c0 .6.2 1.1.6 1.4L13.4 12z" />
    <path fill="#00F076" d="M16.7 8.7 5.4 2.2c-.5-.3-1.2-.3-1.8-.1L13.4 12z" />
    <path fill="#FF3A44" d="M16.7 15.3 13.4 12 3.6 21.9c.6.2 1.3.2 1.8-.1z" />
    <path fill="#FFD500" d="m20.4 10.9-3.7-2.2L13.4 12l3.3 3.3 3.7-2.1c1.2-.7 1.2-1.6 0-2.3z" />
  </svg>
)

const TEXT = {
  ios: {
    soon: ['Download on the', 'App Store', 'App Store, coming soon'],
    live: ['Download on the', 'App Store', 'Download on the App Store'],
  },
  android: {
    soon: ['Get it on', 'Google Play', 'Google Play, coming soon'],
    live: ['Get it on', 'Google Play', 'Get it on Google Play'],
  },
}

function Badge({ phone, state, big }) {
  const Icon = phone === 'ios' ? Apple : Play
  const [small, main, label] = TEXT[phone][state.mode]
  const inner = big
    ? <><Icon size={26} /><em><small>{small}</small>{main}</em></>
    : <><Icon size={18} />{phone === 'ios' ? 'App Store' : 'Google Play'}</>
  const cls = big ? undefined : 'nw-ic'
  if (!state.href) return <span className={cls} aria-label={label}>{inner}</span>
  return <a className={cls} href={state.href} target="_blank" rel="noopener noreferrer" aria-label={label}>{inner}</a>
}

export default function StoreBadges({ big = false, small = false }) {
  const cls = ['nw-stores', big && 'nw-big', small && 'nw-sm'].filter(Boolean).join(' ')
  const s = useLaunch().state
  return (
    <div className={cls}>
      <Badge phone="ios" state={s.ios} big={big} />
      <Badge phone="android" state={s.android} big={big} />
    </div>
  )
}

// The small line under the store badges, for example "Coming to iOS and Android on 26 December 2026".
export function StoreNote() {
  return <>{useLaunch().note}</>
}
