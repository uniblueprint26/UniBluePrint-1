import { useRef, useState } from 'react'
import { Card } from '../ui'
import WeeklyEditor from './WeeklyEditor'
import { useAuth } from '../../../context/AuthContext'
import '../roster/roster.css'

// The card in the Tools tab that opens the Weekly Blueprint editor. Only founder and operations see it,
// because only they can change issues (the database enforces the same rule).
export default function WeeklyTools({ flash }) {
  const { hasRole } = useAuth() || {}
  const [open, setOpen] = useState(false)
  const btn = useRef(null)
  if (!hasRole || !(hasRole('founder') || hasRole('operations'))) return null
  return (
    <Card title="The Weekly Blueprint">
      <p className="note" style={{ margin: '0 0 8px' }}>
        Build an issue from a template, design the cover, add pages and blocks, check it, schedule it and publish it. No app update is needed.
      </p>
      <button ref={btn} type="button" className="rs-primary" onClick={() => setOpen(true)}>Open the editor</button>
      {open ? <WeeklyEditor anchor={btn.current} flash={flash} onClose={() => setOpen(false)} /> : null}
    </Card>
  )
}
