import { LockOutlined, SmileOutlined, UserOutlined } from '@ant-design/icons'
import { useMutation, useQueryClient } from '@tanstack/react-query'
import { Alert, Button, Form, Input } from 'antd'
import { sessionApi, sessionQueries, startSession } from '@/entities/session'
import { getErrorMessage, isApiError } from '@/shared/api'
import { applyServerFieldErrors } from '@/shared/lib'

interface RegisterFormValues {
  username: string
  displayName?: string
  password: string
  confirmPassword: string
}

// Mirrors backend validation for faster feedback; the server validates anyway.
const USERNAME_PATTERN = /^[a-zA-Z0-9_]{3,32}$/
const PASSWORD_MIN_LENGTH = 8

export function RegisterForm() {
  const [form] = Form.useForm<RegisterFormValues>()
  const queryClient = useQueryClient()

  const register = useMutation({
    mutationFn: sessionApi.register,
    onSuccess: (response) => {
      queryClient.setQueryData(sessionQueries.me().queryKey, response.user)
      startSession(response)
    },
    onError: (error) => {
      if (isApiError(error) && error.status === 409) {
        form.setFields([{ name: 'username', errors: [error.message] }])
        return
      }
      applyServerFieldErrors(form, error)
    },
  })

  const showGeneralError =
    register.error && !(isApiError(register.error) && (register.error.status === 409 || register.error.status === 400))

  return (
    <Form<RegisterFormValues>
      form={form}
      layout="vertical"
      requiredMark="optional"
      onFinish={({ username, displayName, password }) =>
        register.mutate({ username, password, displayName: displayName?.trim() || undefined })
      }
    >
      {showGeneralError && (
        <Alert type="error" title={getErrorMessage(register.error)} showIcon style={{ marginBottom: 16 }} />
      )}

      <Form.Item
        label="Username"
        name="username"
        extra="3-32 characters: latin letters, digits or underscore. Used to log in."
        rules={[
          { required: true, message: 'Choose a username' },
          { pattern: USERNAME_PATTERN, message: 'Use 3-32 latin letters, digits or underscore' },
        ]}
      >
        <Input prefix={<UserOutlined />} autoComplete="username" autoFocus />
      </Form.Item>

      <Form.Item
        label="Display name"
        name="displayName"
        extra="Shown in the app. Defaults to your username."
        rules={[{ max: 64, message: 'At most 64 characters' }]}
      >
        <Input prefix={<SmileOutlined />} autoComplete="nickname" />
      </Form.Item>

      <Form.Item
        label="Password"
        name="password"
        rules={[
          { required: true, message: 'Choose a password' },
          { min: PASSWORD_MIN_LENGTH, message: `At least ${PASSWORD_MIN_LENGTH} characters` },
          { max: 100, message: 'At most 100 characters' },
        ]}
      >
        <Input.Password prefix={<LockOutlined />} autoComplete="new-password" />
      </Form.Item>

      <Form.Item
        label="Confirm password"
        name="confirmPassword"
        dependencies={['password']}
        rules={[
          { required: true, message: 'Repeat the password' },
          ({ getFieldValue }) => ({
            validator: (_, value) =>
              !value || getFieldValue('password') === value
                ? Promise.resolve()
                : Promise.reject(new Error('Passwords do not match')),
          }),
        ]}
      >
        <Input.Password prefix={<LockOutlined />} autoComplete="new-password" />
      </Form.Item>

      <Button type="primary" htmlType="submit" block loading={register.isPending}>
        Create account
      </Button>
    </Form>
  )
}
