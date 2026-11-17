import { Button, Result } from 'antd'
import { Link } from 'react-router'
import { routes } from '@/shared/config'

export function NotFoundPage() {
  return (
    <Result
      status="404"
      title="Page not found"
      extra={
        <Link to={routes.game}>
          <Button type="primary">Go to the game</Button>
        </Link>
      }
    />
  )
}
