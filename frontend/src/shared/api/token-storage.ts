import { useSyncExternalStore } from 'react'

const STORAGE_KEY = 'tictactoe.session'

interface StoredToken {
  accessToken: string
  expiresAt: string
}

type Listener = () => void

const listeners = new Set<Listener>()

// localStorage can throw (private mode, disabled storage).
function read(): StoredToken | null {
  try {
    const raw = localStorage.getItem(STORAGE_KEY)
    return raw ? (JSON.parse(raw) as StoredToken) : null
  } catch {
    return null
  }
}

function write(value: StoredToken | null) {
  try {
    if (value) {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(value))
    } else {
      localStorage.removeItem(STORAGE_KEY)
    }
  } catch {
    // The session just will not survive a reload.
  }
  listeners.forEach((listener) => listener())
}

/** An expired token is treated as absent, so no requests bound to fail are sent. */
export const tokenStorage = {
  getAccessToken(): string | null {
    const stored = read()
    if (!stored) return null
    if (Date.parse(stored.expiresAt) <= Date.now()) return null
    return stored.accessToken
  },

  set(accessToken: string, expiresAt: string) {
    write({ accessToken, expiresAt })
  },

  clear() {
    if (read() !== null) write(null)
  },

  subscribe(listener: Listener): () => void {
    listeners.add(listener)
    return () => listeners.delete(listener)
  },
}

// Sync login/logout across browser tabs.
window.addEventListener('storage', (event) => {
  if (event.key === STORAGE_KEY) listeners.forEach((listener) => listener())
})

export function useAccessToken(): string | null {
  return useSyncExternalStore(tokenStorage.subscribe, tokenStorage.getAccessToken)
}
