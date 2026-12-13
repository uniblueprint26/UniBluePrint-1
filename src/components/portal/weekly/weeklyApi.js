// Database, storage and function calls for the Weekly Blueprint editor. Rules for what goes in an
// issue live in app/src/lib/weekly. Errors are turned into plain sentences here.
import { supabase } from '../../../lib/supabase'

const BUCKET = 'weekly-media'
const MAX_BYTES = 8 * 1024 * 1024
const TYPES = { 'image/jpeg': 'jpg', 'image/png': 'png', 'image/webp': 'webp' }

export function friendly(error, fallback) {
  const msg = error && error.message ? String(error.message) : ''
  if (/does not exist|schema cache|Could not find the function|PGRST20[0-9]|42P01|42883/i.test(msg)) {
    return 'The Weekly Blueprint database update is not applied yet. Ask Tech to apply the 20261216 migrations, then reload.'
  }
  if (/permission denied|not allowed|row-level security|42501/i.test(msg)) return 'You do not have access to change this. Ask the founder.'
  return msg || fallback
}

function fail(error, fallback) { return new Error(friendly(error, fallback)) }

const ISSUE_COLUMNS = 'id,issue_number,week_of,theme,published,publish_at,published_at,notified_at,preview_only,review_status,review_requested_by,review_requested_at,approved_by,approved_at,cover_url,reading_minutes,created_at,updated_at'

export async function listIssues() {
  const { data, error } = await supabase.from('weekly_issues').select(ISSUE_COLUMNS).order('week_of', { ascending: false }).order('issue_number', { ascending: false })
  if (error) throw fail(error, 'Could not load the issues.')
  return data || []
}

export async function getIssue(id) {
  const { data, error } = await supabase.from('weekly_issues').select(ISSUE_COLUMNS).eq('id', id).single()
  if (error) throw fail(error, 'Could not load the issue.')
  return data
}

export async function loadIssue(id) {
  const [issue, rows] = await Promise.all([
    supabase.from('weekly_issues').select(ISSUE_COLUMNS).eq('id', id).single(),
    supabase.from('weekly_issue_content').select('page_key, content, updated_at').eq('issue_id', id),
  ])
  if (issue.error) throw fail(issue.error, 'Could not open the issue.')
  if (rows.error) throw fail(rows.error, 'Could not open the issue.')
  const content = {}
  let layoutSavedAt = null
  for (const r of rows.data || []) {
    content[r.page_key] = r.content
    if (r.page_key === 'layout') layoutSavedAt = r.updated_at
  }
  return { issue: issue.data, content, layoutSavedAt }
}

export async function createIssue({ weekOf, theme, layout }) {
  const { data, error } = await supabase.rpc('weekly_create_issue', { p_week_of: weekOf, p_theme: theme || null, p_layout: layout || null })
  if (error) throw fail(error, 'Could not create the issue.')
  return data
}

// Saves the layout. expectedAt is the layoutSavedAt this editor last saw; the database refuses the save
// if someone else saved after that. Returns the new saved time.
export async function saveLayout(issueId, layout, { label, readingMinutes, coverUrl, expectedAt } = {}) {
  const { data, error } = await supabase.rpc('weekly_save_layout', {
    p_issue_id: issueId,
    p_layout: layout,
    p_label: label || null,
    p_reading_minutes: readingMinutes ?? null,
    p_cover_url: coverUrl === undefined ? null : coverUrl,
    p_expected_at: expectedAt || null,
  })
  if (error) throw fail(error, 'Could not save.')
  return data
}

// One of the ten editorial rows, or any other page_key.
export async function saveContentRow(issueId, pageKey, content) {
  const { error } = await supabase.from('weekly_issue_content').upsert({ issue_id: issueId, page_key: pageKey, content }, { onConflict: 'issue_id,page_key' })
  if (error) throw fail(error, 'Could not save.')
}

export async function updateIssue(id, patch) {
  const { data, error } = await supabase.from('weekly_issues').update(patch).eq('id', id).select(ISSUE_COLUMNS).single()
  if (error) throw fail(error, 'Could not change the issue.')
  return data
}

export async function deleteIssue(id) {
  const { error } = await supabase.from('weekly_issues').delete().eq('id', id)
  if (error) throw fail(error, 'Could not delete the issue.')
}

export async function reviewAction(kind, issueId) {
  const fn = { request: 'weekly_request_review', approve: 'weekly_approve_issue', draft: 'weekly_set_draft' }[kind]
  const { error } = await supabase.rpc(fn, { p_issue_id: issueId })
  if (error) throw fail(error, 'Could not do that.')
}

export async function sendNotificationNow(issueId) {
  const { data, error } = await supabase.rpc('send_weekly_issue_notification_now', { p_issue_id: issueId })
  if (error) throw fail(error, 'Could not send the notification.')
  return data
}

export async function listTemplates() {
  const { data, error } = await supabase.from('weekly_issue_templates').select('id,slug,name,description,built_in,template_json').order('built_in', { ascending: false }).order('name')
  if (error) throw fail(error, 'Could not load the templates.')
  return data || []
}

export async function saveTemplate({ name, description, json }) {
  const slug = `custom-${Date.now().toString(36)}`
  const { error } = await supabase.from('weekly_issue_templates').insert({ slug, name, description: description || '', built_in: false, template_json: json })
  if (error) throw fail(error, 'Could not save the template.')
}

export async function deleteTemplate(id) {
  const { error } = await supabase.from('weekly_issue_templates').delete().eq('id', id)
  if (error) throw fail(error, 'Could not delete the template.')
}

export async function listVersions(issueId) {
  const { data, error } = await supabase.from('weekly_issue_versions').select('id,label,saved_at,saved_by').eq('issue_id', issueId).order('saved_at', { ascending: false }).limit(20)
  if (error) throw fail(error, 'Could not load the history.')
  return data || []
}

export async function restoreVersion(versionId) {
  const { data, error } = await supabase.rpc('weekly_restore_version', { p_version_id: versionId })
  if (error) throw fail(error, 'Could not restore that version.')
  return data
}

export async function pageStats(issueId) {
  const { data, error } = await supabase.rpc('get_weekly_page_stats', { p_issue_id: issueId })
  if (error) throw fail(error, 'Could not load the reading numbers.')
  return data || { readers: 0, pages: [], stops: [] }
}

// Uploads one picture to weekly-media/issues/<issue id>/<random>.<ext> and returns its public link.
export async function uploadPicture(issueId, file) {
  const ext = TYPES[file.type]
  if (!ext) throw new Error('Use a JPG, PNG or WebP picture.')
  if (file.size > MAX_BYTES) throw new Error('That picture is over 8 MB. Make it smaller and try again.')
  const rand = (globalThis.crypto && globalThis.crypto.randomUUID ? globalThis.crypto.randomUUID() : String(Date.now())).replace(/-/g, '').slice(0, 12)
  const path = `issues/${issueId}/${rand}.${ext}`
  const { error } = await supabase.storage.from(BUCKET).upload(path, file, { contentType: file.type, cacheControl: '31536000', upsert: false })
  if (error) throw fail(error, 'Could not upload the picture.')
  const { data } = supabase.storage.from(BUCKET).getPublicUrl(path)
  return data.publicUrl
}

export async function myId() {
  const { data } = await supabase.auth.getUser()
  return data && data.user ? data.user.id : null
}

export async function isFounder() {
  const id = await myId()
  if (!id) return false
  const { data } = await supabase.from('user_roles').select('role').eq('user_id', id)
  return (data || []).some((r) => r.role === 'founder')
}
