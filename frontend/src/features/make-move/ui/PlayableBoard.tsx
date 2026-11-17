import { useState } from 'react'
import { useMutation, useQueryClient } from '@tanstack/react-query'
import { App } from 'antd'
import { Board, gameApi, gameQueries, type Game, type GameResult } from '@/entities/game'
import { profileQueries } from '@/entities/user'
import { getErrorMessage, isApiError } from '@/shared/api'
import { playSound, type SoundName } from '@/shared/sound'

interface PlayableBoardProps {
  game: Game
}

const FINALE_SOUND: Record<GameResult, SoundName> = { Win: 'win', Loss: 'loss', Draw: 'draw' }

/** No optimistic update: the server is the single source of truth for the board. */
export function PlayableBoard({ game }: PlayableBoardProps) {
  const queryClient = useQueryClient()
  const { message } = App.useApp()
  const detailKey = gameQueries.detail(game.id).queryKey
  // Set only when the game ends on this screen, not when a finished game is opened later.
  const [finale, setFinale] = useState<GameResult | null>(null)

  const makeMove = useMutation({
    mutationFn: (position: number) => gameApi.makeMove(game.id, position),
    onSuccess: (updatedGame) => {
      queryClient.setQueryData(detailKey, updatedGame)

      // Sounds follow the server's answer: a rejected move makes no "move" sound.
      const lastMove = updatedGame.moves.at(-1)
      if (lastMove) playSound(lastMove.symbol === 'X' ? 'moveX' : 'moveO')

      if (updatedGame.status !== 'InProgress') {
        // History and profile stats change when a game ends.
        void queryClient.invalidateQueries({ queryKey: [...gameQueries.all(), 'history'] })
        void queryClient.invalidateQueries({ queryKey: profileQueries.all() })

        const result = updatedGame.result
        if (result) {
          setFinale(result)
          // Let the move sound and the pen stroke finish first.
          window.setTimeout(() => playSound(FINALE_SOUND[result]), 380)
        }
      }
    },
    onError: (error) => {
      message.error(getErrorMessage(error))
      // 409: the shown board is stale (e.g. a move from another tab), reload it.
      if (isApiError(error) && error.status === 409) {
        void queryClient.invalidateQueries({ queryKey: detailKey })
      }
    },
  })

  return (
    <Board
      board={game.board}
      winningLine={game.winningLine}
      hoverSymbol={game.currentTurn}
      finale={finale}
      // A double click must not send two moves.
      disabled={game.status !== 'InProgress' || makeMove.isPending}
      onCellClick={(position) => makeMove.mutate(position)}
    />
  )
}
