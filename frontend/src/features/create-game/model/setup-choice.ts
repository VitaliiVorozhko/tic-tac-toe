import { useState } from 'react'
import { BOT_DIFFICULTIES, type BotDifficulty, type GameMode, type GameSetup } from '@/entities/game'

/**
 * What is selected on the start screen. Unlike GameSetup it keeps the difficulty while "Two players"
 * is selected, so switching back to "Vs bot" restores the previous level.
 */
export interface SetupChoice {
  mode: GameMode
  difficulty: BotDifficulty
}

const STORAGE_KEY = 'tictactoe.gameSetup'
const DEFAULT_CHOICE: SetupChoice = { mode: 'Hotseat', difficulty: 'Medium' }

function readChoice(): SetupChoice {
  try {
    const stored = JSON.parse(localStorage.getItem(STORAGE_KEY) ?? 'null') as Partial<SetupChoice> | null
    return {
      mode: stored?.mode === 'VsBot' ? 'VsBot' : 'Hotseat',
      difficulty: BOT_DIFFICULTIES.find((d) => d === stored?.difficulty) ?? DEFAULT_CHOICE.difficulty,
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

/** The last mode and difficulty the player picked, remembered in this browser. */
export function useSetupChoice(): [SetupChoice, (choice: SetupChoice) => void] {
  const [choice, setChoice] = useState(readChoice)

  const update = (next: SetupChoice) => {
    setChoice(next)
    saveChoice(next)
  }

  return [choice, update]
}

export function toGameSetup(choice: SetupChoice): GameSetup {
  return choice.mode === 'VsBot' ? { mode: 'VsBot', difficulty: choice.difficulty } : { mode: 'Hotseat' }
}
