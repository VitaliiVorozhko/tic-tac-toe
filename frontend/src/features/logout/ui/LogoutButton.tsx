import { LogoutOutlined } from '@ant-design/icons'
import { useMutation } from '@tanstack/react-query'
import { Button } from 'antd'
import { useTranslation } from 'react-i18next'
import { endSession, sessionApi } from '@/entities/session'

/** compact: icon only, for narrow headers. */
export function LogoutButton({ compact = false }: { compact?: boolean }) {
  const { t } = useTranslation()
  const logout = useMutation({
    mutationFn: sessionApi.logout,
    // Log out locally even if the server call fails.
    onSettled: () => endSession(),
  })
  const label = t('header.logout')

  return (
    <Button
      type={compact ? 'text' : 'default'}
      shape={compact ? 'circle' : 'default'}
      icon={<LogoutOutlined />}
      loading={logout.isPending}
      onClick={() => logout.mutate()}
      aria-label={label}
      title={compact ? label : undefined}
    >
      {compact ? null : label}
    </Button>
  )
}
