import { useSyncExternalStore } from 'react'

const STORAGE_KEY = 'tictactoe.sound'

const listeners = new Set<() => void>()

/** Sound is on by default; only an explicit "off" is stored. */
export function isSoundEnabled(): boolean {
  try {
    return localStorage.getItem(STORAGE_KEY) !== 'off'
  } catch {
    return true
  }
}

export function setSoundEnabled(enabled: boolean) {
  try {
    if (enabled) localStorage.removeItem(STORAGE_KEY)
    else localStorage.setItem(STORAGE_KEY, 'off')
  } catch {
    // The choice just will not survive a reload.
  }
  listeners.forEach((listener) => listener())
}

window.addEventListener('storage', (event) => {
  if (event.key === STORAGE_KEY) listeners.forEach((listener) => listener())
})

function subscribe(listener: () => void) {
  listeners.add(listener)
  return () => listeners.delete(listener)
}

export function useSoundEnabled(): boolean {
  return useSyncExternalStore(subscribe, isSoundEnabled)
}
