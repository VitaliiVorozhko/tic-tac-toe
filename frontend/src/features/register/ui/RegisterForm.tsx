import { LockOutlined, SmileOutlined, UserOutlined } from '@ant-design/icons'
import { useMutation, useQueryClient } from '@tanstack/react-query'
import { Alert, Button, Form, Input } from 'antd'
import { useTranslation } from 'react-i18next'
import { sessionApi, sessionQueries, startSession } from '@/entities/session'
import { getErrorMessage, isApiError } from '@/shared/api'
import { applyServerFieldErrors, useRevalidateOnLanguageChange } from '@/shared/lib'

interface RegisterFormValues {
  username: string
  displayName?: string
  password: string
  confirmPassword: string
}

// Mirrors backend validation for faster feedback; the server validates anyway.
const USERNAME_PATTERN = /^[a-zA-Z0-9_]{3,32}$/
const PASSWORD_MIN_LENGTH = 8
const PASSWORD_MAX_LENGTH = 100
const DISPLAY_NAME_MAX_LENGTH = 64

export function RegisterForm() {
  const { t } = useTranslation()
  const [form] = Form.useForm<RegisterFormValues>()
  useRevalidateOnLanguageChange(form)
  const queryClient = useQueryClient()

  const register = useMutation({
    mutationFn: sessionApi.register,
    onSuccess: (response) => {
      queryClient.setQueryData(sessionQueries.me().queryKey, response.user)
      startSession(response)
    },
    onError: (error) => {
      // The only conflict on registration is a taken username.
      if (isApiError(error) && error.status === 409) {
        form.setFields([{ name: 'username', errors: [t('auth.register.usernameTaken')] }])
        return
      }
      // Same rules as the fields below, so the same texts.
      applyServerFieldErrors(form, error, {
        username: t('auth.register.usernameRule'),
        password: t('auth.register.passwordRule', { min: PASSWORD_MIN_LENGTH, max: PASSWORD_MAX_LENGTH }),
        displayName: t('displayName.max', { count: DISPLAY_NAME_MAX_LENGTH }),
      })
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
        label={t('auth.username')}
        name="username"
        extra={t('auth.register.usernameHint')}
        rules={[
          { required: true, message: t('auth.register.usernameRequired') },
          { pattern: USERNAME_PATTERN, message: t('auth.register.usernameRule') },
        ]}
      >
        <Input prefix={<UserOutlined />} autoComplete="username" autoFocus />
      </Form.Item>

      <Form.Item
        label={t('displayName.label')}
        name="displayName"
        extra={t('auth.register.displayNameHint')}
        rules={[{ max: DISPLAY_NAME_MAX_LENGTH, message: t('displayName.max', { count: DISPLAY_NAME_MAX_LENGTH }) }]}
      >
        <Input prefix={<SmileOutlined />} autoComplete="nickname" />
      </Form.Item>

      <Form.Item
        label={t('auth.password')}
        name="password"
        rules={[
          { required: true, message: t('auth.register.passwordRequired') },
          { min: PASSWORD_MIN_LENGTH, message: t('auth.register.passwordMin', { count: PASSWORD_MIN_LENGTH }) },
          { max: PASSWORD_MAX_LENGTH, message: t('auth.register.passwordMax', { count: PASSWORD_MAX_LENGTH }) },
        ]}
      >
        <Input.Password prefix={<LockOutlined />} autoComplete="new-password" />
      </Form.Item>

      <Form.Item
        label={t('auth.register.confirmPassword')}
        name="confirmPassword"
        dependencies={['password']}
        rules={[
          { required: true, message: t('auth.register.confirmRequired') },
          ({ getFieldValue }) => ({
            validator: (_, value) =>
              !value || getFieldValue('password') === value
                ? Promise.resolve()
                : Promise.reject(new Error(t('auth.register.passwordsDoNotMatch'))),
          }),
        ]}
      >
        <Input.Password prefix={<LockOutlined />} autoComplete="new-password" />
      </Form.Item>

      <Button type="primary" htmlType="submit" block loading={register.isPending}>
        {t('auth.register.submit')}
      </Button>
    </Form>
  )
}
