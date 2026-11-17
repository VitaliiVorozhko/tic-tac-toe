import { Card, Flex, Typography } from 'antd'
import { Link } from 'react-router'
import { RegisterForm } from '@/features/register'
import { routes } from '@/shared/config'

export function RegisterPage() {
  return (
    <Flex justify="center" style={{ padding: '80px 16px' }}>
      <Card style={{ width: '100%', maxWidth: 400 }}>
        <Typography.Title level={3} style={{ marginTop: 0 }}>
          Create an account
        </Typography.Title>
        <RegisterForm />
        <Typography.Paragraph style={{ marginTop: 16, marginBottom: 0, textAlign: 'center' }}>
          Already have an account? <Link to={routes.login}>Log in</Link>
        </Typography.Paragraph>
      </Card>
    </Flex>
  )
}
