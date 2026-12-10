import { Check, Users, Send, Flag, Eye, Star, Mail, TrendingUp, Euro, Zap, AlertTriangle, Lightbulb, FileText, ShieldCheck, ListChecks, Ticket, Handshake } from 'lucide-react'

const ICONS = { users: Users, send: Send, check: Check, flag: Flag, eye: Eye, star: Star, mail: Mail, trend: TrendingUp, euro: Euro, bolt: Zap, alert: AlertTriangle, bulb: Lightbulb, file: FileText, shield: ShieldCheck, tasks: ListChecks, ticket: Ticket, partner: Handshake }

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

export function Kpi({ label, value, sub, gold, icon }) {
  const Icon = ICONS[icon]
  return (
    <div className="kpi">
      <div className="l">{Icon ? <span className="ki"><Icon size={14} /></span> : null}{label}</div>
      <div className={`v${gold ? ' gold' : ''}`}>{value}</div>
      <div className="sub">{sub || ' '}</div>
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
    <div style={{ display: 'grid', gap: 11, marginTop: 4 }}>
      {rows.map(r => (
        <div key={r.label}>
          <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 13 }}><span>{r.label}</span><b>{fmt(r.value)}</b></div>
          <div className="hbar"><i style={{ width: `${Math.max(4, (r.value / max) * 100)}%`, background: 'linear-gradient(90deg,var(--hub-mid),var(--hub))' }} /></div>
        </div>
      ))}
    </div>
  )
}

function smooth(pts) {
  let d = `M${pts[0][0].toFixed(1)} ${pts[0][1].toFixed(1)}`
  for (let i = 1; i < pts.length; i++) {
    const [x0, y0] = pts[i - 1], [x1, y1] = pts[i], cx = (x0 + x1) / 2
    d += ` C${cx.toFixed(1)} ${y0.toFixed(1)} ${cx.toFixed(1)} ${y1.toFixed(1)} ${x1.toFixed(1)} ${y1.toFixed(1)}`
  }
  return d
}

let areaId = 0
export function Line({ points, money }) {
  if (!points.length) return <Empty>Nothing to show yet.</Empty>
  const id = `ar${areaId++}`
  const w = 300, h = 130, pad = 8
  const max = Math.max(1, ...points.map(p => p.value)) * 1.15
  const step = points.length > 1 ? (w - pad * 2) / (points.length - 1) : 0
  const xy = points.map((p, i) => [pad + i * step, h - 18 - (p.value / max) * (h - 34)])
  const last = xy[xy.length - 1]
  const d = points.length > 1 ? smooth(xy) : `M${pad} ${last[1]} L${w - pad} ${last[1]}`
  return (
    <div>
      <svg viewBox={`0 0 ${w} ${h}`} className="line" role="img" aria-label="Trend" style={{ height: 'auto' }}>
        <defs><linearGradient id={id} x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="var(--hub)" stopOpacity=".3" /><stop offset="1" stopColor="var(--hub)" stopOpacity="0" /></linearGradient></defs>
        {[0.25, 0.5, 0.75].map(f => <line key={f} x1="0" x2={w} y1={(h - 18) * f + 4} y2={(h - 18) * f + 4} stroke="var(--ink)" strokeOpacity=".07" />)}
        <path d={`${d} L${xy[xy.length - 1][0]} ${h - 18} L${xy[0][0]} ${h - 18} Z`} fill={`url(#${id})`} />
        <path d={d} fill="none" stroke="var(--hub)" strokeWidth="2.6" strokeLinecap="round" />
        <circle cx={last[0]} cy={last[1]} r="5" fill="var(--card)" stroke="var(--hub)" strokeWidth="2.6" />
        {points.map((p, i) => <text key={i} x={pad + i * step} y={h - 3} textAnchor="middle" fontSize="9.5" fill="var(--mut)">{p.label}</text>)}
      </svg>
      <div className="sub" style={{ marginTop: 2 }}>Latest: <b>{money ? `€${points[points.length - 1].value}` : points[points.length - 1].value}</b></div>
    </div>
  )
}

export function Donut({ parts, centre, sub }) {
  const r = 38, c = 2 * Math.PI * r
  const tot = parts.reduce((s, p) => s + p.value, 0) || 1
  const cols = ['var(--hub-deep)', 'var(--hub)', 'var(--hub-mid)', 'var(--hub-soft)']
  let off = 0
  return (
    <div style={{ display: 'flex', alignItems: 'center', gap: 16 }}>
      <svg width="104" height="104" viewBox="0 0 100 100" role="img" aria-label={`${centre} ${sub}`}>
        <circle r={r} cx="50" cy="50" fill="none" stroke="var(--hub-soft)" strokeWidth="13" />
        {parts.map((p, i) => { const len = (c * p.value) / tot; const el = <circle key={p.label} r={r} cx="50" cy="50" fill="none" stroke={cols[i % 4]} strokeWidth="13" strokeDasharray={`${len} ${c - len}`} strokeDashoffset={-off} transform="rotate(-90 50 50)" />; off += len; return el })}
        <text x="50" y="52" textAnchor="middle" fontFamily="var(--serif)" fontSize="19" fill="var(--ink)">{centre}</text>
        <text x="50" y="65" textAnchor="middle" fontSize="7.5" fill="var(--mut)">{sub}</text>
      </svg>
      <div style={{ flex: 1 }}>
        {parts.map((p, i) => (
          <div key={p.label} style={{ display: 'flex', alignItems: 'center', gap: 8, fontSize: 13, margin: '5px 0' }}>
            <i style={{ width: 10, height: 10, borderRadius: 3, background: cols[i % 4] }} /><span style={{ flex: 1 }}>{p.label}</span><b>{p.value}</b>
          </div>
        ))}
      </div>
    </div>
  )
}

export function Rows({ rows }) {
  if (!rows.length) return <Empty>Nothing to show yet.</Empty>
  return rows.map(([k, v]) => (
    <div className="row" key={k}><span style={{ fontSize: 14 }}>{k}</span><b style={{ fontSize: 14 }}>{v}</b></div>
  ))
}
