import { useEffect, useMemo, useState } from 'react'
import { useAuth } from '../context/AuthContext'
import { amDoorStaff } from '../lib/coachToolkit'
import { placementMembership } from '../lib/hubStore'

// Which extra sections the Home menu should show for this person: coach tools
// for coaches, partner tools for partners, the scanner for door staff, the
// placement hub for placement students (and the founder and operations).
export function useMenuRoles() {
  const { user, isCoach, isBusiness, isOperations, isFounder } = useAuth()
  const [door, setDoor] = useState(false)
  const [member, setMember] = useState({ placement: false, lead: false })
  useEffect(() => {
    let off = false
    if (!user?.id) { setDoor(false); setMember({ placement: false, lead: false }); return }
    amDoorStaff().then(r => { if (!off) setDoor(r.data === true) })
    placementMembership().then(m => { if (!off) setMember(m) })
    return () => { off = true }
  }, [user?.id])
  return useMemo(() => ({
    coach: !!isCoach,
    partner: !!(isBusiness || isOperations || isFounder),
    door,
    placement: member.placement || !!(isOperations || isFounder),
    placementLead: member.lead || !!(isOperations || isFounder),
  }), [isCoach, isBusiness, isOperations, isFounder, door, member])
}
