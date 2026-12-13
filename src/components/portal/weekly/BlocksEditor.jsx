import { useState } from 'react'
import { TextField, SelectField, CheckField } from '../roster/fields'
import { PhotoField, SpecField } from './Forms'
import { LayoutPicker } from './CoverDesigner'
import { BLOCK_SPECS, BLOCK_GROUPS, PAGE_TONES, PAGE_LAYOUTS, PAGE_LAYOUT_LABELS, MAX_BLOCKS } from '../../../../app/src/lib/weekly/blocks.js'
import { layoutById, DEFAULT_LAYOUT } from '../../../../app/src/lib/weekly/collage.js'
import { addBlock, removeBlock, moveBlock, duplicateBlock, updateBlock, photoPlaces, setPhotoAt } from './editorState'

// Edits a page of blocks: page settings (tone, layout, faded collage behind the text), then the
// block list. Each block's form is built from BLOCK_SPECS, so every block type is covered.

const TONE_LABELS = { paper: 'Paper (light, or navy in dark mode)', navy: 'Navy, always', issue: 'The issue colour' }

function blockSummary(block) {
  const b = block
  const t = b.text || b.question || b.value || b.label || b.name || b.title || b.deal || b.partner || b.slug || (b.photo && b.photo.alt) || ''
  return String(t).replace(/\s+/g, ' ').slice(0, 56)
}

function BackdropEditor({ page, onChange }) {
  const bd = page.backdrop && typeof page.backdrop === 'object' ? page.backdrop : null
  const on = !!bd
  const set = (patch) => onChange({ ...page, backdrop: { layout: DEFAULT_LAYOUT, photos: [], fade: 78, tone: 'dark', tint: 'navy', ...(bd || {}), ...patch } })
  if (!on) {
    return (
      <div className="rs-field">
        <CheckField label="Faded collage behind the text" checked={false} hint="A photo collage fades back behind the page, like the second page of the founder's carousel." onChange={() => set({})} />
      </div>
    )
  }
  const layoutId = layoutById(bd.layout) ? bd.layout : DEFAULT_LAYOUT
  const places = photoPlaces(layoutId, bd.photos)
  return (
    <div className="rs-box" style={{ marginBottom: 12 }}>
      <CheckField label="Faded collage behind the text" checked onChange={() => { const { backdrop: _b, ...rest } = page; void _b; onChange(rest) }} />
      <LayoutPicker value={layoutId} onPick={(id) => set({ layout: id })} />
      <div className="rs-field">
        <div className="rs-label">How faded (0 to 100)</div>
        <div className="wk-range">
          <input type="range" min="0" max="100" value={Number.isFinite(Number(bd.fade)) ? Number(bd.fade) : 78} aria-label="Fade, 0 to 100" onChange={(e) => set({ fade: Number(e.target.value) })} />
          <span className="wk-range-n">{Number.isFinite(Number(bd.fade)) ? Number(bd.fade) : 78}</span>
        </div>
      </div>
      <SelectField label="Text colour" value={bd.tone === 'light' ? 'light' : 'dark'} options={[{ value: 'dark', label: 'Cream text on a dark fade' }, { value: 'light', label: 'Navy text on a light fade' }]} onChange={(v) => set({ tone: v })} />
      {places.map((p, i) => <PhotoField key={i} label={`Place ${i + 1}`} value={p} compact onChange={(v) => set({ photos: setPhotoAt(bd.photos, i, v) })} />)}
      <div className="rs-hint">The faded collage only shows once it has at least one photo.</div>
    </div>
  )
}

function BlockCard({ block, index, count, open, onToggle, onChange, onMove, onDuplicate, onRemove }) {
  const spec = BLOCK_SPECS[block.type]
  if (!spec) return null
  return (
    <div className={`wk-block${open ? ' open' : ''}`}>
      <div className="wk-block-head">
        <button type="button" className="wk-block-main" aria-expanded={open} onClick={onToggle}>
          <span className="wk-block-n">{index + 1}</span>
          <span className="wk-block-t"><b>{spec.label}</b><span className="sub">{blockSummary(block)}</span></span>
        </button>
        <div className="rs-side">
          <button type="button" className="rs-x" aria-label={`Move block ${index + 1} up`} disabled={index === 0} onClick={() => onMove(index - 1)}>Up</button>
          <button type="button" className="rs-x" aria-label={`Move block ${index + 1} down`} disabled={index === count - 1} onClick={() => onMove(index + 1)}>Down</button>
          <button type="button" className="rs-x" onClick={onDuplicate}>Copy</button>
          <button type="button" className="rs-x" onClick={onRemove}>Delete</button>
        </div>
      </div>
      {open ? (
        <div className="wk-block-body">
          {spec.fields.map((fl) => <SpecField key={fl.key} spec={fl} value={block[fl.key]} onChange={(v) => onChange({ [fl.key]: v })} />)}
        </div>
      ) : null}
    </div>
  )
}

export default function BlocksEditor({ page, onChange }) {
  const [open, setOpen] = useState(0)
  const [adding, setAdding] = useState(false)
  const blocks = Array.isArray(page.blocks) ? page.blocks : []

  return (
    <div className="rs-form">
      <div className="rs-grid">
        <TextField label="Page title (for your list)" value={page.title || ''} maxLength={80} hint="Only you see this, in the page list." onChange={(v) => onChange({ ...page, title: v })} />
        <TextField label="Contents label" value={typeof page.toc === 'string' ? page.toc : ''} maxLength={40} hint="Shows in the contents page. Leave empty to leave this page out of it." onChange={(v) => onChange({ ...page, toc: v || undefined })} />
      </div>
      <div className="rs-grid">
        <SelectField label="Page colour" value={PAGE_TONES.includes(page.tone) ? page.tone : 'paper'} options={PAGE_TONES.map((t) => ({ value: t, label: TONE_LABELS[t] }))} onChange={(v) => onChange({ ...page, tone: v })} />
        <SelectField label="Layout" value={PAGE_LAYOUTS.includes(page.layout) ? page.layout : 'stack'} options={PAGE_LAYOUTS.map((t) => ({ value: t, label: PAGE_LAYOUT_LABELS[t] }))} onChange={(v) => onChange({ ...page, layout: v })} />
      </div>
      <BackdropEditor page={page} onChange={onChange} />

      <div className="rs-label" style={{ marginTop: 4 }}>Blocks ({blocks.length} of {MAX_BLOCKS})</div>
      {blocks.length === 0 ? <div className="rs-hint">No blocks yet. Add one below.</div> : null}
      {blocks.map((b, i) => (
        <BlockCard
          key={b.id || i}
          block={b}
          index={i}
          count={blocks.length}
          open={open === i}
          onToggle={() => setOpen(open === i ? -1 : i)}
          onChange={(patch) => onChange(updateBlock(page, i, patch))}
          onMove={(to) => { onChange(moveBlock(page, i, to)); setOpen(to) }}
          onDuplicate={() => { onChange(duplicateBlock(page, i)); setOpen(i + 1) }}
          onRemove={() => { if (window.confirm('Delete this block?')) { onChange(removeBlock(page, i)); setOpen(-1) } }}
        />
      ))}

      {adding ? (
        <div className="rs-box" role="group" aria-label="Add a block">
          {BLOCK_GROUPS.map((g) => (
            <div key={g.key}>
              <div className="rs-label" style={{ margin: '6px 0 4px' }}>{g.label}</div>
              <div className="wk-addgrid">
                {Object.entries(BLOCK_SPECS).filter(([, s]) => s.group === g.key).map(([type, s]) => (
                  <button type="button" key={type} className="rs-ghost" style={{ marginTop: 0 }} onClick={() => { onChange(addBlock(page, type)); setOpen(blocks.length); setAdding(false) }}>{s.label}</button>
                ))}
              </div>
            </div>
          ))}
          <button type="button" className="rs-x" onClick={() => setAdding(false)}>Cancel</button>
        </div>
      ) : (
        <button type="button" className="rs-primary" disabled={blocks.length >= MAX_BLOCKS} onClick={() => setAdding(true)}>Add a block</button>
      )}
    </div>
  )
}
