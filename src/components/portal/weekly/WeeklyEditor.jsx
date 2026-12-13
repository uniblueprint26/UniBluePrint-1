import { useEffect, useRef, useState } from 'react'
import { createPortal } from 'react-dom'
import { X } from 'lucide-react'
import IssueList from './IssueList'
import IssueEditor from './IssueEditor'
import { myId } from './weeklyApi'
import { useAuth } from '../../../context/AuthContext'
import './weekly.css'
import '../roster/roster.css'

// A full screen overlay with the Weekly Blueprint editor. It is drawn inside the portal's own root
// (the element with class "pt"), so the portal colours, and light and dark mode, apply to it.

export default function WeeklyEditor({ onClose, flash, anchor }) {
  const [issueId, setIssueId] = useState(null)
  const [meId, setMeId] = useState(null)
  const { hasRole } = useAuth() || {}
  const closeRef = useRef(null)

  useEffect(() => { myId().then(setMeId).catch(() => {}) }, [])
  useEffect(() => {
    const onKey = (e) => { if (e.key === 'Escape' && !issueId) onClose() }
    window.addEventListener('keydown', onKey)
    if (closeRef.current) closeRef.current.focus()
    return () => window.removeEventListener('keydown', onKey)
  }, [issueId, onClose])

  const me = { id: meId, isFounder: !!(hasRole && hasRole('founder')) }
  const root = (anchor && anchor.closest && anchor.closest('.pt')) || document.querySelector('.pt') || document.body

  return createPortal(
    <div className="wk-overlay" role="dialog" aria-modal="true" aria-label="Weekly Blueprint editor">
      <div className="wk-shell">
        <div className="wk-head">
          <h2>The Weekly Blueprint editor</h2>
          <button ref={closeRef} type="button" className="ibtn" onClick={onClose} aria-label="Close the editor"><X size={20} /></button>
        </div>
        <div className="wk-body">
          {issueId
            ? <IssueEditor key={issueId} issueId={issueId} me={me} flash={flash} onBack={() => setIssueId(null)} onOpenIssue={setIssueId} />
            : <IssueList onOpen={setIssueId} flash={flash} />}
        </div>
      </div>
    </div>,
    root,
  )
}
