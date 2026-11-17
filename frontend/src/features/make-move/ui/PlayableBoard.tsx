import { useMutation, useQueryClient } from '@tanstack/react-query'
import { App } from 'antd'
import { Board, gameApi, gameQueries, type Game } from '@/entities/game'
import { profileQueries } from '@/entities/user'
import { getErrorMessage, isApiError } from '@/shared/api'

interface PlayableBoardProps {
  game: Game
}

/** No optimistic update: the server is the single source of truth for the board. */
export function PlayableBoard({ game }: PlayableBoardProps) {
  const queryClient = useQueryClient()
  const { message } = App.useApp()
  const detailKey = gameQueries.detail(game.id).queryKey

  const makeMove = useMutation({
    mutationFn: (position: number) => gameApi.makeMove(game.id, position),
    onSuccess: (updatedGame) => {
      queryClient.setQueryData(detailKey, updatedGame)

      if (updatedGame.status !== 'InProgress') {
        // History and profile stats change when a game ends.
        void queryClient.invalidateQueries({ queryKey: [...gameQueries.all(), 'history'] })
        void queryClient.invalidateQueries({ queryKey: profileQueries.all() })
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
      // A double click must not send two moves.
      disabled={game.status !== 'InProgress' || makeMove.isPending}
      onCellClick={(position) => makeMove.mutate(position)}
    />
  )
}
