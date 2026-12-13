// Small text and number helpers shared by every Weekly Blueprint module.
// Pure JavaScript, no React and no app imports, so the app and the website
// editor use exactly the same rules.

export function isObj(v) { return !!v && typeof v === 'object' && !Array.isArray(v) }
export function arr(v) { return Array.isArray(v) ? v : [] }
export function isHex(v) { return typeof v === 'string' && /^#[0-9a-fA-F]{6}$/.test(v) }
export function isHttps(v) { return typeof v === 'string' && /^https:\/\//i.test(v.trim()) && v.trim().length <= 1000 }
export function isHttp(v) { return typeof v === 'string' && /^https?:\/\//i.test(v.trim()) && v.trim().length <= 1000 }

// A number from anywhere, kept inside min and max. Bad input gives the fallback.
export function clampNum(v, min, max, fallback) {
  const n = typeof v === 'string' && v.trim() === '' ? NaN : Number(v)
  if (!Number.isFinite(n)) return fallback
  return Math.min(max, Math.max(min, n))
}

// One line of text: only strings and numbers count, white space is collapsed, long text is cut.
export function cap(v, n) {
  if (v === null || v === undefined) return ''
  const s = typeof v === 'string' ? v : (typeof v === 'number' && Number.isFinite(v) ? String(v) : '')
  const t = s.replace(/\s+/g, ' ').trim()
  if (t.length <= n) return t
  return `${t.slice(0, Math.max(0, n - 1)).trimEnd()}…`
}

// Text that keeps paragraph breaks.
export function capBody(v, n) {
  if (typeof v !== 'string') return ''
  const t = v.replace(/\r/g, '').replace(/[ \t]+/g, ' ').replace(/ ?\n ?/g, '\n').replace(/\n{3,}/g, '\n\n').trim()
  if (t.length <= n) return t
  return `${t.slice(0, Math.max(0, n - 1)).trimEnd()}…`
}

export function bool(v, fallback) {
  if (v === true || v === false) return v
  return fallback
}

export function oneOf(v, list, fallback) {
  return typeof v === 'string' && list.includes(v) ? v : fallback
}

// Dashes are not allowed in reader facing text (CLAUDE.md): no em dash, no en dash, no spaced hyphen.
export const DASH_RE = /[‒–—―−]|\s-\s|--/
export function hasDash(t) { return typeof t === 'string' && DASH_RE.test(t) }

export function wordCount(t) {
  if (typeof t !== 'string') return 0
  return (t.trim().match(/\S+/g) || []).length
}

// Light inline marks in paragraphs: **bold** and *italic*. Returns plain segments so the app
// and the website draw it the same way and nothing is ever treated as HTML.
export function parseInline(text) {
  const out = []
  if (typeof text !== 'string' || !text) return out
  const re = /\*\*([^*]+)\*\*|\*([^*]+)\*/g
  let last = 0
  let m
  while ((m = re.exec(text)) !== null) {
    if (m.index > last) out.push({ text: text.slice(last, m.index) })
    if (m[1] !== undefined) out.push({ text: m[1], bold: true })
    else out.push({ text: m[2], italic: true })
    last = m.index + m[0].length
  }
  if (last < text.length) out.push({ text: text.slice(last) })
  return out
}

export function stripMarks(text) {
  return typeof text === 'string' ? text.replace(/\*\*([^*]+)\*\*/g, '$1').replace(/\*([^*]+)\*/g, '$1') : ''
}

export function pad2(n) { return String(Math.max(0, Math.floor(Number(n) || 0))).padStart(2, '0') }

// "ISSUE 004" style label from an issue number. A missing or zero number gives ''.
export function issueLabel(n) {
  const num = Number(n)
  return Number.isFinite(num) && num > 0 ? `ISSUE ${String(Math.floor(num)).padStart(3, '0')}` : ''
}

// A short random id for pages and blocks made in the editor.
export function newId(prefix = 'p') {
  const r = Math.random().toString(36).slice(2, 8)
  const t = Date.now().toString(36).slice(-4)
  return `${prefix}${t}${r}`.slice(0, 20)
}

export function cleanId(v) {
  return typeof v === 'string' && /^[A-Za-z0-9_-]{1,40}$/.test(v) ? v : ''
}

// A route name the app can open. Anything else is ignored.
export function cleanRouteName(v) {
  return typeof v === 'string' && /^[A-Za-z][A-Za-z0-9]{0,40}$/.test(v) ? v : null
}
