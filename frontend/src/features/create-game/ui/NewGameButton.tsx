import type { ReactNode } from 'react'
import { PlusOutlined } from '@ant-design/icons'
import { useMutation, useQueryClient } from '@tanstack/react-query'
import { App, Button, type ButtonProps } from 'antd'
import { useNavigate } from 'react-router'
import { gameApi, gameQueries } from '@/entities/game'
import { getErrorMessage } from '@/shared/api'
import { routes } from '@/shared/config'

interface NewGameButtonProps {
  type?: ButtonProps['type']
  size?: ButtonProps['size']
  children?: ReactNode
}

export function NewGameButton({ type = 'primary', size, children = 'New game' }: NewGameButtonProps) {
  const queryClient = useQueryClient()
  const navigate = useNavigate()
  const { message } = App.useApp()

  const createGame = useMutation({
    mutationFn: gameApi.createGame,
    onSuccess: (game) => {
      // Prefill the cache, so the game page renders without a loading state.
      queryClient.setQueryData(gameQueries.detail(game.id).queryKey, game)
      navigate(routes.gameById(game.id))
    },
    onError: (error) => message.error(getErrorMessage(error)),
  })

  return (
    <Button
      type={type}
      size={size}
      icon={<PlusOutlined />}
      loading={createGame.isPending}
      onClick={() => createGame.mutate()}
    >
      {children}
    </Button>
  )
}
