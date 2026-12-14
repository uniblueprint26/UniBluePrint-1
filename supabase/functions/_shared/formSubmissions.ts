// Shared checks for the two public form email functions (send-form-confirmation and
// notify-team-submission). Both are called by anonymous visitors, so neither may trust the
// request body on its own. Each one asks this file: "was a row with this email really saved
// in the last few minutes in the table for this kind of form?". If not, nothing is sent.
// That means a confirmation can only go to the address that was stored with the submission,
// and the team inbox only hears about forms that really landed.

import { createClient } from 'https://esm.sh/@supabase/supabase-js@2'

export const FRESH_MINUTES = 15
export const MAX_NAME = 80
export const MAX_EMAIL = 254

const EMAIL_OK = /^[^\s@<>"'*]+@[^\s@<>"'*]+\.[^\s@<>"'*]{2,}$/

export function escapeHtml(input: string): string {
  return input
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;')
}

// Plain text from the request, with control characters, line breaks and dashes taken out and a
// length cap. Dashes are replaced so no em dash can reach a reader through a name.
export function cleanText(value: unknown, max: number): string {
  if (typeof value !== 'string') return ''
  return value
    .replace(/[\u0000-\u001F\u007F]+/g, ' ')
    .replace(/[–—]/g, '-')
    .replace(/\s+/g, ' ')
    .trim()
    .slice(0, max)
}

export function cleanEmail(value: unknown): string | null {
  if (typeof value !== 'string') return null
  const v = value.trim().toLowerCase()
  if (v.length > MAX_EMAIL || !EMAIL_OK.test(v)) return null
  return v
}

// True when a row with this email was saved in one of the tables in the last FRESH_MINUTES.
// Uses the service role, which is injected by Supabase. If it is missing the answer is false,
// so the safe result is that nothing is sent.
export async function hasFreshSubmission(tables: string[], email: string): Promise<boolean> {
  const url = Deno.env.get('SUPABASE_URL')
  const key = Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')
  if (!url || !key) return false
  const admin = createClient(url, key, { auth: { persistSession: false } })
  const since = new Date(Date.now() - FRESH_MINUTES * 60 * 1000).toISOString()
  for (const table of tables) {
    const { data, error } = await admin
      .from(table)
      .select('id')
      .ilike('email', email.replace(/[%_\\]/g, (c) => `\\${c}`))
      .gte('created_at', since)
      .limit(1)
    if (!error && data && data.length > 0) return true
  }
  return false
}
