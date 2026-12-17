import { useState, useSyncExternalStore } from 'react'

const query = '(prefers-reduced-motion: reduce)'
const storageKey = 'zhou-liu:motion'

function subscribe(onChange: () => void) {
  const media = window.matchMedia(query)
  media.addEventListener('change', onChange)
  return () => media.removeEventListener('change', onChange)
}

export function useMotionPreference() {
  const reduced = useSyncExternalStore(
    subscribe,
    () => window.matchMedia(query).matches,
    () => true,
  )
  const [requested, setRequested] = useState(() => {
    try {
      return localStorage.getItem(storageKey) !== 'off'
    } catch {
      return true
    }
  })

  function toggle() {
    setRequested(!requested)
    try {
      localStorage.setItem(storageKey, requested ? 'off' : 'on')
    } catch {
      // 禁用本地存储时，仅在当前页面记住开关。
    }
  }

  return { enabled: requested && !reduced, reduced, toggle }
}
