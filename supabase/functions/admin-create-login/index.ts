// Creates a login (email and generated password) for a Lifestyle partner or an
// Elevation coach, from the Founder or Operations portal. Also resets a
// password, and creates every missing login in one go (bulk).
//
// Deploy: supabase functions deploy admin-create-login
//
// Required Edge Function secrets: none to add. SUPABASE_URL, SUPABASE_ANON_KEY
// and SUPABASE_SERVICE_ROLE_KEY are injected by Supabase.
//
// Needs migration 20261215000200_roster_admin_functions_storage.sql applied
// (roster_user_id_by_email). If that function is missing, the function falls
// back to scanning the user list.
//
// Who may call it: a signed in user whose user_roles include founder,
// operations, co_director or admin. Checked here with the service role
// client. Anyone else gets 403.
//
// Passwords: generated here with crypto.getRandomValues, returned in the
// response and nowhere else. Never logged, never stored, never put in an
// error message. The portal shows it once and the team saves it in the team
// password manager. A reset makes a new one.
//
// Safety: a team account is never linked to a partner or coach and never has
// its password changed here. An existing account that is not linked yet is
// linked and left alone (no password made). Only an account already linked to
// the partner or coach can be reset.
//
// Body (single):
//   { kind: 'partner' | 'coach', slug, email?, display_name?, reset?, allow_external_email? }
//   partner: slug is partners.partner_slug (for example 'energie').
//   coach: slug is 'coach-<id>' (coach_profiles.coach_slug) or the roster slug
//          of a coach added in the portal.
//   email defaults to <slug>@uniblueprint.ie. Only uniblueprint.ie is accepted
//   unless allow_external_email is true.
// Body (bulk): { bulk: [{ kind, slug, email?, display_name? }, ...] } up to 40.
//   Bulk never resets. An entry that already has a login comes back with
//   exists: true and no password.
//
// Result (single): { email, password, created } for a new login or a reset, or
//   { exists: true, email } when a login is already there and reset is false.
// Result (bulk): an array of { kind, slug, email, password?, created, exists?, error? }.

import { createClient } from 'https://esm.sh/@supabase/supabase-js@2'

const CORS_HEADERS = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
}

const TEAM_ROLES = ['founder', 'operations', 'co_director', 'admin']
const SLUG_RE = /^[a-z0-9][a-z0-9-]{0,59}$/
const EMAIL_RE = /^[^@\s]+@[^@\s]+\.[^@\s]+$/
const ALLOWED_DOMAIN = 'uniblueprint.ie'
const MAX_BULK = 40

function json(body: unknown, status = 200) {
  return new Response(JSON.stringify(body), {
    status,
    headers: { ...CORS_HEADERS, 'Content-Type': 'application/json', 'Cache-Control': 'no-store' },
  })
}

// ── Password ────────────────────────────────────────────────────────────────
// 18 characters. No look-alikes (I l 1 O o 0). At least one upper, lower,
// digit and symbol.
const UPPER = 'ABCDEFGHJKLMNPQRSTUVWXYZ'
const LOWER = 'abcdefghijkmnpqrstuvwxyz'
const DIGIT = '23456789'
const SYMBOL = '!@#$%&*?+='
const ALL = UPPER + LOWER + DIGIT + SYMBOL
const PASSWORD_LENGTH = 18

// Uniform random integer below max, without modulo bias.
function randomBelow(max: number): number {
  const limit = Math.floor(0x100000000 / max) * max
  const buf = new Uint32Array(1)
  while (true) {
    crypto.getRandomValues(buf)
    if (buf[0] < limit) return buf[0] % max
  }
}

function pick(set: string): string {
  return set[randomBelow(set.length)]
}

export function generatePassword(): string {
  const chars = [pick(UPPER), pick(LOWER), pick(DIGIT), pick(SYMBOL)]
  while (chars.length < PASSWORD_LENGTH) chars.push(pick(ALL))
  // Fisher-Yates shuffle so the guaranteed characters are not always first.
  for (let i = chars.length - 1; i > 0; i--) {
    const j = randomBelow(i + 1)
    ;[chars[i], chars[j]] = [chars[j], chars[i]]
  }
  return chars.join('')
}

// ── Types ───────────────────────────────────────────────────────────────────
type Kind = 'partner' | 'coach'

interface Item {
  kind: Kind
  slug: string
  email?: string
  display_name?: string
  reset?: boolean
  allow_external_email?: boolean
}

interface Outcome {
  kind: Kind
  slug: string
  email: string
  created: boolean
  exists?: boolean
  password?: string
}

// A problem the caller can fix. Message is safe to show.
class UserFacingError extends Error {
  status: number
  constructor(message: string, status = 400) {
    super(message)
    this.status = status
  }
}

// deno-lint-ignore no-explicit-any
type Admin = any

// ── Lookups and links ───────────────────────────────────────────────────────
// A team account (founder, operations, co_director, admin) is never linked to a partner or coach
// and never has its password changed here, so a team member cannot take over another team
// member's account by asking for a login on their email address.
async function isTeamAccount(admin: Admin, userId: string): Promise<boolean> {
  const { data, error } = await admin.from('user_roles').select('role').eq('user_id', userId).in('role', TEAM_ROLES)
  if (error) throw new UserFacingError('Could not check that account.', 500)
  return Array.isArray(data) && data.length > 0
}

async function findUserIdByEmail(admin: Admin, email: string): Promise<string | null> {
  const { data, error } = await admin.rpc('roster_user_id_by_email', { _email: email })
  if (!error) return typeof data === 'string' ? data : null
  // Function not applied yet: scan the user list (up to 10,000 accounts).
  for (let page = 1; page <= 10; page++) {
    const { data: list, error: listError } = await admin.auth.admin.listUsers({ page, perPage: 1000 })
    if (listError || !list?.users) return null
    const hit = list.users.find((u: { email?: string }) => (u.email || '').toLowerCase() === email.toLowerCase())
    if (hit) return hit.id
    if (list.users.length < 1000) return null
  }
  return null
}

interface Target {
  kind: Kind
  slug: string // partners.partner_slug, or coach_profiles.coach_slug
  emailSlug: string // used for the default email
  partnerId?: string
  linkedUserId: string | null
}

async function resolveTarget(admin: Admin, item: Item): Promise<Target> {
  const slug = String(item.slug || '').trim().toLowerCase()
  if (!SLUG_RE.test(slug)) throw new UserFacingError('That id is not valid. Use lower case letters, digits and hyphens.')

  if (item.kind === 'partner') {
    const { data: partner } = await admin.from('partners').select('id, partner_slug').eq('partner_slug', slug).maybeSingle()
    if (!partner) throw new UserFacingError('No partner with that id. Add the partner first.', 404)
    const { data: link } = await admin.from('partner_users').select('user_id').eq('partner_id', partner.id)
      .order('created_at', { ascending: true }).limit(1).maybeSingle()
    return { kind: 'partner', slug, emailSlug: slug, partnerId: partner.id, linkedUserId: link?.user_id ?? null }
  }

  // Coach: 'coach-<id>' or the roster slug of a coach added in the portal.
  let coachSlug = slug
  let emailSlug = slug
  const idMatch = slug.match(/^coach-(\d+)$/)
  if (idMatch) {
    const { data: rc } = await admin.from('roster_coaches').select('slug').eq('id', Number(idMatch[1])).maybeSingle()
    if (rc?.slug) emailSlug = rc.slug
  } else {
    const { data: rc } = await admin.from('roster_coaches').select('id, slug').eq('slug', slug).maybeSingle()
    if (!rc) throw new UserFacingError('No coach with that id. Add the coach first.', 404)
    coachSlug = `coach-${rc.id}`
    emailSlug = rc.slug
  }
  let { data: profile } = await admin.from('coach_profiles').select('id, user_id').eq('coach_slug', coachSlug).maybeSingle()
  if (!profile) {
    const { data: created, error } = await admin.from('coach_profiles').insert({ coach_slug: coachSlug }).select('id, user_id').single()
    if (error) throw new UserFacingError('Could not set up the coach record.', 500)
    profile = created
  }
  return { kind: 'coach', slug: coachSlug, emailSlug, linkedUserId: profile.user_id ?? null }
}

async function ensureRoleAndLink(admin: Admin, target: Target, userId: string): Promise<void> {
  const role = target.kind === 'partner' ? 'business' : 'coach'
  const { error: roleError } = await admin.from('user_roles').upsert(
    { user_id: userId, role },
    { onConflict: 'user_id,role', ignoreDuplicates: true },
  )
  if (roleError) throw new UserFacingError('Could not give the login its role.', 500)

  if (target.kind === 'partner') {
    const { error } = await admin.from('partner_users').upsert(
      { user_id: userId, partner_id: target.partnerId },
      { onConflict: 'user_id,partner_id', ignoreDuplicates: true },
    )
    if (error) throw new UserFacingError('Could not link the login to the partner.', 500)
  } else {
    const { error } = await admin.from('coach_profiles').update({ user_id: userId })
      .eq('coach_slug', target.slug).or(`user_id.is.null,user_id.eq.${userId}`)
    if (error) throw new UserFacingError('Could not link the login to the coach.', 500)
  }
}

// ── One item ────────────────────────────────────────────────────────────────
async function handleItem(admin: Admin, item: Item, allowReset: boolean): Promise<Outcome> {
  if (item.kind !== 'partner' && item.kind !== 'coach') throw new UserFacingError('kind must be partner or coach.')
  const target = await resolveTarget(admin, item)
  const wantReset = allowReset && item.reset === true

  // 1. Already linked: that account is the login.
  if (target.linkedUserId) {
    const { data: linked } = await admin.auth.admin.getUserById(target.linkedUserId)
    const linkedEmail = linked?.user?.email
    if (linkedEmail) {
      if (!wantReset) return { kind: target.kind, slug: target.slug, email: linkedEmail, created: false, exists: true }
      if (await isTeamAccount(admin, target.linkedUserId)) throw new UserFacingError('That is a team account. Its password is not changed here.', 403)
      const password = generatePassword()
      const { error } = await admin.auth.admin.updateUserById(target.linkedUserId, { password })
      if (error) throw new UserFacingError('Could not reset the password.', 502)
      return { kind: target.kind, slug: target.slug, email: linkedEmail, created: false, password }
    }
  }

  // 2. Work out the email.
  const email = String(item.email || `${target.emailSlug}@${ALLOWED_DOMAIN}`).trim().toLowerCase()
  if (!EMAIL_RE.test(email) || email.length > 200) throw new UserFacingError('That email address does not look right.')
  if (!email.endsWith(`@${ALLOWED_DOMAIN}`) && item.allow_external_email !== true) {
    throw new UserFacingError(`Logins use a ${ALLOWED_DOMAIN} address. Tick the box to allow another address.`, 400)
  }

  // 3. An account with this email already exists but is not linked yet.
  const existingId = await findUserIdByEmail(admin, email)
  // It is linked and nothing else changes. No password is made or changed for an account that was
  // not created for this partner or coach. Use Reset password once it is linked.
  if (existingId) {
    if (await isTeamAccount(admin, existingId)) throw new UserFacingError('That email belongs to a team account. Use another email.', 403)
    await ensureRoleAndLink(admin, target, existingId)
    return { kind: target.kind, slug: target.slug, email, created: false, exists: true }
  }

  // 4. Create it.
  const password = generatePassword()
  const displayName = typeof item.display_name === 'string' ? item.display_name.trim().slice(0, 80) : ''
  const { data: made, error: createError } = await admin.auth.admin.createUser({
    email,
    password,
    email_confirm: true,
    user_metadata: displayName ? { full_name: displayName } : {},
    // Only the server can write app_metadata. It marks the account as made by the team.
    app_metadata: { created_by_team: true, roster_kind: target.kind, roster_slug: target.slug },
  })
  if (createError || !made?.user) {
    throw new UserFacingError('Could not create the login. The email may already be in use.', 502)
  }
  try {
    await ensureRoleAndLink(admin, target, made.user.id)
  } catch (err) {
    // Do not leave a half set up account behind.
    await admin.auth.admin.deleteUser(made.user.id)
    throw err
  }
  return { kind: target.kind, slug: target.slug, email, created: true, password }
}

// ── Handler ─────────────────────────────────────────────────────────────────
Deno.serve(async req => {
  if (req.method === 'OPTIONS') return new Response('ok', { headers: CORS_HEADERS })
  if (req.method !== 'POST') return json({ error: 'Use POST.' }, 405)

  try {
    const authHeader = req.headers.get('Authorization')
    if (!authHeader) return json({ error: 'Missing Authorization header' }, 401)

    // The caller's own JWT says who is asking.
    const caller = createClient(
      Deno.env.get('SUPABASE_URL')!,
      Deno.env.get('SUPABASE_ANON_KEY')!,
      { global: { headers: { Authorization: authHeader } } },
    )
    const { data: { user }, error: userError } = await caller.auth.getUser()
    if (userError || !user) return json({ error: 'Not authenticated' }, 401)

    const admin = createClient(
      Deno.env.get('SUPABASE_URL')!,
      Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!,
    )

    const { data: roles, error: roleError } = await admin.from('user_roles').select('role').eq('user_id', user.id).in('role', TEAM_ROLES)
    if (roleError) return json({ error: 'Could not check your role.' }, 500)
    if (!roles || roles.length === 0) return json({ error: 'Not allowed' }, 403)

    let body: Record<string, unknown>
    try {
      body = await req.json()
    } catch {
      return json({ error: 'Send a JSON body.' }, 400)
    }

    // Bulk: create every missing login.
    if (Array.isArray(body.bulk)) {
      if (body.bulk.length === 0) return json({ error: 'Nothing to create.' }, 400)
      if (body.bulk.length > MAX_BULK) return json({ error: `At most ${MAX_BULK} at a time.` }, 400)
      const results: Array<Record<string, unknown>> = []
      for (const raw of body.bulk as Item[]) {
        const entry = { kind: raw?.kind, slug: String(raw?.slug ?? '') }
        try {
          const out = await handleItem(admin, {
            kind: raw?.kind,
            slug: raw?.slug,
            email: raw?.email,
            display_name: raw?.display_name,
            allow_external_email: raw?.allow_external_email === true,
          }, false)
          results.push(out as unknown as Record<string, unknown>)
        } catch (err) {
          results.push({
            ...entry,
            email: '',
            created: false,
            error: err instanceof UserFacingError ? err.message : 'Something went wrong.',
          })
        }
      }
      return json(results)
    }

    // Single.
    const item: Item = {
      kind: body.kind as Kind,
      slug: String(body.slug ?? ''),
      email: typeof body.email === 'string' ? body.email : undefined,
      display_name: typeof body.display_name === 'string' ? body.display_name : undefined,
      reset: body.reset === true,
      allow_external_email: body.allow_external_email === true,
    }
    const out = await handleItem(admin, item, true)
    return json(out)
  } catch (err) {
    if (err instanceof UserFacingError) return json({ error: err.message }, err.status)
    // Log the error type only. Never the request body, which can hold nothing
    // secret here, and never a password.
    console.error('admin-create-login failed:', err instanceof Error ? err.name : 'unknown')
    return json({ error: 'Something went wrong.' }, 500)
  }
})
