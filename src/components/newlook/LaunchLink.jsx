import { Link } from 'react-router-dom'
import { useLaunch } from '../../config/useLaunch'

// The main call to action. Says "Join the waitlist" today and "Download the app" once the launch switch is live.
export default function LaunchLink({ className = 'nw-btn nw-l' }) {
  const { label, href } = useLaunch().cta
  return <Link to={href} className={className}>{label}</Link>
}
