import { supabase } from './supabase'

// Data for the coach toolkit, bookings, partner codes and door scan.
// The tables and functions behind these arrive with migrations
// 20261220000100 and 20261220000200. Until those are applied, every call
// here returns `missing: true` instead of throwing, so screens can show a
// calm "switching on soon" note and nothing crashes.

export function isMissingDb(error) {
  if (!error) return false
  const code = String(error.code || '')
  const msg = String(error.message || '').toLowerCase()
  return code === '42P01' || code === '42883' || code === 'PGRST202' || code === 'PGRST205'
    || msg.includes('could not find the') || msg.includes('does not exist') || msg.includes('schema cache')
}

async function run(fn, fallback = []) {
  try {
    const { data, error } = await fn()
    if (error) return { data: fallback, error, missing: isMissingDb(error) }
    return { data: data ?? fallback, error: null, missing: false }
  } catch (error) {
    return { data: fallback, error, missing: false }
  }
}

// Friendly text for an error coming back from one of the functions.
export function friendly(error, fallback = 'That did not work. Try again.') {
  const m = String(error?.message || '')
  if (!m) return fallback
  if (isMissingDb(error)) return 'This is switching on soon.'
  if (/no longer free/i.test(m)) return 'Someone just took that time. Pick another.'
  if (/pro only/i.test(m)) return 'Booking is part of Pro.'
  if (/already used/i.test(m)) return 'You have already used this offer.'
  if (/ended/i.test(m)) return 'This offer has ended.'
  if (/fully claimed/i.test(m)) return 'This offer is fully claimed.'
  if (/not your/i.test(m)) return 'That is not yours to change.'
  if (m.length < 120 && !/violates|constraint|duplicate|syntax/i.test(m)) return m
  return fallback
}

// ── Packages ────────────────────────────────────────────────────────────────
export const listPackages = (coachId, { all = false } = {}) => run(() => {
  let q = supabase.from('coach_packages').select('*').eq('coach_id', coachId).order('sort').order('created_at')
  if (!all) q = q.eq('active', true)
  return q
})
export const savePackage = (coachId, p) => run(() => {
  const row = {
    coach_id: coachId,
    title: p.title.trim(),
    blurb: p.blurb?.trim() || null,
    sessions: Number(p.sessions) || 1,
    session_minutes: Number(p.session_minutes) || 30,
    price_cents: Math.round((Number(p.price_eur) || 0) * 100),
    valid_days: p.valid_days ? Number(p.valid_days) : null,
    includes: (p.includes || []).filter(Boolean),
    perks: (p.perks || []).filter(Boolean),
    active: p.active !== false,
  }
  return p.id
    ? supabase.from('coach_packages').update(row).eq('id', p.id).select().single()
    : supabase.from('coach_packages').insert(row).select().single()
}, null)
export const setPackageActive = (id, active) => run(() => supabase.from('coach_packages').update({ active }).eq('id', id), null)
export const deletePackage = id => run(() => supabase.from('coach_packages').delete().eq('id', id), null)

// ── Exercise library ────────────────────────────────────────────────────────
export const listExercises = coachId => run(() =>
  supabase.from('coach_exercises').select('*').eq('coach_id', coachId).order('created_at', { ascending: false }))
export const saveExercise = (coachId, e) => run(() => {
  const row = {
    coach_id: coachId, title: e.title.trim(), how_to: e.how_to?.trim() || null,
    category: e.category?.trim() || null, minutes: e.minutes ? Number(e.minutes) : null,
    video_url: e.video_url?.trim() || null,
  }
  return e.id
    ? supabase.from('coach_exercises').update(row).eq('id', e.id).select().single()
    : supabase.from('coach_exercises').insert(row).select().single()
}, null)
export const deleteExercise = id => run(() => supabase.from('coach_exercises').delete().eq('id', id), null)

// ── Clients ─────────────────────────────────────────────────────────────────
export const getMyClients = () => run(() => supabase.rpc('get_my_coach_clients'))

// ── Programmes ──────────────────────────────────────────────────────────────
export const listCoachProgrammes = coachId => run(() =>
  supabase.from('coach_programmes').select('*, coach_programme_items(id, done_at)').eq('coach_id', coachId).order('created_at', { ascending: false }))
export const listMyProgrammes = userId => run(() =>
  supabase.from('coach_programmes').select('*, coach_programme_items(*)').eq('client_id', userId).in('status', ['active', 'paused']).order('created_at', { ascending: false }))
export const getProgramme = id => run(() =>
  supabase.from('coach_programmes').select('*, coach_programme_items(*)').eq('id', id).single(), null)
export async function createProgramme({ coachId, clientId, title, note, items }) {
  const made = await run(() => supabase.from('coach_programmes').insert({
    coach_id: coachId, client_id: clientId, title: title.trim(), note: note?.trim() || null,
  }).select().single(), null)
  if (made.error || !made.data) return made
  const rows = (items || []).map((it, i) => ({
    programme_id: made.data.id, position: i, day_label: it.day_label || null, title: it.title,
    how_to: it.how_to || null, minutes: it.minutes || null, video_url: it.video_url || null,
  }))
  if (rows.length) {
    const ins = await run(() => supabase.from('coach_programme_items').insert(rows), null)
    if (ins.error) return ins
  }
  return made
}
export const setProgrammeStatus = (id, status) => run(() => supabase.from('coach_programmes').update({ status }).eq('id', id), null)
export const completeItem = (id, done) => run(() => supabase.rpc('complete_programme_item', { _item: id, _done: done }), null)

// ── Check-ins ───────────────────────────────────────────────────────────────
export const sendCheckin = ({ coachId, clientId, prompt, cadence = 'once', programmeId = null, dueAt = null }) => run(() =>
  supabase.from('coach_checkins').insert({
    coach_id: coachId, client_id: clientId, prompt: prompt.trim(), cadence,
    programme_id: programmeId, due_at: dueAt || new Date().toISOString(),
  }).select().single(), null)
export const listCoachCheckins = coachId => run(() =>
  supabase.from('coach_checkins').select('*').eq('coach_id', coachId).in('status', ['open', 'answered']).order('due_at', { ascending: false }).limit(60))
export const listMyCheckins = userId => run(() =>
  supabase.from('coach_checkins').select('*').eq('client_id', userId).order('due_at', { ascending: false }).limit(40))
export const answerCheckin = (id, mood, answer) => run(() =>
  supabase.rpc('answer_checkin', { _id: id, _mood: mood, _answer: answer }), null)
export const replyCheckin = (id, reply) => run(() =>
  supabase.rpc('reply_checkin', { _id: id, _reply: reply }), null)

// ── Availability, slots, bookings ───────────────────────────────────────────
export const listAvailability = coachId => run(() =>
  supabase.from('coach_availability').select('*').eq('coach_id', coachId).order('weekday').order('start_time'))
export async function replaceAvailability(coachId, windows) {
  const del = await run(() => supabase.from('coach_availability').delete().eq('coach_id', coachId), null)
  if (del.error) return del
  if (!windows.length) return del
  return run(() => supabase.from('coach_availability').insert(windows.map(w => ({
    coach_id: coachId, weekday: w.weekday, start_time: w.start_time, end_time: w.end_time,
    slot_minutes: w.slot_minutes || 30, call_kind: w.call_kind || 'video', meeting_link: w.meeting_link || null,
  }))), null)
}
export const listTimeOff = coachId => run(() =>
  supabase.from('coach_time_off').select('*').eq('coach_id', coachId).gte('day', new Date().toISOString().slice(0, 10)).order('day'))
export const addTimeOff = (coachId, day, note) => run(() => supabase.from('coach_time_off').insert({ coach_id: coachId, day, note: note || null }), null)
export const removeTimeOff = id => run(() => supabase.from('coach_time_off').delete().eq('id', id), null)

export const getSlots = (coachSlug, from, to) => run(() =>
  supabase.rpc('get_coach_slots', { _coach_slug: coachSlug, _from: from, _to: to }))
export const bookSlot = ({ coachSlug, startsAt, packageId = null, message = null }) => run(() =>
  supabase.rpc('book_coach_slot', { _coach_slug: coachSlug, _starts_at: startsAt, _package_id: packageId, _message: message }), null)

export const listCoachBookings = coachSlug => run(() =>
  supabase.from('coach_bookings').select('*').eq('coach_slug', coachSlug).in('status', ['requested', 'confirmed', 'pending_payment'])
    .order('starts_at', { ascending: true, nullsFirst: false }).limit(60))
export const answerBooking = (id, accept, link) => run(() =>
  supabase.rpc('coach_answer_booking', { _booking: id, _accept: accept, _meeting_link: link || null }), null)
export const listMyBookings = userId => run(() =>
  supabase.from('coach_bookings').select('*').eq('user_id', userId).neq('status', 'declined')
    .order('starts_at', { ascending: true, nullsFirst: false }).limit(40))
export const cancelMyBooking = id => run(() => supabase.from('coach_bookings').update({ status: 'cancelled' }).eq('id', id), null)

// ── Partner offer codes ─────────────────────────────────────────────────────
export const createOfferCode = o => run(() => supabase.rpc('partner_create_offer_code', {
  _partner: o.partnerId, _label: o.label, _kind: o.kind, _value: o.value || 0,
  _ends_on: o.endsOn || null, _max_uses: o.maxUses || null, _pro_only: o.proOnly !== false,
}), null)
export const getOfferStats = partnerId => run(() => supabase.rpc('get_partner_code_stats', { _partner: partnerId }))
export const setOfferActive = (id, active) => run(() => supabase.rpc('partner_set_offer_active', { _id: id, _active: active }), null)
export const listLiveOffers = partnerId => run(() =>
  supabase.from('partner_offer_codes').select('id, label, kind, value, ends_on, pro_only, per_member').eq('partner_id', partnerId).eq('active', true).order('created_at', { ascending: false }))
export const claimOffer = codeId => run(() => supabase.rpc('claim_partner_offer', { _code_id: codeId }), null)
export const redeemPass = token => run(() => supabase.rpc('partner_redeem_pass', { _token: token }), null)

// ── Door scan ───────────────────────────────────────────────────────────────
export const checkInTicket = code => run(() => supabase.rpc('priority_check_in', { _code: code }), null)
export const amDoorStaff = () => run(() => supabase.rpc('am_i_door_staff'), false)

// Words for an offer, e.g. "10% off" or "5 euro off" or "Free".
export function offerWords(o) {
  if (!o) return ''
  if (o.kind === 'percent') return `${o.value}% off`
  if (o.kind === 'amount') return `${o.value} euro off`
  return 'Free'
}
