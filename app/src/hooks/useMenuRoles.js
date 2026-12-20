import { useEffect, useMemo, useState } from 'react'
import { useAuth } from '../context/AuthContext'
import { amDoorStaff } from '../lib/coachToolkit'

// Which extra sections the Home menu should show for this person: coach tools
// for coaches, partner tools for partners, the scanner for door staff.
export function useMenuRoles() {
  const { user, isCoach, isBusiness, isOperations, isFounder } = useAuth()
  const [door, setDoor] = useState(false)
  useEffect(() => {
    let off = false
    if (!user?.id) { setDoor(false); return }
    amDoorStaff().then(r => { if (!off) setDoor(r.data === true) })
    return () => { off = true }
  }, [user?.id])
  return useMemo(() => ({ coach: !!isCoach, partner: !!(isBusiness || isOperations || isFounder), door }), [isCoach, isBusiness, isOperations, isFounder, door])
}
