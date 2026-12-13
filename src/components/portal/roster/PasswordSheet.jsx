import { useState } from 'react'
import { Sheet } from '../ui'

async function copyText(value) {
  try {
    if (navigator.clipboard && navigator.clipboard.writeText) { await navigator.clipboard.writeText(value); return true }
  } catch { /* fall through */ }
  try {
    const ta = document.createElement('textarea')
    ta.value = value
    ta.setAttribute('readonly', '')
    ta.style.position = 'fixed'
    ta.style.opacity = '0'
    document.body.appendChild(ta)
    ta.select()
    const ok = document.execCommand('copy')
    document.body.removeChild(ta)
    return ok
  } catch {
    return false
  }
}

// Shows new passwords ONCE. The passwords live only in the props of this dialog, which the parent
// drops when it closes. Tapping outside does not close it, so a stray tap cannot lose them.
export default function PasswordSheet({ items, title, onClose }) {
  const [copied, setCopied] = useState({})
  const [failed, setFailed] = useState(false)
  const withPw = items.filter((i) => i.password)
  const problems = items.filter((i) => i.error)
  const already = items.filter((i) => i.exists && !i.password && !i.error)

  const copy = async (key, value) => {
    const ok = await copyText(value)
    if (ok) { setCopied((c) => ({ ...c, [key]: true })); setFailed(false) } else setFailed(true)
  }
  const copyAll = () => copy('all', withPw.map((i) => `${i.name}\nEmail: ${i.email}\nPassword: ${i.password}`).join('\n\n'))
  const anyCopied = Object.keys(copied).length > 0

  const close = () => {
    if (withPw.length && !anyCopied && !window.confirm('These passwords are shown only once. Close without copying them?')) return
    onClose()
  }

  return (
    <Sheet title={title} onClose={() => {}}>
      <div className="rs-warn" role="note">
        Shown once. It is not saved and cannot be shown again. Copy it into the team password manager now, then send it to the partner or coach in a safe way. Do not post it in a group chat.
      </div>
      {withPw.map((i) => {
        const key = `${i.kind}:${i.slug}`
        return (
          <div className="rs-box" key={key}>
            <div className="rs-name">{i.name}</div>
            <div className="rs-sub">Email</div>
            <div className="rs-pw" style={{ userSelect: 'all' }}>{i.email}</div>
            <div className="rs-sub">Password</div>
            <div className="rs-pw">{i.password}</div>
            <div className="rs-actions" style={{ marginTop: 2 }}>
              <button type="button" className="rs-ghost" style={{ marginTop: 0 }} onClick={() => copy(`${key}:pw`, i.password)}>{copied[`${key}:pw`] ? 'Copied' : 'Copy password'}</button>
              <button type="button" className="rs-ghost" style={{ marginTop: 0 }} onClick={() => copy(`${key}:em`, i.email)}>{copied[`${key}:em`] ? 'Copied' : 'Copy email'}</button>
            </div>
          </div>
        )
      })}
      {already.length ? <p className="note" style={{ margin: 0 }}>Already had a login, so nothing changed: {already.map((i) => i.name).join(', ')}.</p> : null}
      {problems.length ? (
        <div role="alert">
          {problems.map((i) => <div className="rs-err" key={`${i.kind}:${i.slug}`}>{i.name}: {i.error}</div>)}
        </div>
      ) : null}
      {failed ? <p className="rs-err" role="alert">Copy did not work in this browser. Select the password above and copy it by hand.</p> : null}
      <div className="rs-actions">
        {withPw.length > 1 ? <button type="button" className="rs-primary" onClick={copyAll}>{copied.all ? 'Copied all' : 'Copy all'}</button> : null}
        <button type="button" className={withPw.length > 1 ? 'rs-ghost' : 'rs-primary'} style={withPw.length > 1 ? { marginTop: 0 } : undefined} onClick={close}>
          {withPw.length ? 'I have saved them. Close' : 'Close'}
        </button>
      </div>
    </Sheet>
  )
}
