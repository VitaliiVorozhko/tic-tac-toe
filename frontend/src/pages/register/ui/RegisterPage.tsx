import { Card, Typography } from 'antd'
import { Link } from 'react-router'
import { routes } from '@/shared/config'

export function RegisterPage() {
  return (
    <Card title="Create an account" style={{ maxWidth: 400, margin: '80px auto' }}>
      <Typography.Paragraph type="secondary">Registration form will be added in the next stage.</Typography.Paragraph>
      <Link to={routes.login}>Already have an account? Log in</Link>
    </Card>
  )
}
