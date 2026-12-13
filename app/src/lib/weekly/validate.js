// The checks the editor runs before an issue goes out. Pure, no app imports, so the website editor
// and the tests use exactly this code. It ports the rules from docs/release/weekly-issue-1/validate-issue.mjs
// (dashes, sources, word limits) and adds the new ones (alt text, credits, empty photo slots,
// placeholder text, polls, buttons).
//
// Each problem is { level: 'error' | 'warn', code, pageId, pageIndex, where, message }.
// Errors block Publish. Warnings are shown and never block.

import { normaliseLayout } from './layout.js'
import { blockTexts, blockWordCount, BLOCK_SPECS } from './blocks.js'
import { emptySlotCount, layoutById } from './collage.js'
import { fitTitle } from './cover.js'
import { hasDash, wordCount, isObj, arr } from './text.js'

// Left over from a template: "Your headline here", "Write the story here", "000".
const PLACEHOLDER = /\b(your|add|write|say|tell|explain)\b[^.!?\n]{0,60}\bhere\b|^0{2,}$/i

const LIMITS = { headline: 14, paragraph: 120, pageWords: 280, coverTitleLines: 3, coverTitleMin: 30 }
export const CHECK_LIMITS = LIMITS

function problem(level, code, page, index, where, message) {
  return { level, code, pageId: page ? page.id : '', pageIndex: index, where: where || '', message }
}

function pageName(page, index) {
  if (!page) return `Page ${index + 1}`
  const kind = page.kind === 'standard' ? (page.key || 'standard') : page.kind === 'wrapped' ? (page.wkind || 'wrapped') : page.kind
  return `Page ${index + 1} (${kind})`
}

// Every piece of reader facing text on a page, with a label.
function pageTexts(page) {
  const out = []
  if (page.kind === 'cover') {
    const c = page.cover
    ;[['Label', c.label], ['Title', c.title], ['Subtitle', c.subtitle], ['Series', c.series]].forEach(([k, t]) => { if (t) out.push([k, t]) })
    c.photos.forEach((p, i) => { if (p && p.alt) out.push([`Photo ${i + 1} alt text`, p.alt]) })
  } else if (page.kind === 'blocks') {
    if (page.title) out.push(['Page title', page.title])
    page.blocks.forEach((b, i) => blockTexts(b).forEach(t => out.push([`Block ${i + 1} ${t.key}`, t.text])))
  } else if (page.kind === 'wrapped' && page.w) {
    const w = page.w
    ;['kicker', 'heading', 'body', 'stat', 'statLabel', 'gaeilge', 'source'].forEach(k => { if (typeof w[k] === 'string' && w[k]) out.push([k, w[k]]) })
    arr(w.bullets).forEach(t => { if (typeof t === 'string') out.push(['bullet', t]) })
    arr(w.items).forEach(it => {
      if (typeof it === 'string') { out.push(['item', it]); return }
      if (!isObj(it)) return
      ;['kicker', 'heading', 'body', 'date', 'text', 'title', 'blurb', 'line', 'question', 'note'].forEach(k => { if (typeof it[k] === 'string' && it[k]) out.push([`item ${k}`, it[k]]) })
    })
  }
  return out
}

function photosOf(page) {
  const out = []
  if (page.kind === 'cover') page.cover.photos.forEach((p, i) => { if (p) out.push([`Cover photo ${i + 1}`, p]) })
  if (page.kind === 'blocks') {
    if (page.backdrop) page.backdrop.photos.forEach((p, i) => { if (p) out.push([`Backdrop photo ${i + 1}`, p]) })
    page.blocks.forEach((b, i) => {
      if (b.photo) out.push([`Block ${i + 1} photo`, b.photo])
      arr(b.photos).forEach((p, j) => { if (p) out.push([`Block ${i + 1} photo ${j + 1}`, p]) })
    })
  }
  return out
}

// Check a layout. raw can be the saved JSON or an already cleaned layout. content is the issue's
// content rows (for the standard pages). Returns a list of problems, errors first.
export function validateLayout(raw, { content } = {}) {
  const out = []
  const layout = normaliseLayout(raw, { keepEmpty: true })
  if (!layout || layout.pages.length === 0) {
    out.push(problem('error', 'no-pages', null, -1, '', 'This issue has no pages yet. Add a cover to begin.'))
    return out
  }

  const covers = layout.pages.filter(p => p.kind === 'cover')
  if (covers.length === 0) out.push(problem('warn', 'no-cover', null, -1, '', 'There is no cover page. Readers see the classic cover instead.'))
  if (layout.pages.length > 3 && !layout.pages.some(p => p.kind === 'standard' && p.key === 'contents')) {
    out.push(problem('warn', 'no-contents', null, -1, '', 'There is no contents page, so readers cannot jump around the issue.'))
  }

  layout.pages.forEach((page, i) => {
    const name = pageName(page, i)

    // Texts: dashes and left over placeholder text.
    pageTexts(page).forEach(([k, t]) => {
      if (hasDash(t)) out.push(problem('error', 'dash', page, i, `${name}, ${k}`, `${name}: ${k} has a dash. Use a full stop, comma or "to" instead.`))
      if (PLACEHOLDER.test(String(t).trim())) out.push(problem('error', 'placeholder', page, i, `${name}, ${k}`, `${name}: ${k} still has template text ("${String(t).slice(0, 40)}"). Replace it.`))
    })

    // Photos: alt text and credit.
    photosOf(page).forEach(([where, p]) => {
      if (!p.alt) out.push(problem('warn', 'alt', page, i, where, `${name}: ${where} has no alt text. Describe it in a few words for readers who cannot see it.`))
      if (!p.credit) out.push(problem('warn', 'credit', page, i, where, `${name}: ${where} has no credit. Say who took it or where it is from.`))
    })

    if (page.kind === 'cover') {
      const c = page.cover
      if (!c.title) out.push(problem('error', 'cover-title', page, i, 'Title', `${name}: the cover has no title.`))
      else {
        const fit = fitTitle(c.title, { width: 300, maxLines: LIMITS.coverTitleLines, caps: c.caps })
        if (fit.fontSize < LIMITS.coverTitleMin) out.push(problem('warn', 'cover-title-long', page, i, 'Title', `${name}: the title is long, so it shrinks to fit three lines. Shorten it so it stays big.`))
      }
      const l = layoutById(c.layout)
      const empty = emptySlotCount(c.layout, c.photos)
      if (l && empty > 0) out.push(problem('warn', 'empty-slots', page, i, 'Collage', `${name}: ${empty} of ${l.slots.length} photo places are empty and will show a colour block. Add photos or pick a layout with fewer places.`))
    }

    if (page.kind === 'blocks') {
      if (page.blocks.length === 0) out.push(problem('error', 'empty-page', page, i, '', `${name}: this page has no blocks, so readers will not see it.`))
      let words = 0
      page.blocks.forEach((b, j) => {
        const spec = BLOCK_SPECS[b.type]
        const bn = `${name}, block ${j + 1} (${spec ? spec.label : b.type})`
        words += blockWordCount(b)
        const missing = spec ? spec.fields.filter(f => f.req && !hasContent(b[f.key])).map(f => f.label) : []
        if (missing.length) out.push(problem('error', 'block-empty', page, i, bn, `${bn} is missing: ${missing.join(', ')}. Readers will not see it.`))
        if (b.type === 'headline' && wordCount(b.text) > LIMITS.headline) out.push(problem('warn', 'headline-long', page, i, bn, `${bn} is ${wordCount(b.text)} words. Aim for ${LIMITS.headline} or fewer.`))
        if (b.type === 'paragraph' && wordCount(b.text) > LIMITS.paragraph) out.push(problem('warn', 'paragraph-long', page, i, bn, `${bn} is ${wordCount(b.text)} words. Split it into shorter paragraphs.`))
        if (b.type === 'button' && b.label && !b.route && !b.url) out.push(problem('error', 'button-nowhere', page, i, bn, `${bn} has nowhere to go. Add an app screen or a web address.`))
        if (b.type === 'poll' && arr(b.options).length < 2) out.push(problem('error', 'poll-options', page, i, bn, `${bn} needs at least two answers.`))
        if (b.type === 'countdown' && b.to && Date.parse(b.to) < Date.now() - 86400000) out.push(problem('warn', 'countdown-past', page, i, bn, `${bn} counts down to a time that has passed.`))
        if (b.type === 'sponsor' && !b.label) out.push(problem('error', 'sponsor-label', page, i, bn, `${bn} must say Partner or From UBP.`))
      })
      if (words > LIMITS.pageWords) out.push(problem('warn', 'page-long', page, i, name, `${name} has ${words} words. Pages read best under ${LIMITS.pageWords}. Split it in two.`))
    }

    if (page.kind === 'standard' && content && !isObj(content)) {
      out.push(problem('warn', 'content', page, i, name, `${name}: the issue content is not readable.`))
    }

    if (page.kind === 'wrapped' && page.w) wrappedChecks(page, i, name, out)
    if (page.kind === 'wrapped' && !page.w) out.push(problem('error', 'wrapped-bad', page, i, name, `${name}: the app would skip this page.`))
  })

  // Same id twice would break save and analytics.
  const seen = new Set()
  layout.pages.forEach((p, i) => { if (seen.has(p.id)) out.push(problem('error', 'dup-id', p, i, '', `${pageName(p, i)}: two pages share an id.`)); seen.add(p.id) })

  return out.sort((a, b) => (a.level === b.level ? 0 : a.level === 'error' ? -1 : 1))
}

function hasContent(v) {
  if (v === null || v === undefined) return false
  if (typeof v === 'string') return v.trim().length > 0
  if (Array.isArray(v)) return v.length > 0
  return true
}

// The rules from validate-issue.mjs for Wrapped pages.
function wrappedChecks(page, i, name, out) {
  const w = page.w
  const n = text => wordCount(text)
  if (w.kind === 'story') {
    const c = n(w.body)
    if (c < 40 || c > 70) out.push(problem('warn', 'story-words', page, i, name, `${name}: story body is ${c} words. Aim for 40 to 70.`))
    if (!w.source) out.push(problem('warn', 'source', page, i, name, `${name}: story has no source.`))
  }
  if (w.kind === 'top10') {
    if (arr(w.items).length !== 10) out.push(problem('warn', 'top10-count', page, i, name, `${name}: Top 10 has ${arr(w.items).length} items.`))
    arr(w.items).forEach((it, j) => { if (isObj(it) && n(it.blurb) > 15) out.push(problem('warn', 'blurb-long', page, i, name, `${name}: item ${j + 1} blurb is ${n(it.blurb)} words (max 15).`)) })
  }
  if (w.kind === 'recap') {
    const c = arr(w.items).length
    if (c < 6 || c > 9) out.push(problem('warn', 'recap-rows', page, i, name, `${name}: recap has ${c} rows. Aim for 6 to 9.`))
    arr(w.items).forEach((it, j) => { if (isObj(it) && n(it.text) > 14) out.push(problem('warn', 'recap-long', page, i, name, `${name}: row ${j + 1} is ${n(it.text)} words (max 14).`)) })
  }
  if (w.kind === 'section' && !w.heading) out.push(problem('warn', 'section-heading', page, i, name, `${name}: divider has no heading.`))
}

export function problemCounts(problems) {
  const list = arr(problems)
  return { errors: list.filter(p => p.level === 'error').length, warnings: list.filter(p => p.level === 'warn').length }
}
