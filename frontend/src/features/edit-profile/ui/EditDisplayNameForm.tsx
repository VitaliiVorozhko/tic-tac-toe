import { useMutation, useQueryClient } from '@tanstack/react-query'
import { App, Button, Form, Input, Space } from 'antd'
import { useTranslation } from 'react-i18next'
import { sessionQueries, type SessionUser } from '@/entities/session'
import { profileApi, profileQueries } from '@/entities/user'
import { getErrorMessage } from '@/shared/api'
import { applyServerFieldErrors, useRevalidateOnLanguageChange } from '@/shared/lib'

interface EditDisplayNameFormProps {
  displayName: string
}

interface FormValues {
  displayName: string
}

const MAX_LENGTH = 64

export function EditDisplayNameForm({ displayName }: EditDisplayNameFormProps) {
  const { t } = useTranslation()
  const [form] = Form.useForm<FormValues>()
  useRevalidateOnLanguageChange(form)
  const queryClient = useQueryClient()
  const { message } = App.useApp()
  const currentValue = Form.useWatch('displayName', form)

  const update = useMutation({
    mutationFn: profileApi.updateProfile,
    onSuccess: (profile) => {
      queryClient.setQueryData(profileQueries.detail().queryKey, profile)
      // The header name comes from /auth/me.
      queryClient.setQueryData<SessionUser>(sessionQueries.me().queryKey, (user) =>
        user ? { ...user, displayName: profile.displayName } : user,
      )
      form.setFieldsValue({ displayName: profile.displayName })
      message.success(t('displayName.saved'))
    },
    onError: (error) => {
      const attached = applyServerFieldErrors(form, error, { displayName: t('displayName.max', { count: MAX_LENGTH }) })
      // A 400 without field errors is the server's "cannot be empty" check.
      if (!attached) message.error(getErrorMessage(error, { 400: t('displayName.required') }))
    },
  })

  const unchanged = (currentValue ?? displayName).trim() === displayName

  return (
    <Form<FormValues>
      form={form}
      layout="vertical"
      initialValues={{ displayName }}
      onFinish={(values) => update.mutate({ displayName: values.displayName.trim() })}
    >
      {/* Outer item shows the label and errors; the inner noStyle item owns the field. */}
      <Form.Item label={t('displayName.label')} required>
        <Space.Compact style={{ width: '100%', maxWidth: 420 }}>
          <Form.Item
            name="displayName"
            noStyle
            rules={[
              { required: true, whitespace: true, message: t('displayName.required') },
              { max: MAX_LENGTH, message: t('displayName.max', { count: MAX_LENGTH }) },
            ]}
          >
            <Input autoComplete="nickname" />
          </Form.Item>
          <Button type="primary" htmlType="submit" loading={update.isPending} disabled={unchanged}>
            {t('displayName.save')}
          </Button>
        </Space.Compact>
      </Form.Item>
    </Form>
  )
}
