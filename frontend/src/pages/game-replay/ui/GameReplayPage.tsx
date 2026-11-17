import { Typography } from 'antd'
import { useParams } from 'react-router'

export function GameReplayPage() {
  const { gameId } = useParams()

  return (
    <>
      <Typography.Title level={2}>Game replay</Typography.Title>
      <Typography.Paragraph type="secondary">
        Game {gameId}. Move-by-move replay will be added in the next stage.
      </Typography.Paragraph>
    </>
  )
}
