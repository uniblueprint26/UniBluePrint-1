import { useCallback, useEffect, useState } from 'react'
import AsyncStorage from '@react-native-async-storage/async-storage'
import { useAuth } from '../context/AuthContext'
import { DEFAULT_SHORTCUTS, MAX_SHORTCUTS } from '../constants/blueprintMenu'

// The shortcuts a person pinned to the Blueprint button, kept on this phone and
// per account. Starts with three. Never throws.
export function useMenuShortcuts() {
  const { user } = useAuth()
  const key = `ubp_menu_shortcuts_${user?.id || 'guest'}`
  const [keys, setKeys] = useState(DEFAULT_SHORTCUTS)

  useEffect(() => {
    let alive = true
    AsyncStorage.getItem(key).then(raw => {
      if (!alive || !raw) return
      try {
        const v = JSON.parse(raw)
        if (Array.isArray(v)) setKeys(v.filter(x => typeof x === 'string').slice(0, MAX_SHORTCUTS))
      } catch { /* keep defaults */ }
    }).catch(() => {})
    return () => { alive = false }
  }, [key])

  const save = useCallback((next) => {
    setKeys(next)
    AsyncStorage.setItem(key, JSON.stringify(next)).catch(() => {})
  }, [key])

  const toggle = useCallback((k) => {
    setKeys(cur => {
      const next = cur.includes(k) ? cur.filter(x => x !== k) : cur.length >= MAX_SHORTCUTS ? cur : [...cur, k]
      AsyncStorage.setItem(key, JSON.stringify(next)).catch(() => {})
      return next
    })
  }, [key])

  return { keys, toggle, save, max: MAX_SHORTCUTS }
}
