// Built in issue templates, and the page presets the editor offers when adding a page.
//
// A template is a saved list of pages (kinds, blocks, placeholder text) the team can start an issue
// from and then edit. The same list is stored in the database table weekly_issue_templates
// (template_json), seeded by a migration generated from this file, so the editor works even before
// the migration is applied. Placeholder text always reads like "Your headline here" so the checks in
// the editor catch any that is left in before publishing. No dashes in any text.

import { STANDARD_PAGES } from './standard.js'
import { blockDefaults, cleanBlock } from './blocks.js'
import { cleanCover } from './cover.js'
import { newId, isObj, arr, cap } from './text.js'

const b = (type, extra) => ({ ...blockDefaults(type), ...(extra || {}) })
const std = (key, extra) => ({ kind: 'standard', key, ...(extra || {}) })
const blocksPage = (blocks, extra) => ({ kind: 'blocks', tone: 'paper', layout: 'stack', blocks, ...(extra || {}) })

function cover(extra) {
  return {
    kind: 'cover',
    label: 'Your label here',
    title: 'Your title here',
    subtitle: 'Your short line here',
    layout: 'mosaic-6',
    photos: [],
    overlay: { strength: 62, tint: 'navy' },
    ...(extra || {}),
  }
}

// Sample backdrop with no photos is switched off by the cleaner. The editor fills it when the team
// adds pictures, so templates mark where a backdrop belongs with this empty shell.
const backdrop = () => ({ layout: 'mosaic-6', photos: [], fade: 78, tone: 'dark' })

const photoBlock = (extra) => b('photo', { ratio: '4:3', ...(extra || {}) })

export const TEMPLATES = [
  {
    slug: 'weekly-standard',
    name: 'Weekly standard',
    description: 'The usual issue: a cover, the contents, then the standard pages in their usual order. Pages with nothing to show are left out by themselves.',
    accent: '#1E3A5F',
    pages: [
      cover({ label: 'THE WEEKLY BLUEPRINT', title: 'Your title here', subtitle: 'The structure behind your success.', toc: false }),
      ...STANDARD_PAGES.map(p => std(p.key)),
    ],
  },
  {
    slug: 'magazine-feature',
    name: 'Magazine feature',
    description: 'A cover, the contents, a feature story with a big photo, a pull quote, a number, a gallery, offer cards and a closing page.',
    accent: '#1E3A5F',
    pages: [
      cover({ label: 'THE FEATURE', title: 'Your feature title here', subtitle: 'Your short line here' }),
      std('contents'),
      blocksPage([
        photoBlock({ ratio: '3:2', bleed: true }),
        b('kicker', { text: 'Your section label here' }),
        b('headline', { text: 'Your headline here', size: 'l' }),
        b('byline', { name: 'Your name here', role: 'Role' }),
        b('paragraph', { text: 'Write the opening of your story here. Keep it to two or three short sentences.' }),
        b('paragraph', { text: 'Write the next part here. Add **bold** to stress a word.' }),
      ], { toc: 'The feature', layout: 'bleed' }),
      blocksPage([
        b('spacer', { size: 'l' }),
        b('pullQuote', { text: 'Add the line you want readers to remember here.', by: 'Who said it' }),
        b('paragraph', { text: 'Write what came next here.' }),
      ], { layout: 'centred' }),
      blocksPage([
        b('bigStat', { value: '000', label: 'Say what the number is here' }),
        b('statRow', { stats: [{ value: '00', label: 'First' }, { value: '00', label: 'Second' }, { value: '00', label: 'Third' }] }),
        b('callout', { tone: 'tip', title: 'Good to know', text: 'Write the note for readers here.' }),
      ], { toc: 'By the numbers' }),
      blocksPage([
        b('headline', { text: 'Your gallery title here', size: 'm' }),
        b('gallery', { caption: 'Your caption here' }),
      ], { toc: 'Gallery' }),
      blocksPage([
        b('kicker', { text: 'Offers this week' }),
        b('offerCard', { partner: 'Partner name', deal: 'Your offer here', note: 'Add the small print here', buttonLabel: 'See the offer' }),
        b('offerCard', { partner: 'Partner name', deal: 'Your second offer here' }),
        b('fromUbp', {}),
      ], { toc: 'Offers' }),
      std('closing'),
    ],
  },
  {
    slug: 'episode',
    name: 'Episode',
    description: 'Like the founder carousel: a collage cover, text pages over a faded collage, and a closing page. Add the same photos to each page backdrop.',
    accent: '#1E3A5F',
    series: 'S01 / E01',
    pages: [
      cover({ label: 'EPISODE ONE', title: 'Your title here', subtitle: 'Your quote or short line here', series: 'S01 / E01', layout: 'mosaic-8', toc: false }),
      blocksPage([
        b('kicker', { text: 'Your section label here', align: 'centre' }),
        b('paragraph', { text: 'Write the quote you want to open with here.', style: 'italic', align: 'centre' }),
        b('paragraph', { text: 'Write the next few sentences here. Keep it short and plain.', style: 'serif', align: 'centre' }),
      ], { layout: 'centred', tone: 'navy', backdrop: backdrop() }),
      blocksPage([
        b('kicker', { text: 'Your second label here', align: 'centre' }),
        b('paragraph', { text: 'Write the second part of the story here.', style: 'serif', align: 'centre' }),
        b('pullQuote', { text: 'Add a line from the story here.', by: 'Who said it' }),
      ], { layout: 'centred', tone: 'navy', backdrop: backdrop() }),
      blocksPage([
        b('kicker', { text: 'Next episode', align: 'centre' }),
        b('headline', { text: 'Your next title here', size: 'l', align: 'centre' }),
        b('paragraph', { text: 'Say what comes next here.', style: 'italic', align: 'centre' }),
        b('button', { label: 'Your button here', route: '', url: '' }),
        b('fromUbp', {}),
      ], { layout: 'centred', tone: 'navy', backdrop: backdrop() }),
    ],
  },
  {
    slug: 'wrapped',
    name: 'Wrapped',
    description: 'A look back: a cover, the contents, section dividers, stories, a Top 10 and a recap. Uses the Wrapped page kinds.',
    accent: '#2E7D5B',
    pages: [
      cover({ label: 'LOOKING BACK', title: 'Your year here', subtitle: 'Your short line here', layout: 'grid-6', toc: false }),
      std('contents'),
      { kind: 'section', section: 'one', heading: 'Your section title here', kicker: 'Section one', body: 'Say what this section is about here.' },
      { kind: 'story', section: 'one', kicker: 'Your date here', heading: 'Your story headline here', body: 'Write forty to seventy words about the story here. Keep it plain and short.', source: 'Source name' },
      { kind: 'stat', section: 'one', stat: '000', statLabel: 'Say what the number is here', heading: 'Your number headline here' },
      { kind: 'quote', section: 'one', body: 'Add the quote here.', heading: 'Who said it' },
      { kind: 'top10', section: 'one', heading: 'Your top ten here', items: [{ rank: 1, title: 'First pick here', blurb: 'Why here' }, { rank: 2, title: 'Second pick here', blurb: 'Why here' }] },
      { kind: 'recap', section: 'one', heading: 'Your section in review here', kicker: 'At a glance', items: [{ date: 'Date', text: 'First thing here' }, { date: 'Date', text: 'Second thing here' }] },
      std('closing'),
    ],
    sections: [{ key: 'one', title: 'Section one', accent: '#2E7D5B' }],
  },
  {
    slug: 'campus-roundup',
    name: 'Campus roundup',
    description: 'What is on in your community this week: events, spotlights, a guide and a list of dates. Works for colleges, apprentices and workplaces.',
    accent: '#3F6FB5',
    pages: [
      cover({ label: 'CAMPUS CONNECT', title: 'Your roundup title here', subtitle: 'What is on this week', layout: 'hero-top-2' }),
      std('contents'),
      std('campus-events-1'), std('campus-events-2'), std('off-campus'),
      std('student-spotlight-grid'), std('student-spotlight-featured'), std('campus-guide'),
      blocksPage([
        b('kicker', { text: 'Dates for your diary' }),
        b('headline', { text: 'Your dates headline here', size: 'm' }),
        b('eventList', { items: [{ date: 'Date', place: 'Place', title: 'Your event here' }] }),
        b('button', { label: 'Open Campus Connect', route: 'CampusConnect', url: '' }),
      ], { toc: 'Dates for your diary' }),
      std('closing'),
    ],
  },
  {
    slug: 'money-moves-special',
    name: 'Money moves special',
    description: 'One money topic in depth: a big number, steps, a checklist and a link to the Budgeting tool.',
    accent: '#2E7D5B',
    pages: [
      cover({ label: 'MONEY MOVES', title: 'Your money topic here', subtitle: 'Your short line here', layout: 'split-v' }),
      blocksPage([
        b('kicker', { text: 'The big idea' }),
        b('headline', { text: 'Your money headline here', size: 'l' }),
        b('bigStat', { value: '000', label: 'Say what the number is here' }),
        b('paragraph', { text: 'Explain the idea in two or three short sentences here.' }),
      ], { toc: 'The big idea' }),
      std('money-moves'),
      blocksPage([
        b('steps', { title: 'Your steps title here', items: [{ title: 'First step here', text: 'Say what to do' }, { title: 'Second step here', text: 'Say what to do' }, { title: 'Third step here', text: 'Say what to do' }] }),
        b('callout', { tone: 'warn', title: 'Watch out', text: 'Write the warning here.' }),
      ], { toc: 'Do it in three steps' }),
      blocksPage([
        b('checklist', { title: 'Your checklist title here', items: ['First thing to do', 'Second thing to do', 'Third thing to do'] }),
        b('button', { label: 'Open the Budgeting tool', route: 'Budgeting', url: '' }),
        b('fromUbp', {}),
      ], { toc: 'Your checklist' }),
      std('closing'),
    ],
  },
  {
    slug: 'partner-spotlight',
    name: 'Partner spotlight',
    description: 'One partner in focus: a card from the Partners list, an offer, a gallery and a partner slot labelled Partner.',
    accent: '#8A5A9E',
    pages: [
      cover({ label: 'PARTNER SPOTLIGHT', title: 'Your partner name here', subtitle: 'Your short line here', layout: 'hero' }),
      blocksPage([
        b('kicker', { text: 'Meet the partner' }),
        b('headline', { text: 'Your partner headline here', size: 'l' }),
        b('partnerCard', { slug: '', note: 'Your extra line here' }),
        b('paragraph', { text: 'Tell the partner story in two or three short sentences here.' }),
        b('offerCard', { partner: 'Partner name', deal: 'Your offer here', buttonLabel: 'See the offer' }),
      ], { toc: 'Partner spotlight' }),
      blocksPage([
        b('gallery', { caption: 'Your caption here' }),
        b('sponsor', { label: 'Partner', name: 'Partner name', text: 'Say what they offer here.', buttonLabel: 'Find out more' }),
      ]),
      std('closing'),
    ],
  },
  {
    slug: 'coach-spotlight',
    name: 'Coach spotlight',
    description: 'One coach in focus: a card from the Coaches list, a quote, steps from their advice and a poll.',
    accent: '#5B4B8A',
    pages: [
      cover({ label: 'COACH SPOTLIGHT', title: 'Your coach name here', subtitle: 'Your short line here', layout: 'hero-left-2' }),
      blocksPage([
        b('kicker', { text: 'Meet the coach' }),
        b('headline', { text: 'Your coach headline here', size: 'l' }),
        b('coachCard', { slug: '', note: 'Your extra line here' }),
        b('pullQuote', { text: 'Add the coach quote here.', by: 'Coach name' }),
      ], { toc: 'Coach spotlight' }),
      blocksPage([
        b('steps', { title: 'Their advice, in steps', items: [{ title: 'First tip here', text: '' }, { title: 'Second tip here', text: '' }, { title: 'Third tip here', text: '' }] }),
        b('poll', { question: 'Your poll question here', options: ['Answer one', 'Answer two', 'Answer three'] }),
      ]),
      std('closing'),
    ],
  },
  {
    slug: 'q-and-a',
    name: 'Q and A',
    description: 'Questions and answers with one person: a cover, question pages and a closing poll.',
    accent: '#C96A42',
    pages: [
      cover({ label: 'Q AND A', title: 'Your guest name here', subtitle: 'Your short line here', layout: 'split-h' }),
      blocksPage([
        b('kicker', { text: 'Question one' }),
        b('subhead', { text: 'Your first question here' }),
        b('paragraph', { text: 'Write the answer here.' }),
        b('divider', { style: 'dots' }),
        b('kicker', { text: 'Question two' }),
        b('subhead', { text: 'Your second question here' }),
        b('paragraph', { text: 'Write the answer here.' }),
      ], { toc: 'Questions' }),
      blocksPage([
        b('kicker', { text: 'Question three' }),
        b('subhead', { text: 'Your third question here' }),
        b('paragraph', { text: 'Write the answer here.' }),
        b('pullQuote', { text: 'Add the best line from the answers here.', by: 'Guest name' }),
        b('poll', { question: 'Your poll question here', options: ['Answer one', 'Answer two'] }),
      ]),
      std('closing'),
    ],
  },
  {
    slug: 'event-guide',
    name: 'Event guide',
    description: 'A guide to something coming up: a countdown, the events, a timeline of the day and a tip.',
    accent: '#D9596B',
    pages: [
      cover({ label: 'EVENT GUIDE', title: 'Your event name here', subtitle: 'Your date and place here', layout: 'polaroid-4' }),
      blocksPage([
        b('countdown', { to: '', label: 'Your countdown label here', doneText: 'It has started' }),
        b('headline', { text: 'Your guide headline here', size: 'm' }),
        b('eventList', { title: 'What is on', items: [{ date: 'Date', place: 'Place', title: 'Your event here' }] }),
        b('callout', { tone: 'tip', title: 'Good to know', text: 'Write the tip for readers here.' }),
      ], { toc: 'What is on' }),
      blocksPage([
        b('timeline', { title: 'The day, hour by hour', items: [{ date: 'Time', text: 'Your first entry here' }, { date: 'Time', text: 'Your second entry here' }] }),
        b('button', { label: 'Your button here', route: '', url: '' }),
        b('share', { label: 'Share this page' }),
      ]),
      std('closing'),
    ],
  },
  {
    slug: 'founder-letter',
    name: 'Letter from the founder',
    description: 'A personal letter: a quiet cover, one page of text and a sign off.',
    accent: '#1E3A5F',
    pages: [
      cover({ label: 'A LETTER FROM THE FOUNDER', title: 'Your letter title here', subtitle: 'Your short line here', layout: 'hero', overlay: { strength: 72, tint: 'navy' } }),
      blocksPage([
        b('kicker', { text: 'A letter from the founder' }),
        b('headline', { text: 'Your opening line here', size: 'm' }),
        b('paragraph', { text: 'Write the first part of your letter here, in your own voice.', style: 'serif' }),
        b('paragraph', { text: 'Write the second part here.', style: 'serif' }),
        b('paragraph', { text: 'Write the last lines and the thank you here.', style: 'serif' }),
        b('byline', { name: 'Your name here', role: 'Founder' }),
        b('fromUbp', {}),
      ], { toc: 'A letter from the founder' }),
      std('closing'),
    ],
  },
  {
    slug: 'blank',
    name: 'Blank issue',
    description: 'Just a cover and a closing page. Add everything yourself.',
    accent: '#1E3A5F',
    pages: [cover({}), std('closing')],
  },
]

export function templateBySlug(slug) {
  return TEMPLATES.find(t => t.slug === slug) || null
}

// The layout JSON for a new issue made from a template: every page gets its own id.
// The template can be a built in one above or a row from the table (template_json).
export function instantiateTemplate(template) {
  const t = isObj(template) ? template : {}
  const json = isObj(t.template_json) ? t.template_json : t
  const pages = arr(json.pages).filter(isObj).map(p => ({ ...JSON.parse(JSON.stringify(p)), id: newId('p') }))
  pages.forEach(p => { if (Array.isArray(p.blocks)) p.blocks = p.blocks.map(x => ({ ...x, id: newId('b') })) })
  return {
    version: 1,
    accent: typeof json.accent === 'string' ? json.accent : '#1E3A5F',
    series: cap(json.series, 24),
    sections: arr(json.sections).filter(isObj),
    pages,
  }
}

// Turn an issue layout into a template (template_json): ids removed, so the next issue gets new ones.
export function templateFromLayout(layout) {
  const l = isObj(layout) ? layout : {}
  const strip = p => {
    const { id: _id, ...rest } = p
    void _id
    if (Array.isArray(rest.blocks)) rest.blocks = rest.blocks.map(({ id: _b, ...x }) => { void _b; return x })
    return rest
  }
  return {
    version: 1,
    accent: typeof l.accent === 'string' ? l.accent : '#1E3A5F',
    series: cap(l.series, 24),
    sections: arr(l.sections).filter(isObj),
    pages: arr(l.pages).filter(isObj).map(strip),
  }
}

// ── Page presets ────────────────────────────────────────────────────────────
// What the editor offers under "Add a page". Each makes one page with its blocks in place.

export const PAGE_PRESETS = [
  { key: 'cover', label: 'Cover', group: 'Cover', make: () => cover({}) },
  { key: 'blank', label: 'Blank page of blocks', group: 'Blocks', make: () => blocksPage([b('headline', { text: 'Your headline here', size: 'l' }), b('paragraph', { text: 'Write your text here.' })]) },
  { key: 'feature', label: 'Feature story with a big photo', group: 'Blocks', make: () => blocksPage([photoBlock({ ratio: '3:2', bleed: true }), b('kicker', { text: 'Your section label here' }), b('headline', { text: 'Your headline here' }), b('paragraph', { text: 'Write the story here.' })], { layout: 'bleed' }) },
  { key: 'text-over-collage', label: 'Text over a faded collage', group: 'Blocks', make: () => blocksPage([b('kicker', { text: 'Your label here', align: 'centre' }), b('paragraph', { text: 'Write the text here.', style: 'italic', align: 'centre' })], { layout: 'centred', tone: 'navy', backdrop: backdrop() }) },
  { key: 'quote', label: 'Pull quote page', group: 'Blocks', make: () => blocksPage([b('pullQuote', { text: 'Add the quote here.', by: 'Who said it' })], { layout: 'centred' }) },
  { key: 'stat', label: 'Big number page', group: 'Blocks', make: () => blocksPage([b('bigStat', { value: '000', label: 'Say what the number is here' }), b('paragraph', { text: 'Add a sentence about it here.' })], { layout: 'centred' }) },
  { key: 'gallery', label: 'Gallery page', group: 'Blocks', make: () => blocksPage([b('headline', { text: 'Your title here', size: 'm' }), b('gallery', {})]) },
  { key: 'offers', label: 'Offers page', group: 'Blocks', make: () => blocksPage([b('kicker', { text: 'Offers' }), b('offerCard', { partner: 'Partner name', deal: 'Your offer here' }), b('fromUbp', {})]) },
  { key: 'qa', label: 'Question and answer page', group: 'Blocks', make: () => blocksPage([b('kicker', { text: 'Question' }), b('subhead', { text: 'Your question here' }), b('paragraph', { text: 'Write the answer here.' })]) },
  { key: 'events', label: 'Event list page', group: 'Blocks', make: () => blocksPage([b('headline', { text: 'Your title here', size: 'm' }), b('eventList', { items: [{ date: 'Date', place: 'Place', title: 'Your event here' }] })]) },
  { key: 'poll', label: 'Poll page', group: 'Blocks', make: () => blocksPage([b('headline', { text: 'Your question here', size: 'm' }), b('poll', { question: 'Your question here', options: ['Answer one', 'Answer two'] })], { layout: 'centred' }) },
  { key: 'letter', label: 'Letter from the founder', group: 'Blocks', make: () => blocksPage([b('kicker', { text: 'A letter from the founder' }), b('paragraph', { text: 'Write your letter here.', style: 'serif' }), b('byline', { name: 'Your name here', role: 'Founder' })]) },
  { key: 'partner', label: 'Partner page', group: 'Blocks', make: () => blocksPage([b('sponsor', { label: 'Partner', name: 'Partner name', text: 'Say what they offer here.' })]) },
]

// Check a template is made only of things the cleaners accept. Used by the tests.
export function templateProblems(template) {
  const out = []
  const layout = instantiateTemplate(template)
  layout.pages.forEach((p, i) => {
    if (p.kind === 'blocks') {
      arr(p.blocks).forEach((blk, j) => { if (!cleanBlock(blk, { keepEmpty: true })) out.push(`page ${i + 1} block ${j + 1}: not a known block`) })
    }
    if (p.kind === 'cover') {
      const c = cleanCover(p)
      if (!c.layout) out.push(`page ${i + 1}: no cover layout`)
    }
  })
  return out
}
