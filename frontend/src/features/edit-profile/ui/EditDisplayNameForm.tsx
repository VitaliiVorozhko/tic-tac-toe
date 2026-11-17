import { useMutation, useQueryClient } from '@tanstack/react-query'
import { App, Button, Form, Input, Space } from 'antd'
import { sessionQueries, type SessionUser } from '@/entities/session'
import { profileApi, profileQueries } from '@/entities/user'
import { getErrorMessage } from '@/shared/api'
import { applyServerFieldErrors } from '@/shared/lib'

interface EditDisplayNameFormProps {
  displayName: string
}

interface FormValues {
  displayName: string
}

export function EditDisplayNameForm({ displayName }: EditDisplayNameFormProps) {
  const [form] = Form.useForm<FormValues>()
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
      message.success('Display name saved')
    },
    onError: (error) => {
      if (!applyServerFieldErrors(form, error)) message.error(getErrorMessage(error))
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
      <Form.Item label="Display name" required>
        <Space.Compact style={{ width: '100%', maxWidth: 420 }}>
          <Form.Item
            name="displayName"
            noStyle
            rules={[
              { required: true, whitespace: true, message: 'Display name cannot be empty' },
              { max: 64, message: 'At most 64 characters' },
            ]}
          >
            <Input autoComplete="nickname" />
          </Form.Item>
          <Button type="primary" htmlType="submit" loading={update.isPending} disabled={unchanged}>
            Save
          </Button>
        </Space.Compact>
      </Form.Item>
    </Form>
  )
}
