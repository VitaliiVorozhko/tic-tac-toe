import { Card, Flex, Typography } from 'antd'
import { Link } from 'react-router'
import { LoginForm } from '@/features/login'
import { routes } from '@/shared/config'

export function LoginPage() {
  return (
    <Flex justify="center" style={{ padding: '80px 16px' }}>
      <Card style={{ width: '100%', maxWidth: 400 }}>
        <Typography.Title level={3} style={{ marginTop: 0 }}>
          Log in to Tic Tac Toe
        </Typography.Title>
        <LoginForm />
        <Typography.Paragraph style={{ marginTop: 16, marginBottom: 0, textAlign: 'center' }}>
          No account yet? <Link to={routes.register}>Create one</Link>
        </Typography.Paragraph>
      </Card>
    </Flex>
  )
}
