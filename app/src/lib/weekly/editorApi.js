// The Weekly Blueprint cover designer's database and storage calls (phone version of the website's weeklyApi).
import { supabase } from '../supabase'
import { readFileBody } from '../uploadBody'

const BUCKET = 'weekly-media'
const MAX_BYTES = 8 * 1024 * 1024
const TYPES = { 'image/jpeg': 'jpg', 'image/png': 'png', 'image/webp': 'webp' }

export function friendly(error, fallback) {
  const msg = error && error.message ? String(error.message) : ''
  if (/does not exist|schema cache|Could not find the function|PGRST20[0-9]|42P01|42883/i.test(msg)) return 'The Weekly Blueprint database update is not applied yet. Ask Tech to apply the 20261216 migrations, then reload.'
  if (/permission denied|not allowed|row-level security|42501/i.test(msg)) return 'You do not have access to change this. Ask the founder.'
  return msg || fallback
}
const fail = (error, fallback) => new Error(friendly(error, fallback))

export async function loadIssueLayout(id) {
  const [issue, rows] = await Promise.all([
    supabase.from('weekly_issues').select('id,issue_number,theme,week_of,published,cover_url').eq('id', id).single(),
    supabase.from('weekly_issue_content').select('page_key, content, updated_at').eq('issue_id', id).eq('page_key', 'layout'),
  ])
  if (issue.error) throw fail(issue.error, 'Could not open the issue.')
  if (rows.error) throw fail(rows.error, 'Could not open the issue.')
  const row = (rows.data || [])[0]
  return { issue: issue.data, layout: row ? row.content : null, layoutSavedAt: row ? row.updated_at : null }
}

// expectedAt is the saved time this screen last saw. The database refuses the save if someone saved after that.
export async function saveLayout(issueId, layout, { label, readingMinutes, coverUrl, expectedAt } = {}) {
  const { data, error } = await supabase.rpc('weekly_save_layout', {
    p_issue_id: issueId, p_layout: layout, p_label: label || null, p_reading_minutes: readingMinutes ?? null,
    p_cover_url: coverUrl === undefined ? null : coverUrl, p_expected_at: expectedAt || null,
  })
  if (error) throw fail(error, 'Could not save.')
  return data
}

export async function listTemplates() {
  const { data, error } = await supabase.from('weekly_issue_templates').select('id,slug,name,description,built_in,template_json').order('built_in', { ascending: false }).order('name')
  if (error) throw fail(error, 'Could not load the templates.')
  return data || []
}

// Uploads one picked picture ({ uri, mimeType }) to weekly-media/issues/<issue id>/<random>.<ext> and returns its public link.
export async function uploadPicture(issueId, asset) {
  const body = await readFileBody(asset.uri)
  const type = TYPES[asset.mimeType] ? asset.mimeType : TYPES[body.type] ? body.type : 'image/jpeg'
  if (body.size > MAX_BYTES) throw new Error('That picture is over 8 MB. Make it smaller and try again.')
  const rand = `${Date.now().toString(36)}${Math.random().toString(36).slice(2, 8)}`
  const path = `issues/${issueId}/${rand}.${TYPES[type]}`
  const { error } = await supabase.storage.from(BUCKET).upload(path, body.buffer, { contentType: type, cacheControl: '31536000', upsert: false })
  if (error) throw fail(error, 'Could not upload the picture.')
  return supabase.storage.from(BUCKET).getPublicUrl(path).data.publicUrl
}
