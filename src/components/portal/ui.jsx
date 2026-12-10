import { Check } from 'lucide-react'

function initials(name = '') {
  const p = String(name).trim().split(/\s+/).filter(Boolean)
  if (!p.length) return '?'
  return (p[0][0] + (p[1] ? p[1][0] : '')).toUpperCase()
}

export function Avatar({ name, url, accent, size = 40 }) {
  const style = { width: size, height: size, fontSize: Math.round(size * 0.32) }
  if (url) return <img className="av" src={url} alt="" style={{ ...style, objectFit: 'cover' }} />
  return <div className="av" style={{ ...style, background: accent, color: '#fff' }} aria-hidden="true">{initials(name)}</div>
}

export function Pill({ tone = 'wait', children }) {
  return <span className={`pill ${tone}`}>{children}</span>
}

export function Kpi({ label, value, sub, gold }) {
  return (
    <div className="kpi">
      <div className="l">{label}</div>
      <div className={`v${gold ? ' gold' : ''}`}>{value}</div>
      {sub ? <div className="sub">{sub}</div> : null}
    </div>
  )
}

export function Card({ title, link, onLink, children }) {
  return (
    <div className="card">
      {(title || link) && (
        <div className="sec" style={{ marginBottom: 6 }}>
          {title ? <h2>{title}</h2> : <span />}
          {link ? <a href="#" onClick={e => { e.preventDefault(); if (onLink) onLink() }}>{link}</a> : null}
        </div>
      )}
      {children}
    </div>
  )
}

export function Empty({ children }) {
  return <p className="note" style={{ margin: '8px 0 0' }}>{children}</p>
}

export function Sheet({ title, onClose, children }) {
  return (
    <div className="sheetwrap" role="dialog" aria-modal="true" aria-label={title}>
      <button type="button" className="scrim" onClick={onClose} aria-label="Close" />
      <div className="sheet gutter">
        <h3>{title}</h3>
        {children}
      </div>
    </div>
  )
}

export function Check48({ done, onToggle, label, sub, right }) {
  return (
    <button type="button" className="chk" onClick={onToggle} aria-pressed={done}>
      <span className="box" style={done ? { background: 'var(--ink)', color: 'var(--card)' } : undefined}>{done ? <Check size={14} /> : null}</span>
      <span style={{ flex: 1, minWidth: 0, textAlign: 'left' }}>
        <span style={{ display: 'block', fontWeight: 600, textDecoration: done ? 'line-through' : 'none', opacity: done ? 0.6 : 1 }}>{label}</span>
        {sub ? <span className="sub" style={{ display: 'block' }}>{sub}</span> : null}
      </span>
      {right}
    </button>
  )
}

export function Bars({ rows, money, pct }) {
  const max = Math.max(1, ...rows.map(r => r.value))
  const fmt = v => (money ? `€${Number(v).toLocaleString('en-IE')}` : pct ? `${Math.round(v)}%` : Number(v).toLocaleString('en-IE'))
  if (!rows.length) return <Empty>Nothing to show yet.</Empty>
  return (
    <div style={{ display: 'grid', gap: 10, marginTop: 6 }}>
      {rows.map(r => (
        <div key={r.label}>
          <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 13 }}><span>{r.label}</span><b>{fmt(r.value)}</b></div>
          <div className="hbar"><i style={{ width: `${Math.max(3, (r.value / max) * 100)}%`, background: 'var(--hub, var(--ink))' }} /></div>
        </div>
      ))}
    </div>
  )
}

export function Line({ points }) {
  if (!points.length) return <Empty>Nothing to show yet.</Empty>
  const w = 300, h = 110, max = Math.max(1, ...points.map(p => p.value))
  const step = points.length > 1 ? w / (points.length - 1) : w
  const xy = points.map((p, i) => [i * step, h - 8 - (p.value / max) * (h - 24)])
  const d = xy.map((p, i) => `${i ? 'L' : 'M'}${p[0].toFixed(1)} ${p[1].toFixed(1)}`).join(' ')
  return (
    <div>
      <svg viewBox={`0 0 ${w} ${h}`} className="line" role="img" aria-label="Trend">
        <path d={`${d} L${w} ${h} L0 ${h} Z`} fill="var(--hub, var(--ink))" opacity=".1" />
        <path d={d} fill="none" stroke="var(--hub, var(--ink))" strokeWidth="2.4" strokeLinejoin="round" />
        {xy.map((p, i) => <circle key={i} cx={p[0]} cy={p[1]} r="2.6" fill="var(--hub, var(--ink))" />)}
      </svg>
      <div className="days">{points.map((p, i) => <span key={i}>{p.label}</span>)}</div>
    </div>
  )
}

export function Rows({ rows }) {
  if (!rows.length) return <Empty>Nothing to show yet.</Empty>
  return rows.map(([k, v]) => (
    <div className="row" key={k}><span style={{ fontSize: 14 }}>{k}</span><b style={{ fontSize: 14 }}>{v}</b></div>
  ))
}
