import { useState } from 'react'
import { BOT_DIFFICULTIES, type BotDifficulty, type GameMode, type GameSetup, type SideChoice } from '@/entities/game'

/**
 * What is selected on the start screen. Unlike GameSetup it keeps the difficulty while "Two players"
 * is selected, so switching back to "Vs bot" restores the previous level.
 */
export interface SetupChoice {
  mode: GameMode
  difficulty: BotDifficulty
  side: SideChoice
}

export const SIDE_CHOICES: SideChoice[] = ['X', 'O', 'Random']

const STORAGE_KEY = 'tictactoe.gameSetup'
const DEFAULT_CHOICE: SetupChoice = { mode: 'Hotseat', difficulty: 'Medium', side: 'X' }

function readChoice(): SetupChoice {
  try {
    const stored = JSON.parse(localStorage.getItem(STORAGE_KEY) ?? 'null') as Partial<SetupChoice> | null
    return {
      mode: stored?.mode === 'VsBot' ? 'VsBot' : 'Hotseat',
      difficulty: BOT_DIFFICULTIES.find((d) => d === stored?.difficulty) ?? DEFAULT_CHOICE.difficulty,
      // A value saved before sides existed has no side: the user played X then.
      side: SIDE_CHOICES.find((s) => s === stored?.side) ?? DEFAULT_CHOICE.side,
    }
  } catch {
    return DEFAULT_CHOICE
  }
}

function saveChoice(choice: SetupChoice) {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(choice))
  } catch {
    // The choice just will not survive a reload.
  }
}

/** The last mode, difficulty and side the player picked, remembered in this browser. */
export function useSetupChoice(): [SetupChoice, (choice: SetupChoice) => void] {
  const [choice, setChoice] = useState(readChoice)

  const update = (next: SetupChoice) => {
    setChoice(next)
    saveChoice(next)
  }

  return [choice, update]
}

export function toGameSetup(choice: SetupChoice): GameSetup {
  return choice.mode === 'VsBot'
    ? { mode: 'VsBot', difficulty: choice.difficulty, side: choice.side }
    : { mode: 'Hotseat', side: choice.side }
}
