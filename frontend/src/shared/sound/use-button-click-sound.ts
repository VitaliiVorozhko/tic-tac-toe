import { useEffect } from 'react'
import { playSound } from './sound-engine'

// Board cells are buttons too, but they have their own move sounds.
const CLICKABLE = 'button:not([role="gridcell"]), [role="menuitem"], [role="tab"], a'

/**
 * One delegated listener instead of an onClick in every button.
 * It listens in the bubbling phase, i.e. after React handlers: when the sound toggle turns sound off,
 * that click is already silent, and when it turns sound on, the click confirms it.
 */
export function useButtonClickSound() {
  useEffect(() => {
    const onClick = (event: MouseEvent) => {
      if (event.target instanceof Element && event.target.closest(CLICKABLE)) playSound('click')
    }
    document.addEventListener('click', onClick)
    return () => document.removeEventListener('click', onClick)
  }, [])
}
