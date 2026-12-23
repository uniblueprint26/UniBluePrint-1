// Database, storage and edge function calls for the roster tools (phone version).
// The rules for what goes in a row live in rosterLib.js. Always list columns: created_by is hidden.
import { supabase } from '../supabase'
import { invokeFunction } from '../invokeFunction'
import { readFileBody } from '../uploadBody'
export const PARTNER_COLUMNS = 'id,brand,initials,init_bg,filter_key,county,category,tagline,deal,status,verified,credentials,description,pricelist,how_to_start,has_contact,logo_url,hero_url,gallery_urls,sort_order,updated_at'
export const COACH_COLUMNS = 'id,slug,name,category,filter,availability,chips,hero_url,avatar_url,gallery_urls,tagline,location,from_price,services,bio,pricelist,verified,status,sort_order,updated_at'

const BUCKET = 'roster-media'
const MAX_BYTES = 6 * 1024 * 1024
const TYPES = { 'image/jpeg': 'jpg', 'image/png': 'png', 'image/webp': 'webp' }

function fail(error, fallback) {
  const msg = error && error.message ? error.message : fallback
  if (/duplicate key|unique/i.test(msg)) return new Error('That name or id is already used. Try a slightly different name.')
  if (/permission denied|not allowed|row-level security/i.test(msg)) return new Error('You do not have access to change this. Ask the founder.')
  return new Error(msg || fallback)
}

export async function loadPartnerRows() {
  const { data, error } = await supabase.from('roster_partners').select(PARTNER_COLUMNS).order('brand')
  if (error) throw fail(error, 'Could not load the partners.')
  return data || []
}

export async function loadCoachRows() {
  const { data, error } = await supabase.from('roster_coaches').select(COACH_COLUMNS).order('id')
  if (error) throw fail(error, 'Could not load the coaches.')
  return data || []
}

export async function loadLogins() {
  const { data, error } = await supabase.rpc('admin_roster_logins')
  if (error) throw fail(error, 'Could not load the logins.')
  return data || []
}

export async function savePartnerRow(id, row, isNew) {
  const payload = { id, ...row }
  const q = isNew
    ? supabase.from('roster_partners').insert(payload)
    : supabase.from('roster_partners').upsert(payload, { onConflict: 'id' })
  const { error } = await q
  if (error) throw fail(error, 'Could not save the partner.')
}

export async function setPartnerStatus(id, brand, status, exists) {
  const q = exists
    ? supabase.from('roster_partners').update({ status }).eq('id', id)
    : supabase.from('roster_partners').insert({ id, brand, status })
  const { error } = await q
  if (error) throw fail(error, 'Could not change the status.')
}

// Returns the id of the coach, new or existing.
export async function saveCoachRow(id, row, isNew) {
  if (isNew) {
    const { data, error } = await supabase.from('roster_coaches').insert(row).select('id').single()
    if (error) throw fail(error, 'Could not save the coach.')
    return data.id
  }
  const { error } = await supabase.from('roster_coaches').upsert({ id, ...row }, { onConflict: 'id' })
  if (error) throw fail(error, 'Could not save the coach.')
  return id
}

export async function setCoachStatus(id, name, slug, status, exists) {
  const q = exists
    ? supabase.from('roster_coaches').update({ status }).eq('id', id)
    : supabase.from('roster_coaches').insert({ id, name, slug, status })
  const { error } = await q
  if (error) throw fail(error, 'Could not change the status.')
}

export async function loadContact(slug) {
  const { data, error } = await supabase.rpc('admin_get_partner_contact', { _slug: slug })
  if (error) throw fail(error, 'Could not load the contact details.')
  const r = Array.isArray(data) ? data[0] : data
  return {
    email: (r && r.email) || '',
    phone: (r && r.phone) || '',
    instagram: (r && r.instagram_handle) || '',
    tiktok: (r && r.tiktok_handle) || '',
    website: (r && r.website_url) || '',
  }
}

export async function saveContact(slug, c) {
  const { error } = await supabase.rpc('admin_set_partner_contact', {
    _slug: slug,
    _email: c.email || null,
    _phone: c.phone || null,
    _instagram: c.instagram || null,
    _tiktok: c.tiktok || null,
    _website: c.website || null,
  })
  if (error) throw fail(error, 'Could not save the contact details.')
}


// Logins. The password in a result is for the caller to show once. Nothing here keeps it.
export function createLogin(target, { reset = false } = {}) {
  return invokeFunction('admin-create-login', { kind: target.kind, slug: target.slug, email: target.email, display_name: target.display_name, reset })
}

export function createLoginsBulk(targets) {
  return invokeFunction('admin-create-login', {
    bulk: targets.map((t) => ({ kind: t.kind, slug: t.slug, email: t.email, display_name: t.display_name })),
  })
}

// Uploads one picked picture ({ uri, mimeType }) to roster-media/<folder>/<random>.<ext> and returns its public link.
export async function uploadPicture(folder, asset) {
  const body = await readFileBody(asset.uri)
  const type = TYPES[asset.mimeType] ? asset.mimeType : TYPES[body.type] ? body.type : 'image/jpeg'
  const ext = TYPES[type]
  if (!ext) throw new Error('Use a JPG, PNG or WebP picture.')
  if (body.size > MAX_BYTES) throw new Error('That picture is over 6 MB. Make it smaller and try again.')
  const rand = `${Date.now().toString(36)}${Math.random().toString(36).slice(2, 8)}`
  const path = `${folder}/${rand}.${ext}`
  const { error } = await supabase.storage.from(BUCKET).upload(path, body.buffer, { contentType: type, cacheControl: '31536000', upsert: false })
  if (error) throw fail(error, 'Could not upload the picture.')
  const { data } = supabase.storage.from(BUCKET).getPublicUrl(path)
  return data.publicUrl
}
