import { useState } from 'react'
import { UbpWordmark } from '../ui'
import { weeklyPalette, rgba } from '../../../../app/src/lib/weekly/palette.js'
import { layoutById, DEFAULT_LAYOUT, resolveSlots, slotTint, overlayStyle } from '../../../../app/src/lib/weekly/collage.js'
import { fitTitle, subtitleSize, seriesText, counterText, veilAlpha, backdropTone } from '../../../../app/src/lib/weekly/cover.js'
import { parseInline } from '../../../../app/src/lib/weekly/text.js'
import { standardInfo, standardAvailable, cleanStandardContent } from '../../../../app/src/lib/weekly/standard.js'
import { mixHex } from '../../../../app/src/lib/wrappedClean.js'
import { BLOCK_SPECS } from '../../../../app/src/lib/weekly/blocks.js'

// The phone preview of a page, drawn in HTML from the same shared tables and rules the app uses
// (collage layouts, title fitting, palettes). React Native cannot run in the browser here, so this is
// an HTML twin of the app's renderer: same data, same layout rectangles, same colours. Fonts and the
// finest spacing can differ a little from a real phone. The numbers (sizes, paddings) are copied from
// the app components in app/src/components/weeklyBlueprint.

export const PHONE_W = 390
export const PHONE_H = 720

const CREAM = '#F5F0E8'
const serif = "var(--serif, 'DM Serif Display', Georgia, serif)"
const sans = "var(--sans, 'DM Sans', Arial, sans-serif)"

function Inline({ text, style }) {
  return (
    <span style={style}>
      {parseInline(text).map((p, i) => <span key={i} style={{ fontWeight: p.bold ? 700 : undefined, fontStyle: p.italic ? 'italic' : undefined }}>{p.text}</span>)}
    </span>
  )
}

// ── Collage ─────────────────────────────────────────────────────────────────

function SlotImg({ photo, style }) {
  const [failed, setFailed] = useState(false)
  if (failed) return null
  const f = photo.focus || { x: 50, y: 50 }
  return <img src={photo.url} alt="" onError={() => setFailed(true)} style={{ position: 'absolute', inset: 0, width: '100%', height: '100%', objectFit: 'cover', objectPosition: `${f.x}% ${f.y}%`, ...style }} />
}

function Slot({ slot, accent }) {
  const tint = slotTint(accent, slot.index)
  const box = { position: 'absolute', left: `${slot.x}%`, top: `${slot.y}%`, width: `${slot.w}%`, height: `${slot.h}%` }
  if (slot.frame === 'polaroid') {
    return (
      <div style={{ ...box, background: CREAM, transform: `rotate(${slot.r || 0}deg)`, boxShadow: '0 3px 8px rgba(0,0,0,0.35)' }}>
        <div style={{ position: 'absolute', left: '6%', right: '6%', top: '6%', bottom: '22%', background: tint, overflow: 'hidden' }}>
          {slot.photo ? <SlotImg photo={slot.photo} /> : null}
        </div>
      </div>
    )
  }
  return (
    <div style={{ ...box, padding: 0.75 }}>
      <div style={{ position: 'relative', width: '100%', height: '100%', background: tint, overflow: 'hidden' }}>
        {slot.photo ? <SlotImg photo={slot.photo} /> : null}
      </div>
    </div>
  )
}

function Decor({ item }) {
  if (item.t === 'rect') return <div style={{ position: 'absolute', left: `${item.x}%`, top: `${item.y}%`, width: `${item.w}%`, height: `${item.h}%`, background: item.c }} />
  if (item.t === 'holes') {
    return (
      <div style={{ position: 'absolute', left: '1%', right: '1%', top: `${item.y}%`, height: `${item.h}%`, display: 'flex', justifyContent: 'space-between' }}>
        {Array.from({ length: item.n }).map((_, i) => <div key={i} style={{ height: '100%', aspectRatio: '1', borderRadius: 2, background: item.c }} />)}
      </div>
    )
  }
  return null
}

export function Collage({ layout = DEFAULT_LAYOUT, photos, accent }) {
  const def = layoutById(layout) || layoutById(DEFAULT_LAYOUT)
  const slots = resolveSlots(def.id, photos)
  return (
    <div style={{ position: 'absolute', inset: 0, background: '#08121F', pointerEvents: 'none' }}>
      {(def.decor || []).map((d, i) => <Decor key={i} item={d} />)}
      {slots.map(s => <Slot key={s.index} slot={s} accent={accent} />)}
    </div>
  )
}

// ── Cover ───────────────────────────────────────────────────────────────────

export function CoverView({ page, index, total, issue, accent }) {
  const cover = page.cover
  const pad = 24
  const fit = fitTitle(cover.title, { width: PHONE_W - pad * 2, caps: cover.caps, maxSize: 62 })
  const series = seriesText(cover, issue && issue.issue_number)
  const o = overlayStyle(cover.overlay.tint, cover.overlay.strength, accent)
  const shadow = '0 2px 12px rgba(0,0,0,0.55)'
  const small = { fontFamily: sans, fontWeight: 500, fontSize: 10.5, letterSpacing: '1.8px', color: 'rgba(245,240,232,0.88)' }
  return (
    <div style={{ position: 'relative', width: '100%', height: '100%', background: '#08121F', overflow: 'hidden' }}>
      <Collage layout={cover.layout} photos={cover.photos} accent={accent} />
      <div style={{ position: 'absolute', inset: 0, background: o.color }} />
      <div style={{ position: 'absolute', inset: 0, background: 'linear-gradient(to bottom, rgba(5,12,24,0.38), rgba(5,12,24,0) 48%, rgba(5,12,24,0.42))' }} />
      <div style={{ position: 'absolute', inset: 0, padding: `24px ${pad}px 22px`, display: 'flex', flexDirection: 'column' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
          {cover.mark ? <div style={{ color: CREAM }}><UbpWordmark height={28} /></div> : <span />}
          {series ? <span style={{ ...small, marginTop: 4 }}>{series}</span> : null}
        </div>
        <div style={{ flex: 1, display: 'flex', flexDirection: 'column', justifyContent: cover.titleAt === 'bottom' ? 'flex-end' : 'center', alignItems: 'center', paddingBottom: cover.titleAt === 'bottom' ? 18 : 0 }}>
          {cover.label ? <div style={{ fontFamily: sans, fontWeight: 600, fontSize: 11, letterSpacing: '3.2px', marginBottom: 12, textAlign: 'center', color: mixHex(accent, 0.78), textShadow: shadow }}>{cover.label.toUpperCase()}</div> : null}
          {fit.lines.map((line, i) => (
            <div key={i} style={{ fontFamily: serif, color: '#FFFFFF', textAlign: 'center', alignSelf: 'stretch', fontSize: fit.fontSize, lineHeight: `${fit.lineHeight}px`, whiteSpace: 'nowrap', textShadow: shadow }}>{line}</div>
          ))}
          {cover.subtitle ? <div style={{ fontFamily: serif, fontStyle: 'italic', color: 'rgba(245,240,232,0.9)', textAlign: 'center', marginTop: 16, maxWidth: '88%', fontSize: subtitleSize(cover.subtitle), lineHeight: 1.5, textShadow: shadow }}>{cover.subtitle}</div> : null}
        </div>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          {cover.swipe ? <span style={{ ...small, display: 'flex', alignItems: 'center', gap: 6 }}>SWIPE <span aria-hidden="true">&rarr;</span></span> : <span />}
          {cover.counter ? <span style={small}>{counterText(index, total)}</span> : <span />}
        </div>
      </div>
    </div>
  )
}

// ── Blocks ──────────────────────────────────────────────────────────────────

const RATIOS = { '16:9': 16 / 9, '4:3': 4 / 3, '3:2': 3 / 2, '1:1': 1, '3:4': 3 / 4 }
const HEAD = { l: [31, 37], m: [24, 30], s: [19, 25] }

function Pic({ photo, ratio, radius = 14, index = 0, accent, P, style }) {
  const [failed, setFailed] = useState(false)
  const f = photo.focus || { x: 50, y: 50 }
  const box = { position: 'relative', width: '100%', aspectRatio: String(ratio), borderRadius: radius, overflow: 'hidden', background: failed ? slotTint(accent, index) : P.surfaceStrong, ...style }
  return (
    <div style={box}>
      {!failed ? <img src={photo.url} alt={photo.alt || ''} onError={() => setFailed(true)} style={{ position: 'absolute', inset: 0, width: '100%', height: '100%', objectFit: 'cover', objectPosition: `${f.x}% ${f.y}%` }} /> : null}
    </div>
  )
}

function Caption({ text, photos, P }) {
  const credits = [...new Set((photos || []).map(p => p && p.credit).filter(Boolean))]
  if (!text && !credits.length) return null
  return (
    <div style={{ marginTop: 6 }}>
      {text ? <div style={{ fontFamily: sans, fontSize: 12.5, lineHeight: '18px', color: P.mute }}>{text}</div> : null}
      {credits.length ? <div style={{ fontFamily: sans, fontSize: 11, lineHeight: '15px', color: P.faint, marginTop: text ? 2 : 0 }}>Photo: {credits.join(', ')}</div> : null}
    </div>
  )
}

function Title({ text, P }) {
  return text ? <div style={{ fontFamily: serif, fontSize: 21, lineHeight: '27px', color: P.ink, marginBottom: 10 }}>{text}</div> : null
}

function Pill({ P, children }) {
  return <span style={{ display: 'inline-block', borderRadius: 999, border: `1px solid ${P.rule}`, background: P.surface, padding: '4px 10px', fontFamily: sans, fontWeight: 600, fontSize: 10.5, letterSpacing: '1.2px', color: P.mute, textTransform: 'uppercase' }}>{children}</span>
}

function Btn({ P, label, ghost }) {
  return (
    <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 6, borderRadius: 14, minHeight: 48, padding: '12px 16px', fontFamily: sans, fontWeight: 600, fontSize: 14, textAlign: 'center', background: ghost ? 'transparent' : P.buttonBg, color: ghost ? P.ink : P.buttonInk, border: ghost ? `1.5px solid ${P.rule}` : 'none' }}>{label} <span aria-hidden="true">&rsaquo;</span></div>
  )
}

function Block({ block, P, accent, bleedFirst, pad }) {
  const b = block
  switch (b.type) {
    case 'headline': {
      const [fs, lh] = HEAD[b.size] || HEAD.l
      return <div style={{ fontFamily: serif, fontSize: fs, lineHeight: `${lh}px`, color: P.ink, textAlign: b.align === 'centre' ? 'center' : 'left' }}>{b.text}</div>
    }
    case 'kicker': return <div style={{ fontFamily: sans, fontWeight: 600, fontSize: 11, letterSpacing: '2.6px', color: P.mute, textAlign: b.align === 'centre' ? 'center' : 'left' }}>{String(b.text).toUpperCase()}</div>
    case 'subhead': return <div style={{ fontFamily: sans, fontWeight: 600, fontSize: 16.5, lineHeight: '23px', color: P.ink }}>{b.text}</div>
    case 'paragraph': {
      const st = b.style === 'serif' ? { fontFamily: serif, fontSize: 17, lineHeight: '27px' } : b.style === 'italic' ? { fontFamily: serif, fontStyle: 'italic', fontSize: 17.5, lineHeight: '28px' } : { fontFamily: sans, fontSize: 15, lineHeight: '24px' }
      return <div style={{ display: 'grid', gap: 12 }}>{String(b.text).split('\n\n').map((para, i) => <div key={i} style={{ ...st, color: P.ink, textAlign: b.align === 'centre' ? 'center' : 'left' }}><Inline text={para.replace(/\n/g, ' ')} /></div>)}</div>
    }
    case 'pullQuote':
      return (
        <div style={{ borderLeft: `3px solid ${P.accent}`, paddingLeft: 16, padding: '4px 0 4px 16px' }}>
          <div style={{ fontFamily: serif, fontStyle: 'italic', fontSize: 22, lineHeight: '31px', color: P.ink }}>&ldquo;{b.text}&rdquo;</div>
          {b.by ? <div style={{ fontFamily: sans, fontWeight: 600, fontSize: 13, color: P.mute, marginTop: 10 }}>{b.by}</div> : null}
        </div>
      )
    case 'callout': {
      const bg = b.tone === 'tip' ? P.calloutTip : b.tone === 'warn' ? P.calloutWarn : P.calloutInfo
      return (
        <div style={{ borderRadius: 14, border: `1px solid ${P.rule}`, background: bg, padding: '12px 14px' }}>
          {b.title ? <div style={{ fontFamily: sans, fontWeight: 600, fontSize: 14, color: P.ink, marginBottom: 4 }}>{b.title}</div> : null}
          <div style={{ fontFamily: sans, fontSize: 14, lineHeight: '21px', color: P.ink }}><Inline text={String(b.text).replace(/\n/g, ' ')} /></div>
        </div>
      )
    }
    case 'byline': {
      const bits = [b.role, b.date].filter(Boolean).join('  ·  ')
      return <div><div style={{ fontFamily: sans, fontWeight: 600, fontSize: 13.5, color: P.ink }}>By {b.name}</div>{bits ? <div style={{ fontFamily: sans, fontSize: 12.5, color: P.mute, marginTop: 2 }}>{bits}</div> : null}</div>
    }
    case 'photo': {
      const bleed = b.bleed || bleedFirst
      return (
        <div style={bleed ? { margin: `0 -${pad}px` } : null}>
          <Pic photo={b.photo} ratio={RATIOS[b.ratio] || RATIOS['4:3']} radius={bleed ? 0 : 14} accent={accent} P={P} />
          <div style={bleed ? { padding: `0 ${pad}px` } : null}><Caption text={b.caption} photos={[b.photo]} P={P} /></div>
        </div>
      )
    }
    case 'photoPair':
      return <div><div style={{ display: 'flex', gap: 8 }}>{b.photos.slice(0, 2).map((p, i) => <div key={i} style={{ flex: 1 }}><Pic photo={p} ratio={3 / 4} radius={12} index={i} accent={accent} P={P} /></div>)}</div><Caption text={b.caption} photos={b.photos} P={P} /></div>
    case 'photoStrip':
      return <div><div style={{ display: 'flex', gap: 8, overflowX: 'auto' }}>{b.photos.map((p, i) => <div key={i} style={{ flex: 'none', width: 116 }}><Pic photo={p} ratio={116 / 148} radius={12} index={i} accent={accent} P={P} /></div>)}</div><Caption text={b.caption} photos={b.photos} P={P} /></div>
    case 'gallery':
      return <GalleryView block={b} P={P} accent={accent} />
    case 'bigStat':
      return <div><div style={{ fontFamily: serif, fontSize: 72, lineHeight: '80px', color: P.ink, whiteSpace: 'nowrap', overflow: 'hidden' }}>{b.value}</div>{b.label ? <div style={{ fontFamily: serif, fontSize: 20, lineHeight: '27px', color: P.ink, marginTop: 2 }}>{b.label}</div> : null}</div>
    case 'statRow':
      return <div style={{ display: 'flex', gap: 8 }}>{b.stats.map((st, i) => <div key={i} style={{ flex: 1, minWidth: 0, borderRadius: 14, border: `1px solid ${P.rule}`, background: P.surface, padding: '12px 10px' }}><div style={{ fontFamily: serif, fontSize: 28, lineHeight: '34px', color: P.ink, whiteSpace: 'nowrap', overflow: 'hidden' }}>{st.value}</div>{st.label ? <div style={{ fontFamily: sans, fontSize: 12, lineHeight: '16px', color: P.mute, marginTop: 2 }}>{st.label}</div> : null}</div>)}</div>
    case 'checklist':
      return <div><Title text={b.title} P={P} />{b.items.map((it, i) => <div key={i} style={{ display: 'flex', alignItems: 'center', gap: 12, minHeight: 44 }}><span style={{ width: 24, height: 24, borderRadius: 7, border: `2px solid ${P.ink}`, flex: 'none' }} /><span style={{ fontFamily: sans, fontSize: 15, lineHeight: '22px', color: P.ink }}>{it}</span></div>)}</div>
    case 'steps':
      return <div><Title text={b.title} P={P} />{b.items.map((it, i) => <div key={i} style={{ display: 'flex', gap: 12, padding: '8px 0' }}><span style={{ width: 28, height: 28, borderRadius: 14, background: P.buttonBg, color: P.buttonInk, fontFamily: sans, fontWeight: 700, fontSize: 13, display: 'flex', alignItems: 'center', justifyContent: 'center', flex: 'none' }}>{i + 1}</span><div><div style={{ fontFamily: sans, fontWeight: 600, fontSize: 15, lineHeight: '21px', color: P.ink }}>{it.title}</div>{it.text ? <div style={{ fontFamily: sans, fontSize: 13.5, lineHeight: '20px', color: P.mute, marginTop: 2 }}>{it.text}</div> : null}</div></div>)}</div>
    case 'timeline':
      return <div><Title text={b.title} P={P} />{b.items.map((it, i) => <div key={i} style={{ display: 'flex', gap: 12 }}><div style={{ width: 14, display: 'flex', flexDirection: 'column', alignItems: 'center' }}><span style={{ width: 10, height: 10, borderRadius: 5, background: P.accent, marginTop: 5 }} />{i < b.items.length - 1 ? <span style={{ flex: 1, width: 2, background: P.rule, marginTop: 4 }} /> : null}</div><div style={{ paddingBottom: 14 }}><div style={{ fontFamily: sans, fontWeight: 600, fontSize: 11.5, letterSpacing: '1px', color: P.mute, textTransform: 'uppercase' }}>{it.date}</div><div style={{ fontFamily: sans, fontSize: 14.5, lineHeight: '21px', color: P.ink, marginTop: 2 }}>{it.text}</div></div></div>)}</div>
    case 'eventList':
      return <div><Title text={b.title} P={P} />{b.items.map((it, i) => <div key={i} style={{ display: 'flex', gap: 12, alignItems: 'center', padding: '12px 0', borderTop: `1px solid ${P.rule}` }}>{it.date ? <div style={{ minWidth: 70, maxWidth: 96, borderRadius: 10, border: `1px solid ${P.rule}`, background: P.surface, padding: 8, fontFamily: sans, fontWeight: 600, fontSize: 12, color: P.ink, textAlign: 'center' }}>{it.date}</div> : null}<div><div style={{ fontFamily: sans, fontWeight: 600, fontSize: 15, lineHeight: '21px', color: P.ink }}>{it.title}</div>{it.place ? <div style={{ fontFamily: sans, fontSize: 13, color: P.mute, marginTop: 2 }}>{it.place}</div> : null}</div></div>)}</div>
    case 'offerCard':
      return (
        <div style={{ borderRadius: 18, border: `1px solid ${P.rule}`, background: P.surface, padding: 16 }}>
          <Pill P={P}>Partner</Pill>
          <div style={{ fontFamily: sans, fontWeight: 600, fontSize: 12, letterSpacing: '.6px', color: P.mute, marginTop: 10, textTransform: 'uppercase' }}>{b.partner}</div>
          <div style={{ fontFamily: serif, fontSize: 22, lineHeight: '28px', color: P.ink, marginTop: 4 }}>{b.deal}</div>
          {b.note ? <div style={{ fontFamily: sans, fontSize: 13, lineHeight: '19px', color: P.mute, marginTop: 6 }}>{b.note}</div> : null}
          {b.code ? <div style={{ marginTop: 10 }}><span style={{ fontFamily: sans, fontWeight: 600, fontSize: 13, color: P.ink, background: P.surfaceStrong, padding: '6px 10px', borderRadius: 8 }}>{b.code}</span></div> : null}
          {b.route || b.url ? <div style={{ marginTop: 12 }}><Btn P={P} label={b.buttonLabel || 'See the offer'} /></div> : null}
        </div>
      )
    case 'sponsor':
      return (
        <div style={{ borderRadius: 18, border: `1px dashed ${P.faint}`, padding: 16 }}>
          <Pill P={P}>{b.label}</Pill>
          <div style={{ display: 'flex', alignItems: 'center', gap: 12, marginTop: 10 }}>
            {b.image ? <img src={b.image} alt={b.name} style={{ width: 52, height: 52, borderRadius: 12, background: '#fff', objectFit: 'contain' }} /> : null}
            <div style={{ fontFamily: serif, fontSize: 20, lineHeight: '26px', color: P.ink }}>{b.name}</div>
          </div>
          {b.text ? <div style={{ fontFamily: sans, fontSize: 14, lineHeight: '21px', color: P.ink, marginTop: 8 }}>{b.text}</div> : null}
          {(b.route || b.url) && b.buttonLabel ? <div style={{ marginTop: 12 }}><Btn P={P} label={b.buttonLabel} ghost /></div> : null}
        </div>
      )
    case 'coachCard':
    case 'partnerCard':
      return (
        <div style={{ borderRadius: 18, border: `1px solid ${P.rule}`, background: P.surface, padding: 16 }}>
          <Pill P={P}>{b.type === 'coachCard' ? 'Coach' : 'Partner'}</Pill>
          <div style={{ fontFamily: serif, fontSize: 22, lineHeight: '28px', color: P.ink, marginTop: 10 }}>{b.slug}</div>
          <div style={{ fontFamily: sans, fontSize: 13, color: P.mute, marginTop: 2 }}>Name, picture and details come from the {b.type === 'coachCard' ? 'Coaches' : 'Partners'} list in the app.</div>
          {b.note ? <div style={{ fontFamily: sans, fontWeight: 600, fontSize: 13, color: P.ink, marginTop: 8 }}>{b.note}</div> : null}
          <div style={{ marginTop: 12 }}><Btn P={P} label={b.type === 'coachCard' ? 'View coach profile' : 'See it in Lifestyle'} /></div>
        </div>
      )
    case 'button': return <Btn P={P} label={b.label} />
    case 'linkRow':
      return <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8 }}>{b.items.map((it, i) => <span key={i} style={{ display: 'inline-flex', alignItems: 'center', gap: 4, borderRadius: 999, border: `1px solid ${P.rule}`, background: P.surface, minHeight: 44, padding: '0 14px', fontFamily: sans, fontWeight: 600, fontSize: 13.5, color: P.ink }}>{it.label} &rsaquo;</span>)}</div>
    case 'countdown': {
      const t = Date.parse(b.to)
      if (Number.isNaN(t)) return null
      const left = Math.max(0, t - Date.now())
      const d = Math.floor(left / 86400000); const h = Math.floor((left % 86400000) / 3600000); const m = Math.floor((left % 3600000) / 60000)
      if (left === 0) return b.doneText ? <div style={{ fontFamily: serif, fontSize: 22, color: P.ink, textAlign: 'center' }}>{b.doneText}</div> : null
      return (
        <div>
          {b.label ? <div style={{ fontFamily: sans, fontWeight: 600, fontSize: 13, color: P.mute, textAlign: 'center', marginBottom: 8 }}>{b.label}</div> : null}
          <div style={{ display: 'flex', gap: 8 }}>{[['days', d], ['hours', h], ['mins', m]].map(([l, n]) => <div key={l} style={{ flex: 1, borderRadius: 14, border: `1px solid ${P.rule}`, background: P.surface, textAlign: 'center', padding: '12px 0' }}><div style={{ fontFamily: serif, fontSize: 34, lineHeight: '40px', color: P.ink }}>{String(n).padStart(2, '0')}</div><div style={{ fontFamily: sans, fontWeight: 500, fontSize: 11, letterSpacing: '1px', color: P.mute, textTransform: 'uppercase' }}>{l}</div></div>)}</div>
        </div>
      )
    }
    case 'poll':
      return (
        <div style={{ borderRadius: 18, border: `1px solid ${P.rule}`, background: P.surface, padding: 16 }}>
          <div style={{ fontFamily: serif, fontSize: 20, lineHeight: '26px', color: P.ink, marginBottom: 12 }}>{b.question}</div>
          {b.options.map((o, i) => <div key={i} style={{ display: 'flex', alignItems: 'center', border: `1.5px solid ${P.rule}`, borderRadius: 12, minHeight: 48, padding: '0 14px', marginBottom: 8, fontFamily: sans, fontWeight: 500, fontSize: 15, color: P.ink }}>{o}</div>)}
          <div style={{ fontFamily: sans, fontSize: 12, color: P.mute }}>Members see the result after they vote.</div>
        </div>
      )
    case 'divider':
      return b.style === 'dots'
        ? <div style={{ display: 'flex', justifyContent: 'center', gap: 8, padding: '6px 0' }}>{[0, 1, 2].map(i => <span key={i} style={{ width: 5, height: 5, borderRadius: 3, background: P.faint }} />)}</div>
        : <div style={{ height: 1, background: P.rule }} />
    case 'spacer': return <div style={{ height: b.size === 'l' ? 40 : b.size === 's' ? 8 : 20 }} />
    case 'fromUbp':
      return <div style={{ display: 'flex', alignItems: 'center', gap: 8, color: P.mute }}><UbpWordmark height={18} /><span style={{ fontFamily: sans, fontWeight: 500, fontSize: 12 }}>{b.label}</span></div>
    case 'share':
      return <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 8, border: `1.5px solid ${P.rule}`, borderRadius: 14, minHeight: 48, fontFamily: sans, fontWeight: 600, fontSize: 14, color: P.ink }}>{b.label}</div>
    default: {
      const spec = BLOCK_SPECS[b.type]
      return <div style={{ fontFamily: sans, fontSize: 12, color: P.mute }}>{spec ? spec.label : b.type}</div>
    }
  }
}

function GalleryView({ block, P, accent }) {
  const [at, setAt] = useState(0)
  const total = block.photos.length
  const i = Math.min(at, total - 1)
  return (
    <div>
      <div style={{ position: 'relative' }}>
        <Pic photo={block.photos[i]} ratio={4 / 3} radius={14} index={i} accent={accent} P={P} />
        {total > 1 ? (
          <>
            <button type="button" aria-label="Previous photo" disabled={i === 0} onClick={() => setAt(i - 1)} style={arrow('left')}>&lsaquo;</button>
            <button type="button" aria-label="Next photo" disabled={i === total - 1} onClick={() => setAt(i + 1)} style={arrow('right')}>&rsaquo;</button>
          </>
        ) : null}
      </div>
      {total > 1 ? <div style={{ fontFamily: sans, fontWeight: 500, fontSize: 12, color: P.mute, textAlign: 'center', marginTop: 8 }}>{i + 1} of {total}</div> : null}
      <Caption text={block.caption} photos={[block.photos[i]]} P={P} />
    </div>
  )
}

const arrow = (side) => ({ position: 'absolute', top: '50%', marginTop: -22, [side]: 6, width: 44, height: 44, borderRadius: 22, border: 0, background: 'rgba(8,18,31,0.55)', color: '#fff', fontSize: 24, lineHeight: 1 })

export function BlocksView({ page, issue, accent, isDark }) {
  const bd = page.backdrop
  const over = bd ? backdropTone(bd.tone, isDark) : undefined
  const P = weeklyPalette(isDark, { tone: page.tone, accent, over })
  const pad = 22
  const bleed = page.layout === 'bleed' && page.blocks[0] && page.blocks[0].type === 'photo'
  const veil = bd ? (over === 'light' ? `rgba(247,242,234,${veilAlpha(bd.fade)})` : rgba(overlayStyle(bd.tint, 100, accent).base, veilAlpha(bd.fade))) : null
  return (
    <div style={{ position: 'relative', width: '100%', height: '100%', background: bd ? '#08121F' : P.bg, overflow: 'hidden' }}>
      {bd ? <><Collage layout={bd.layout} photos={bd.photos} accent={accent} /><div style={{ position: 'absolute', inset: 0, background: veil }} /></> : null}
      <div style={{ position: 'absolute', inset: 0, overflowY: 'auto', padding: `${bleed ? 0 : 28}px ${pad}px 32px`, display: 'flex', flexDirection: 'column', gap: 18, justifyContent: page.layout === 'centred' ? 'center' : 'flex-start' }}>
        {page.blocks.length === 0 ? <div style={{ fontFamily: sans, fontSize: 14, color: P.mute, textAlign: 'center' }}>No blocks yet. Add one on the left.</div> : null}
        {page.blocks.map((b, i) => <Block key={b.id || i} block={b} P={P} accent={accent} pad={pad} bleedFirst={bleed && i === 0} />)}
      </div>
    </div>
  )
}

// ── Standard and Wrapped pages (simplified) ─────────────────────────────────

function linesOf(v) { return v && Array.isArray(v.lines) ? v.lines.filter(Boolean) : [] }

export function StandardView({ page, content, isDark, accent, entries }) {
  const P = weeklyPalette(isDark, { tone: 'paper', accent })
  const info = standardInfo(page.key)
  const c = cleanStandardContent(content || {})
  const ok = standardAvailable(page.key, c, true)
  const own = {
    'campus-events-1': linesOf(c.campus_events), 'campus-events-2': linesOf(c.campus_events).slice(Math.ceil(linesOf(c.campus_events).length / 2)),
    'off-campus': linesOf(c.campus_events), 'student-spotlight-grid': linesOf(c.student_spotlight),
    'coach-board': linesOf(c.coach_board), 'ubp-board-week-ahead': [...linesOf(c.ubp_board), ...linesOf(c.week_ahead)],
  }[page.key] || []
  const text = { 'campus-guide': c.campus_guide && [c.campus_guide.title, c.campus_guide.body], team: c.team && [c.team.name, c.team.role, c.team.intro], 'money-moves': c.money_moves && [c.money_moves.coachName, c.money_moves.tip], 'blueprint-feature': c.blueprint_feature && [c.blueprint_feature.kicker, c.blueprint_feature.title, c.blueprint_feature.body], 'founders-note': c.founders_note && [c.founders_note.body], 'student-spotlight-featured': c.student_spotlight && [c.student_spotlight.featuredName, c.student_spotlight.featuredTeaser] }[page.key]
  return (
    <div style={{ width: '100%', height: '100%', background: P.bg, overflowY: 'auto', padding: '28px 22px', boxSizing: 'border-box' }}>
      <div style={{ fontFamily: sans, fontWeight: 600, fontSize: 11, letterSpacing: '2.6px', color: P.mute }}>STANDARD PAGE</div>
      <div style={{ fontFamily: serif, fontSize: 28, lineHeight: '34px', color: P.ink, marginTop: 8 }}>{info ? info.label : 'Standard page'}</div>
      <div style={{ fontFamily: sans, fontSize: 14, lineHeight: '21px', color: P.mute, marginTop: 8 }}>{info ? info.note : ''}</div>
      {page.key === 'contents' && entries ? (
        <div style={{ marginTop: 18 }}>{entries.map((e, i) => <div key={i} style={{ display: 'flex', gap: 10, padding: '10px 0', borderTop: `1px solid ${P.rule}`, fontFamily: sans, fontSize: 15, color: P.ink }}><span style={{ color: P.mute, width: 24 }}>{String(i + 1).padStart(2, '0')}</span><span style={{ flex: 1 }}>{e.label}</span><span style={{ color: P.mute }}>{e.page + 1}</span></div>)}</div>
      ) : null}
      {own.map((l, i) => <div key={i} style={{ fontFamily: sans, fontSize: 14, lineHeight: '21px', color: P.ink, padding: '8px 0', borderTop: `1px solid ${P.rule}` }}>{l}</div>)}
      {text ? text.filter(Boolean).map((t, i) => <div key={i} style={{ fontFamily: sans, fontSize: 14, lineHeight: '21px', color: P.ink, marginTop: 8 }}>{t}</div>) : null}
      <div style={{ marginTop: 18, borderRadius: 14, background: P.calloutInfo, border: `1px solid ${P.rule}`, padding: '10px 14px', fontFamily: sans, fontSize: 12.5, lineHeight: '18px', color: P.ink }}>
        {ok ? 'The app draws this page with live data. This is a simple stand in.' : 'Nothing to show for this page yet, so the app leaves it out.'}
      </div>
    </div>
  )
}

export function WrappedView({ page, isDark, accent }) {
  const P = weeklyPalette(isDark, { tone: 'navy', accent })
  const w = page.w || {}
  return (
    <div style={{ width: '100%', height: '100%', background: P.bg, overflowY: 'auto', padding: '28px 22px', boxSizing: 'border-box' }}>
      <div style={{ fontFamily: sans, fontWeight: 600, fontSize: 11, letterSpacing: '2.6px', color: P.mute }}>{String(w.kicker || page.wkind || 'WRAPPED').toUpperCase()}</div>
      {w.heading ? <div style={{ fontFamily: serif, fontSize: 28, lineHeight: '34px', color: P.ink, marginTop: 8 }}>{w.heading}</div> : null}
      {w.stat ? <div style={{ fontFamily: serif, fontSize: 64, color: P.ink, marginTop: 8 }}>{w.stat}</div> : null}
      {w.statLabel ? <div style={{ fontFamily: serif, fontSize: 18, color: P.ink }}>{w.statLabel}</div> : null}
      {w.body ? <div style={{ fontFamily: sans, fontSize: 15, lineHeight: '24px', color: P.ink, marginTop: 12 }}>{w.body}</div> : null}
      {Array.isArray(w.items) ? w.items.slice(0, 12).map((it, i) => <div key={i} style={{ fontFamily: sans, fontSize: 14, lineHeight: '20px', color: P.ink, padding: '8px 0', borderTop: `1px solid ${P.rule}` }}>{typeof it === 'string' ? it : [it.rank, it.date, it.title, it.heading, it.text, it.blurb].filter(Boolean).join('  ')}</div>) : null}
      <div style={{ marginTop: 18, borderRadius: 14, background: P.calloutInfo, border: `1px solid ${P.rule}`, padding: '10px 14px', fontFamily: sans, fontSize: 12.5, lineHeight: '18px', color: P.ink }}>The app draws this Wrapped page with its own artwork. This is a simple stand in.</div>
    </div>
  )
}

// ── The phone ───────────────────────────────────────────────────────────────

// page is a cleaned layout page ({ kind: 'cover' | 'blocks' | 'standard' | 'wrapped', ... }).
export function PagePreview({ page, index, total, issue, accent, isDark, content, entries, scale = 0.72, label }) {
  let inner = null
  if (!page) inner = <div style={{ padding: 24, fontFamily: sans, fontSize: 14, color: isDark ? '#C4BCA8' : '#5B6270' }}>Choose a page to see it here.</div>
  else if (page.kind === 'cover') inner = <CoverView page={page} index={index} total={total} issue={issue} accent={accent} />
  else if (page.kind === 'blocks') inner = <BlocksView page={page} issue={issue} accent={accent} isDark={isDark} />
  else if (page.kind === 'wrapped') inner = <WrappedView page={page} isDark={isDark} accent={accent} />
  else inner = <StandardView page={page} content={content} isDark={isDark} accent={accent} entries={entries} />
  return (
    <figure className="wk-phone" style={{ width: PHONE_W * scale + 14, margin: 0 }} aria-label={label || (isDark ? 'Dark mode preview' : 'Light mode preview')}>
      <div style={{ width: PHONE_W * scale, height: PHONE_H * scale, borderRadius: 26 * scale + 8, overflow: 'hidden', border: '7px solid #0B1620', background: '#000', boxSizing: 'content-box' }}>
        <div style={{ width: PHONE_W, height: PHONE_H, transform: `scale(${scale})`, transformOrigin: 'top left' }}>{inner}</div>
      </div>
      {label !== null ? <figcaption className="sub" style={{ textAlign: 'center', marginTop: 6 }}>{label || (isDark ? 'Dark mode' : 'Light mode')}</figcaption> : null}
    </figure>
  )
}
