import { useEffect, useRef, useState } from 'react'
import { useMutation, useQueryClient } from '@tanstack/react-query'
import { App } from 'antd'
import { useTranslation } from 'react-i18next'
import {
  BOT_THINKING_MS,
  Board,
  gameApi,
  gameQueries,
  getGameBeforeLastMove,
  isBotTurn,
  isLastMoveByBot,
  type Game,
  type GameResult,
} from '@/entities/game'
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
  const { t } = useTranslation()
  const { message } = App.useApp()
  const detailKey = gameQueries.detail(game.id).queryKey
  // Set only when the game ends on this screen, not when a finished game is opened later.
  const [finale, setFinale] = useState<GameResult | null>(null)
  // The bot's reply waiting to be shown.
  const pendingBotMove = useRef<{ timer: number; game: Game } | null>(null)

  const onGameFinished = () => {
    // History and profile stats change when a game ends.
    void queryClient.invalidateQueries({ queryKey: [...gameQueries.all(), 'history'] })
    void queryClient.invalidateQueries({ queryKey: profileQueries.all() })
  }

  /** Puts a server state on the screen, with the sound of its last move and the finale if the game ended. */
  const show = (shownGame: Game) => {
    queryClient.setQueryData(detailKey, shownGame)

    // Sounds follow the server's answer: a rejected move makes no "move" sound.
    const lastMove = shownGame.moves.at(-1)
    if (lastMove) playSound(lastMove.symbol === 'X' ? 'moveX' : 'moveO')

    if (shownGame.status !== 'InProgress') {
      onGameFinished()
      const result = shownGame.result
      if (result) {
        setFinale(result)
        // Let the move sound and the pen stroke finish first.
        window.setTimeout(() => playSound(FINALE_SOUND[result]), 380)
      }
    }
  }

  /** Shows the game without its last (bot's) move, then the move itself after a short "thinking" pause. */
  const revealBotMove = (finalGame: Game) => {
    show(getGameBeforeLastMove(finalGame))
    const timer = window.setTimeout(() => {
      pendingBotMove.current = null
      show(finalGame)
    }, BOT_THINKING_MS)
    pendingBotMove.current = { timer, game: finalGame }
  }

  // Leaving the page mid-"thinking": put the real state into the cache at once, silently,
  // so the cache never keeps the in-between board.
  useEffect(() => {
    return () => {
      const pending = pendingBotMove.current
      if (!pending) return
      window.clearTimeout(pending.timer)
      pendingBotMove.current = null
      queryClient.setQueryData(gameQueries.detail(pending.game.id).queryKey, pending.game)
      if (pending.game.status !== 'InProgress') {
        void queryClient.invalidateQueries({ queryKey: [...gameQueries.all(), 'history'] })
        void queryClient.invalidateQueries({ queryKey: profileQueries.all() })
      }
    }
    // queryClient never changes, so this cleanup runs only on unmount
    // (the page remounts this component for every game: key={gameId}).
  }, [queryClient])

  const makeMove = useMutation({
    mutationFn: (position: number) => gameApi.makeMove(game.id, position),
    onSuccess: (updatedGame) => {
      // A last move by the bot is its reply that came in the same answer: first the player's own move,
      // then, after a short pause, the bot's.
      if (isLastMoveByBot(updatedGame)) revealBotMove(updatedGame)
      else show(updatedGame)
    },
    onError: (error) => {
      // A 409 on a move is a rule conflict: the board on screen is out of date.
      message.error(getErrorMessage(error, { 409: t('game.moveRejected') }))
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
      // A double click must not send two moves; and nobody moves for the bot.
      disabled={game.status !== 'InProgress' || makeMove.isPending || isBotTurn(game)}
      onCellClick={(position) => makeMove.mutate(position)}
    />
  )
}
