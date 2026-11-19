import type { ReactNode } from 'react'
import { PlusOutlined } from '@ant-design/icons'
import { useMutation, useQueryClient } from '@tanstack/react-query'
import { App, Button, type ButtonProps } from 'antd'
import { useTranslation } from 'react-i18next'
import { useNavigate } from 'react-router'
import {
  BOT_THINKING_MS,
  gameApi,
  gameQueries,
  getGameBeforeLastMove,
  isLastMoveByBot,
  type GameSetup,
} from '@/entities/game'
import { getErrorMessage } from '@/shared/api'
import { routes } from '@/shared/config'
import { playSound } from '@/shared/sound'

interface NewGameButtonProps {
  /** Mode, difficulty and side of the new game. */
  setup: GameSetup
  type?: ButtonProps['type']
  size?: ButtonProps['size']
  block?: boolean
  children?: ReactNode
}

export function NewGameButton({ setup, type = 'primary', size, block, children }: NewGameButtonProps) {
  const { t } = useTranslation()
  const queryClient = useQueryClient()
  const navigate = useNavigate()
  const { message } = App.useApp()

  const createGame = useMutation({
    mutationFn: gameApi.createGame,
    onSuccess: (game) => {
      const detailKey = gameQueries.detail(game.id).queryKey

      // Prefill the cache, so the game page renders without a loading state.
      if (isLastMoveByBot(game)) {
        // The bot plays X and the server has already made its opening move. The page opens on the board
        // without it ("Bot is thinking…", board locked), and the move appears after the usual pause,
        // with the same animation and sound as any other bot move.
        queryClient.setQueryData(detailKey, getGameBeforeLastMove(game))
        // Lives outside the component on purpose: this button is gone once the game page opens.
        window.setTimeout(() => {
          queryClient.setQueryData(detailKey, game)
          playSound('moveX')
        }, BOT_THINKING_MS)
      } else {
        queryClient.setQueryData(detailKey, game)
      }

      navigate(routes.gameById(game.id))
    },
    onError: (error) => message.error(getErrorMessage(error)),
  })

  return (
    <Button
      type={type}
      size={size}
      block={block}
      icon={<PlusOutlined />}
      loading={createGame.isPending}
      onClick={() => createGame.mutate(setup)}
    >
      {children ?? t('game.newGame')}
    </Button>
  )
}
