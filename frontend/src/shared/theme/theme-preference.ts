import { useSyncExternalStore } from 'react'
import type { ThemeId } from './themes'

export type ThemePreference = 'system' | ThemeId

// Keep in sync with the inline script in index.html that applies the theme before React loads.
const STORAGE_KEY = 'tictactoe.theme'
const DARK_QUERY = '(prefers-color-scheme: dark)'

const listeners = new Set<() => void>()
const notify = () => listeners.forEach((listener) => listener())

function readPreference(): ThemePreference {
  try {
    const value = localStorage.getItem(STORAGE_KEY)
    return value === 'notebook' || value === 'evening' ? value : 'system'
  } catch {
    return 'system'
  }
}

export function setThemePreference(preference: ThemePreference) {
  try {
    if (preference === 'system') localStorage.removeItem(STORAGE_KEY)
    else localStorage.setItem(STORAGE_KEY, preference)
  } catch {
    // The choice just will not survive a reload.
  }
  notify()
}

const systemDark = window.matchMedia(DARK_QUERY)
systemDark.addEventListener('change', notify)
window.addEventListener('storage', (event) => {
  if (event.key === STORAGE_KEY) notify()
})

function subscribe(listener: () => void) {
  listeners.add(listener)
  return () => listeners.delete(listener)
}

export function useThemePreference(): ThemePreference {
  return useSyncExternalStore(subscribe, readPreference)
}

/** "system" follows the OS: dark mode gets the evening theme, light mode the notebook. */
export function useResolvedThemeId(): ThemeId {
  const preference = useThemePreference()
  const prefersDark = useSyncExternalStore(subscribe, () => systemDark.matches)
  if (preference !== 'system') return preference
  return prefersDark ? 'evening' : 'notebook'
}
