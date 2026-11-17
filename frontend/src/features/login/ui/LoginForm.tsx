import { LockOutlined, UserOutlined } from '@ant-design/icons'
import { useMutation, useQueryClient } from '@tanstack/react-query'
import { Alert, Button, Form, Input } from 'antd'
import { sessionApi, sessionQueries, startSession, type LoginCredentials } from '@/entities/session'
import { getErrorMessage, isApiError } from '@/shared/api'

export function LoginForm() {
  const queryClient = useQueryClient()

  const login = useMutation({
    mutationFn: sessionApi.login,
    onSuccess: (response) => {
      // The response already has the user: no extra /auth/me request.
      queryClient.setQueryData(sessionQueries.me().queryKey, response.user)
      // The route guard redirects away from /login once the token is saved.
      startSession(response)
    },
  })

  const errorText =
    login.error && isApiError(login.error) && login.error.status === 401
      ? 'Invalid username or password.'
      : login.error && getErrorMessage(login.error)

  return (
    <Form<LoginCredentials> layout="vertical" requiredMark={false} onFinish={(values) => login.mutate(values)}>
      {errorText && <Alert type="error" title={errorText} showIcon style={{ marginBottom: 16 }} />}

      <Form.Item
        label="Username"
        name="username"
        rules={[{ required: true, whitespace: true, message: 'Enter your username' }]}
      >
        <Input prefix={<UserOutlined />} autoComplete="username" autoFocus />
      </Form.Item>

      <Form.Item label="Password" name="password" rules={[{ required: true, message: 'Enter your password' }]}>
        <Input.Password prefix={<LockOutlined />} autoComplete="current-password" />
      </Form.Item>

      <Button type="primary" htmlType="submit" block loading={login.isPending}>
        Log in
      </Button>
    </Form>
  )
}
