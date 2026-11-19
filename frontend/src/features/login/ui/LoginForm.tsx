import { LockOutlined, UserOutlined } from '@ant-design/icons'
import { useMutation, useQueryClient } from '@tanstack/react-query'
import { Alert, Button, Form, Input } from 'antd'
import { useTranslation } from 'react-i18next'
import { sessionApi, sessionQueries, startSession, type LoginCredentials } from '@/entities/session'
import { getErrorMessage } from '@/shared/api'
import { useRevalidateOnLanguageChange } from '@/shared/lib'

export function LoginForm() {
  const { t } = useTranslation()
  const [form] = Form.useForm<LoginCredentials>()
  useRevalidateOnLanguageChange(form)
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

  // On this screen a 401 means the credentials, not an expired session.
  const errorText = login.error && getErrorMessage(login.error, { 401: t('auth.login.invalidCredentials') })

  return (
    <Form<LoginCredentials> form={form} layout="vertical" requiredMark={false} onFinish={(values) => login.mutate(values)}>
      {errorText && <Alert type="error" title={errorText} showIcon style={{ marginBottom: 16 }} />}

      <Form.Item
        label={t('auth.username')}
        name="username"
        rules={[{ required: true, whitespace: true, message: t('auth.login.usernameRequired') }]}
      >
        <Input prefix={<UserOutlined />} autoComplete="username" autoFocus />
      </Form.Item>

      <Form.Item
        label={t('auth.password')}
        name="password"
        rules={[{ required: true, message: t('auth.login.passwordRequired') }]}
      >
        <Input.Password prefix={<LockOutlined />} autoComplete="current-password" />
      </Form.Item>

      <Button type="primary" htmlType="submit" block loading={login.isPending}>
        {t('auth.login.submit')}
      </Button>
    </Form>
  )
}
