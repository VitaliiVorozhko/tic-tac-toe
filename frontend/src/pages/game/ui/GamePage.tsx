import { Typography } from 'antd'
import { useParams } from 'react-router'

export function GamePage() {
  const { gameId } = useParams()

  return (
    <>
      <Typography.Title level={2}>{gameId ? 'Game' : 'New game'}</Typography.Title>
      <Typography.Paragraph type="secondary">
        {gameId ? `Game ${gameId}. ` : ''}The board will be added in the next stage.
      </Typography.Paragraph>
    </>
  )
}
