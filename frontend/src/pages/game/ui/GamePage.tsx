import { useParams } from 'react-router'
import { ActiveGame } from './ActiveGame'
import { StartGame } from './StartGame'

export function GamePage() {
  const { gameId } = useParams()

  // key resets local state when switching to another game.
  return gameId ? <ActiveGame key={gameId} gameId={gameId} /> : <StartGame />
}
