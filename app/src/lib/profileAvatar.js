import { useEffect, useState } from 'react'
import { supabase } from './supabase'

// A person's profile photo URL, looked up once and kept for the session. Returns
// null while loading or when they have not added a photo (callers fall back to
// initials). Safe to call from every card.
const cache = new Map()

export function useProfileAvatar(userId) {
  const [url, setUrl] = useState(() => (userId && cache.has(userId) ? cache.get(userId) : null))
  useEffect(() => {
    if (!userId) return undefined
    if (cache.has(userId)) { setUrl(cache.get(userId)); return undefined }
    let alive = true
    supabase.from('profiles').select('avatar_url').eq('id', userId).maybeSingle().then(({ data }) => {
      const v = data?.avatar_url || null
      cache.set(userId, v)
      if (alive) setUrl(v)
    })
    return () => { alive = false }
  }, [userId])
  return url
}
