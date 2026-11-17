import { Card, Typography } from 'antd'
import { Link } from 'react-router'
import { routes } from '@/shared/config'

export function LoginPage() {
  return (
    <Card title="Log in" style={{ maxWidth: 400, margin: '80px auto' }}>
      <Typography.Paragraph type="secondary">Login form will be added in the next stage.</Typography.Paragraph>
      <Link to={routes.register}>Create an account</Link>
    </Card>
  )
}
