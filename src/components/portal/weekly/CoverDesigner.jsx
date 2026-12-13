import { TextField, TextArea, SelectField, CheckField } from '../roster/fields'
import { PhotoField } from './Forms'
import { LAYOUTS, layoutById, DEFAULT_LAYOUT, overlayStyle, emptySlotCount } from '../../../../app/src/lib/weekly/collage.js'
import { COVER_LIMITS } from '../../../../app/src/lib/weekly/cover.js'
import { photoPlaces, setPhotoAt, swapPhotos } from './editorState'

// The cover designer: pick a collage layout from thumbnails, put a photo in each place, choose the
// focus point by clicking the photo, set how dark the cover is, and write the label, title and
// subtitle. The phone preview beside it redraws on every change.

export function LayoutThumb({ layout, selected, onPick }) {
  return (
    <button type="button" className={`wk-thumb${selected ? ' on' : ''}`} aria-pressed={selected} aria-label={`${layout.name}, ${layout.count} photos`} onClick={() => onPick(layout.id)}>
      <svg viewBox="0 0 100 100" preserveAspectRatio="none" width="54" height="86" aria-hidden="true" focusable="false">
        <rect x="0" y="0" width="100" height="100" fill="currentColor" opacity="0.14" />
        {(layout.decor || []).filter((d) => d.t === 'rect').map((d, i) => <rect key={`d${i}`} x={d.x} y={d.y} width={d.w} height={d.h} fill="currentColor" opacity="0.5" />)}
        {layout.slots.map((s, i) => (
          <rect key={i} x={s.x + 1} y={s.y + 1} width={Math.max(1, s.w - 2)} height={Math.max(1, s.h - 2)} fill="currentColor" opacity={s.frame ? 0.55 : 0.4}
            transform={s.r ? `rotate(${s.r} ${s.x + s.w / 2} ${s.y + s.h / 2})` : undefined} />
        ))}
      </svg>
      <span className="wk-thumb-n">{layout.count}</span>
    </button>
  )
}

export function LayoutPicker({ value, onPick }) {
  return (
    <div className="rs-field">
      <div className="rs-label">Collage layout</div>
      <div className="wk-thumbs" role="group" aria-label="Collage layout">
        {LAYOUTS.map((l) => <LayoutThumb key={l.id} layout={l} selected={l.id === value} onPick={onPick} />)}
      </div>
      <div className="rs-hint">The number is how many photos the layout holds. Changing layout keeps your photos in order.</div>
    </div>
  )
}

export default function CoverDesigner({ page, onChange, issueAccent }) {
  const layoutId = layoutById(page.layout) ? page.layout : DEFAULT_LAYOUT
  const def = layoutById(layoutId)
  const places = photoPlaces(layoutId, page.photos)
  const overlay = page.overlay && typeof page.overlay === 'object' ? page.overlay : { strength: 62, tint: 'navy' }
  const strength = Number.isFinite(Number(overlay.strength)) ? Number(overlay.strength) : 62
  const set = (patch) => onChange({ ...page, ...patch })
  const empty = emptySlotCount(layoutId, page.photos)
  const swatch = overlayStyle(overlay.tint === 'issue' ? 'issue' : 'navy', strength, issueAccent).color

  return (
    <div className="rs-form">
      <div className="rs-grid">
        <TextField label="Small label above the title" value={page.label || ''} maxLength={COVER_LIMITS.label} hint="For example THE WEEKLY BLUEPRINT. Shown spaced out, in a soft tint of the issue colour." onChange={(v) => set({ label: v })} />
        <TextField label="Series code, top right" value={page.series || ''} maxLength={COVER_LIMITS.series} hint="For example S01 / E01. Leave empty to use the issue's series, or the issue number." onChange={(v) => set({ series: v })} />
      </div>
      <TextArea label="Title" value={page.title || ''} rows={2} maxLength={COVER_LIMITS.title * 2} hint="One to three lines. The size shrinks to fit. Start a new line where you want a line break." onChange={(v) => set({ title: v })} />
      <TextField label="Subtitle (italic)" value={page.subtitle || ''} maxLength={COVER_LIMITS.subtitle} onChange={(v) => set({ subtitle: v })} />
      <div className="rs-grid">
        <SelectField label="Title sits" value={page.titleAt === 'bottom' ? 'bottom' : 'middle'} options={[{ value: 'middle', label: 'In the middle' }, { value: 'bottom', label: 'Low on the page' }]} onChange={(v) => set({ titleAt: v })} />
        <TextField label="Contents label" value={typeof page.toc === 'string' ? page.toc : ''} maxLength={40} hint="Shows in the contents page. Leave empty to leave the cover out of the contents." onChange={(v) => set({ toc: v || undefined })} />
      </div>
      <div className="wk-checks">
        <CheckField label="Capital letters" checked={page.caps !== false} onChange={(v) => set({ caps: v })} />
        <CheckField label="UBP mark top left" checked={page.mark !== false} onChange={(v) => set({ mark: v })} />
        <CheckField label="SWIPE hint bottom left" checked={page.swipe !== false} onChange={(v) => set({ swipe: v })} />
        <CheckField label="Page counter bottom right" checked={page.counter !== false} onChange={(v) => set({ counter: v })} />
      </div>

      <LayoutPicker value={layoutId} onPick={(id) => set({ layout: id })} />

      <div className="rs-field">
        <div className="rs-label">Darkening over the collage</div>
        <div className="wk-range">
          <input type="range" min="0" max="100" step="1" value={strength} aria-label="Darkening, 0 to 100" onChange={(e) => set({ overlay: { ...overlay, strength: Number(e.target.value) } })} />
          <span className="wk-range-n" aria-live="polite">{strength}</span>
          <span className="wk-swatch" style={{ background: swatch }} aria-hidden="true" />
        </div>
        <SelectField label="Darkening colour" value={overlay.tint === 'issue' ? 'issue' : 'navy'} options={[{ value: 'navy', label: 'Navy' }, { value: 'issue', label: 'Issue colour' }]} onChange={(v) => set({ overlay: { ...overlay, tint: v } })} />
      </div>

      <div className="rs-field">
        <div className="rs-label">Photos ({def.count} places{empty ? `, ${empty} empty` : ''})</div>
        {empty > 0 ? <div className="rs-hint">An empty place shows a colour block. Add a photo or pick a layout with fewer places.</div> : null}
        {places.map((p, i) => (
          <div className="rs-box" key={i} style={{ marginBottom: 8 }}>
            <PhotoField label={`Place ${i + 1}`} value={p} onChange={(v) => set({ photos: setPhotoAt(page.photos, i, v) })} compact />
            <div className="rs-actions">
              <button type="button" className="rs-x" disabled={i === 0} onClick={() => set({ photos: swapPhotos(page.photos, i - 1, i) })}>Swap with previous</button>
              <button type="button" className="rs-x" disabled={i === places.length - 1} onClick={() => set({ photos: swapPhotos(page.photos, i, i + 1) })}>Swap with next</button>
            </div>
          </div>
        ))}
      </div>
    </div>
  )
}
