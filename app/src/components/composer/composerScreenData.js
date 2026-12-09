

export const MAX_BYTES = 10 * 1024 * 1024 // 10MB, per the Snapshot/Post dropzone copy

export const MAX_VIDEO_BYTES = 50 * 1024 * 1024 // 50MB, a short clip, not a full video upload

export const CLIP_TYPES = { 'video/mp4': 'mp4', 'video/quicktime': 'mov', 'video/webm': 'webm' }

export const MAX_DIM = 1600

export const MAX_CLIP_SECONDS = 60

export const AUDIENCE_KEY_PREFIX = 'ubp_post_audience_'

export function initialsOf(name) {
  if (!name) return '?'
  const parts = name.trim().split(/\s+/)
  return (parts[0]?.[0] || '').toUpperCase() + (parts[1]?.[0] || '').toUpperCase()
}
