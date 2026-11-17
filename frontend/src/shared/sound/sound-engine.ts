import { isSoundEnabled } from './sound-preference'

export type SoundName = 'moveX' | 'moveO' | 'win' | 'loss' | 'draw' | 'click'

/** Overall loudness. Kept low on purpose: the sounds are a quiet accent, not the main thing. */
const MASTER_VOLUME = 0.25

let context: AudioContext | null = null
let master: GainNode | null = null

/**
 * Browsers block audio until the user interacts with the page (autoplay policy).
 * The context is created only inside the first pointer/key event, so it never starts "suspended".
 */
function unlock() {
  if (context) return
  try {
    context = new AudioContext()
    master = context.createGain()
    master.gain.value = MASTER_VOLUME
    master.connect(context.destination)
  } catch {
    // No Web Audio support: the app just stays silent.
    return
  }
  window.removeEventListener('pointerdown', unlock, true)
  window.removeEventListener('keydown', unlock, true)
}

window.addEventListener('pointerdown', unlock, true)
window.addEventListener('keydown', unlock, true)

interface ToneOptions {
  frequency: number
  /** Seconds from now. */
  at?: number
  duration: number
  type?: OscillatorType
  volume?: number
  /** Pitch at the end of the note, for a soft "drop" or "rise". */
  endFrequency?: number
}

/** One note: a fast attack and a smooth exponential fade, like a plucked string or a soft bell. */
function tone(ctx: AudioContext, out: AudioNode, { frequency, at = 0, duration, type = 'sine', volume = 1, endFrequency }: ToneOptions) {
  const start = ctx.currentTime + at
  const end = start + duration

  const osc = ctx.createOscillator()
  osc.type = type
  osc.frequency.setValueAtTime(frequency, start)
  if (endFrequency) osc.frequency.exponentialRampToValueAtTime(endFrequency, end)

  const gain = ctx.createGain()
  gain.gain.setValueAtTime(0.0001, start)
  gain.gain.exponentialRampToValueAtTime(volume, start + 0.012)
  gain.gain.exponentialRampToValueAtTime(0.0001, end)

  osc.connect(gain).connect(out)
  osc.start(start)
  osc.stop(end + 0.05)
}

// Note frequencies (Hz) of a C major chord across octaves: everything sounds consonant together.
const C4 = 261.63
const E4 = 329.63
const G4 = 392
const A4 = 440
const C5 = 523.25
const E5 = 659.25
const G5 = 783.99
const C6 = 1046.5

const recipes: Record<SoundName, (ctx: AudioContext, out: AudioNode) => void> = {
  // X and O are close but different, so the two players "sound" different.
  moveX: (ctx, out) => {
    tone(ctx, out, { frequency: E5, endFrequency: E5 * 0.96, duration: 0.18, type: 'triangle', volume: 0.7 })
  },
  moveO: (ctx, out) => {
    tone(ctx, out, { frequency: C5, endFrequency: C5 * 0.96, duration: 0.22, type: 'sine', volume: 0.8 })
  },
  // A gentle rising arpeggio.
  win: (ctx, out) => {
    ;[C5, E5, G5, C6].forEach((frequency, i) =>
      tone(ctx, out, { frequency, at: i * 0.09, duration: 0.5, type: 'triangle', volume: 0.5 }),
    )
  },
  // Slower and falling, but still soft: losing to a friend on the same couch is not a tragedy.
  loss: (ctx, out) => {
    ;[G4, E4, C4].forEach((frequency, i) =>
      tone(ctx, out, { frequency, at: i * 0.16, duration: 0.45, type: 'sine', volume: 0.6 }),
    )
  },
  // Two neutral notes: a little "hm-hm".
  draw: (ctx, out) => {
    tone(ctx, out, { frequency: G4, duration: 0.25, type: 'sine', volume: 0.55 })
    tone(ctx, out, { frequency: A4, at: 0.18, duration: 0.35, type: 'sine', volume: 0.5 })
  },
  // A tiny tick, barely audible.
  click: (ctx, out) => {
    tone(ctx, out, { frequency: 1400, endFrequency: 900, duration: 0.05, type: 'sine', volume: 0.25 })
  },
}

export function playSound(name: SoundName) {
  if (!context || !master || !isSoundEnabled()) return
  // Some browsers suspend the context when the tab was in the background.
  if (context.state === 'suspended') void context.resume().catch(() => {})
  try {
    recipes[name](context, master)
  } catch {
    // A sound must never break the game.
  }
}
