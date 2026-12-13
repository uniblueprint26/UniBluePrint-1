// Weekly Blueprint calls to the database, in one place. Every call is defensive: on any error it
// returns a safe empty value, so a missing migration or a bad connection never breaks the reader.
// The functions it calls are in supabase/migrations/202612160*.

import { supabase } from './supabase'

async function rpc(name, args) {
  try {
    const { data, error } = await supabase.rpc(name, args)
    if (error) return { data: null, error }
    return { data, error: null }
  } catch (error) {
    return { data: null, error }
  }
}

const first = d => (Array.isArray(d) ? d[0] || null : d || null)

// One issue by id, with all its content. Members get live issues. The team also gets drafts and
// preview only issues, so they can read them in the app before they go live.
export async function fetchIssue(issueId) {
  const { data } = await rpc('get_weekly_issue', { p_issue_id: issueId })
  return first(data)
}

// Every live issue, newest first: id, issue_number, week_of, theme, cover_url, reading_minutes, published_at.
export async function fetchArchive() {
  const { data } = await rpc('get_weekly_issue_archive')
  return Array.isArray(data) ? data : []
}

// Poll: votes are one per member. Results are only returned once the member has voted.
export async function getPollResults(issueId, pollKey) {
  const { data, error } = await rpc('get_weekly_poll_results', { p_issue_id: issueId, p_poll_key: pollKey })
  if (error) return null
  const r = first(data)
  if (!r) return null
  return { voted: !!r.voted, myOption: Number.isInteger(r.my_option) ? r.my_option : null, counts: Array.isArray(r.counts) ? r.counts.map(Number) : [] }
}

export async function votePoll(issueId, pollKey, option) {
  const { data, error } = await rpc('vote_weekly_poll', { p_issue_id: issueId, p_poll_key: pollKey, p_option: option })
  if (error) return null
  const r = first(data)
  return r ? { voted: true, myOption: Number.isInteger(r.my_option) ? r.my_option : option, counts: Array.isArray(r.counts) ? r.counts.map(Number) : [] } : null
}

// One anonymous row per member per page. Fire and forget.
export function recordPageView(issueId, pageId, pageIndex, completed) {
  if (!issueId || !pageId) return
  rpc('record_weekly_page_view', { p_issue_id: issueId, p_page_id: String(pageId).slice(0, 40), p_page_index: pageIndex, p_completed: !!completed })
}

// Saved pages (a small list of pages a member wants to come back to).
export async function listSavedPages() {
  try {
    const { data, error } = await supabase
      .from('weekly_saved_pages')
      .select('issue_id, page_id, page_index, title, issue_number, saved_at')
      .order('saved_at', { ascending: false })
      .limit(100)
    return error || !Array.isArray(data) ? [] : data
  } catch { return [] }
}

export async function savePage(row) {
  try {
    const { error } = await supabase.from('weekly_saved_pages').upsert(row, { onConflict: 'user_id,issue_id,page_id' })
    return !error
  } catch { return false }
}

export async function unsavePage(userId, issueId, pageId) {
  try {
    const { error } = await supabase.from('weekly_saved_pages').delete().eq('user_id', userId).eq('issue_id', issueId).eq('page_id', pageId)
    return !error
  } catch { return false }
}
